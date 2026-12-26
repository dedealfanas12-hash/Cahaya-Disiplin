import {useEffect,useRef,useState,lazy,Suspense} from 'react'
import {onAuthStateChanged,signOut} from 'firebase/auth'
import {collection,doc,onSnapshot,setDoc,updateDoc,deleteDoc,addDoc,writeBatch,getDocs,query,where,enableNetwork,disableNetwork} from 'firebase/firestore'
import {auth,fs,ok} from './firebase'
import {iso,add,SEED,weekOf,tally,itemsOf,TCATS,TLABEL,WORKOUT,dayIdx,dayItems,applySubs} from './lib'
import Auth from './pages/Auth'
import Home from './pages/Home'
const Schedule=lazy(()=>import('./pages/Schedule'))
const Modules=lazy(()=>import('./pages/Modules'))
const Review=lazy(()=>import('./pages/Review'))
const Settings=lazy(()=>import('./pages/Settings'))
const cached=u=>{try{return +localStorage.getItem('week_'+u)||null}catch{return null}}
const keep=(u,w)=>{try{localStorage.setItem('week_'+u,w)}catch{}}

export default function App(){
 const [user,setUser]=useState(),[data,setData]=useState({}),[page,setPage]=useState('Beranda'),[cat,setCat]=useState('Spiritual'),[err,setErr]=useState('')
 const boot=useRef(0),fill=useRef(0),[inst,setInst]=useState(null),[diag,setDiag]=useState(null),chk=useRef(null)
 useEffect(()=>ok?onAuthStateChanged(auth,u=>{setUser(u);if(!u){setData({});boot.current=fill.current=0}}):undefined,[])
 useEffect(()=>{
  if(!user)return
  const base=['users',user.uid],bad=e=>setErr(e.message)
  const watch=(name,key,sort,q)=>onSnapshot(q||collection(fs,...base,name),s=>setData(d=>({...d,[key]:s.docs.map(x=>({id:x.id,...x.data()})).sort(sort)})),bad)
  const off=[watch('activities','activities',(a,b)=>(a.start_time||'99').localeCompare(b.start_time||'99')),
   watch('checks','checks',(a,b)=>a.date.localeCompare(b.date),query(collection(fs,...base,'checks'),where('date','>=',iso(add(new Date(),-120))))),
   watch('notes','notes',(a,b)=>b.createdAt-a.createdAt),
   onSnapshot(collection(fs,...base,'days'),s=>setData(d=>({...d,days:Object.fromEntries(s.docs.map(x=>[x.id,x.data()]))})),bad),
   onSnapshot(doc(fs,...base,'settings','main'),{includeMetadataChanges:true},s=>{
    const v=s.data()||{},w=v.week||(v.anchor?weekOf(new Date(),v.anchor):1)
    keep(user.uid,w);setData(d=>({...d,week:w,weeks:v.weeks||2,subs:v.subs,videos:v.videos,timer:v.timer,program:v.program,synced:!s.metadata.fromCache}))
    if(s.metadata.fromCache)return
    if(!v.week)setDoc(s.ref,{week:w},{merge:true})
    if(!v.seeded&&!boot.current){boot.current=1
     getDocs(collection(fs,...base,'activities')).then(r=>{const b=writeBatch(fs);if(r.empty)SEED.forEach((a,i)=>b.set(doc(fs,...base,'activities','seed'+i),a));b.set(s.ref,{seeded:true},{merge:true});return b.commit()}).catch(e=>{boot.current=0;bad(e)})}
   },bad)]
  return()=>off.forEach(f=>f())
 },[user])
 useEffect(()=>{
  if(!user||!data.checks||!data.days||!data.synced)return
  const m={};data.checks.forEach(c=>(m[c.date]??=[]).push(c))
  const b=writeBatch(fs);let n=0
  for(const[k,l]of Object.entries(m)){const o=data.days[k],t=tally(k,l,o?.goal);if(n<400&&(!o||o.total!==t.total||o.targets!==t.targets)){b.set(doc(fs,'users',user.uid,'days',k),t,{merge:true});n++}}
  if(n)b.commit().catch(()=>{})
 },[user,data.checks,data.days,data.synced])
 useEffect(()=>{const f=e=>{e.preventDefault();setInst(e)},g=()=>setInst(null);addEventListener('beforeinstallprompt',f);addEventListener('appinstalled',g);return()=>{removeEventListener('beforeinstallprompt',f);removeEventListener('appinstalled',g)}},[])
 useEffect(()=>{if(!fs)return;const f=()=>{if(document.visibilityState==='visible')enableNetwork(fs).catch(()=>{})};document.addEventListener('visibilitychange',f);addEventListener('online',f);return()=>{document.removeEventListener('visibilitychange',f);removeEventListener('online',f)}},[])
 useEffect(()=>{if(!user||data.synced)return;const t=setTimeout(()=>chk.current&&chk.current(),10000);return()=>clearTimeout(t)},[user,data.synced])
 if(!ok)return <p className="p-8">Isi file .env (lihat README), lalu jalankan ulang.</p>
 if(user===undefined)return <p className="p-8">Memuat…</p>
 if(!user)return <Auth/>
 const col=n=>collection(fs,'users',user.uid,n),ref=(n,id)=>doc(fs,'users',user.uid,n,id)
 const run=async f=>{try{Promise.resolve(f()).then(()=>setErr(''),e=>setErr(e.message));return true}catch(e){setErr(e.message);return false}}
 const hard=async()=>{try{const r=await navigator.serviceWorker?.getRegistrations();await Promise.all((r||[]).map(x=>x.unregister()));await Promise.all((await caches.keys()).map(x=>caches.delete(x)))}catch{}location.reload()}
 const check=async()=>{const pid=import.meta.env.VITE_FIREBASE_PROJECT_ID;setDiag('Memeriksa koneksi…\nProject: '+pid);let m
  try{const r=await fetch(`https://firestore.googleapis.com/v1/projects/${pid}/databases/(default)/documents/users/${user.uid}/settings/main`,{headers:{Authorization:'Bearer '+await user.getIdToken()}});const j=await r.json().catch(()=>({})),t=j.error?.message||''
   m=r.ok?'✅ Server Firestore terjangkau dan data akun ditemukan.':r.status===404&&/database/i.test(t)?'❌ Database Firestore belum dibuat dengan ID (default). Buat di Firebase → Firestore Database → Create database.':r.status===404?'✅ Server terjangkau (dokumen pengaturan belum ada).':r.status===403&&/not been used|disabled/i.test(t)?'❌ Cloud Firestore belum aktif untuk project ini. Buat database di Firebase → Firestore Database.':r.status===403?'❌ Rules menolak akses. Tempel aturan dari panduan di tab Rules lalu klik Publish.':`❌ HTTP ${r.status}: ${t.slice(0,160)}`
  }catch{m='❌ Perangkat ini tidak bisa menjangkau firestore.googleapis.com. Kemungkinan diblokir jaringan, VPN, DNS, antivirus, atau pemblokir iklan. Coba ganti jaringan (WiFi ↔ data seluler) dan matikan VPN.'}
  setDiag(m+'\nProject: '+pid+'\nAkun: '+user.email+' (…'+user.uid.slice(-6)+')')}
 chk.current=check
 const api={
  saveAct:(id,row)=>id?updateDoc(ref('activities',id),row):addDoc(col('activities'),row),
  saveActs:ops=>{const b=writeBatch(fs);ops.forEach(([id,row])=>id?b.update(ref('activities',id),row):b.set(doc(col('activities')),row));return b.commit()},
  delAct:id=>deleteDoc(ref('activities',id)),
  setWeek:w=>setDoc(ref('settings','main'),{week:w},{merge:true}),
  addWeek:(n,from)=>{const b=writeBatch(fs);b.set(ref('settings','main'),{weeks:n},{merge:true});if(from)db.activities.filter(a=>a.week===from).forEach(({id,...a})=>b.set(doc(col('activities')),{...a,week:n}));return b.commit()},
  delWeek:n=>{const b=writeBatch(fs);db.activities.filter(a=>a.week===n).forEach(a=>b.delete(ref('activities',a.id)));b.set(ref('settings','main'),{weeks:n-1,...(db.week>=n?{week:1}:{})},{merge:true});return b.commit()},
  addNote:n=>addDoc(col('notes'),{...n,createdAt:Date.now()}),
  delNote:id=>deleteDoc(ref('notes',id)),
  saveJournal:(date,a,L,x,y)=>{const r=ref('notes',date+'_j_'+a.id);return x.trim()||y.trim()?setDoc(r,{date,cat:'Intelektual',aid:a.id,type:'Jurnal · '+a.title,content:`${L[0]}: ${x}\n${L[1]}: ${y}`,a:x,b:y,createdAt:Date.now()}):deleteDoc(r)},
  exportAll:async()=>{const g=async n=>(await getDocs(col(n))).docs.map(d=>({id:d.id,...d.data()}));const [activities,checks,notes,days,settings]=await Promise.all(['activities','checks','notes','days','settings'].map(g));return{app:'life-planner',version:1,exportedAt:new Date().toISOString(),email:user.email,data:{activities,checks,notes,days,settings}}},
  importAll:async o=>{if(o?.app!=='life-planner'||!o.data)throw new Error('File ini bukan cadangan Life Planner.');let n=0,c=0,b=writeBatch(fs);for(const k of ['activities','checks','notes','days','settings'])for(const {id,...v} of o.data[k]||[]){b.set(ref(k,id),v);n++;if(++c>=400){await b.commit();b=writeBatch(fs);c=0}}if(c)await b.commit();return n},
  setProgram:s=>setDoc(ref('settings','main'),{program:{start:s}},{merge:true}),
  setTimer:t=>setDoc(ref('settings','main'),{timer:t},{merge:true}),
  setVideo:(k,id)=>setDoc(ref('settings','main'),{videos:{[k]:id}},{merge:true}),
  saveSubs:(list,removed)=>{const b=writeBatch(fs);b.set(ref('settings','main'),{subs:list},{merge:true});if(removed.length)db.activities.filter(a=>removed.includes(a.category)).forEach(a=>b.update(ref('activities',a.id),{category:list[0].id}));return b.commit()},
  saveDaily:(date,key,label,text)=>{const r=ref('notes',date+'_d_'+key);return text.trim()?setDoc(r,{date,cat:'Harian',type:label,content:text,createdAt:Date.now()}):deleteDoc(r)},
  saveNote:(date,cat,text)=>{const r=ref('notes',date+'_'+cat);return text.trim()?setDoc(r,{date,cat,type:'Belajar · '+TLABEL[cat],content:text,createdAt:Date.now()}):deleteDoc(r)}}
 const db={activities:data.activities||[],checks:data.checks||[],notes:data.notes||[],days:data.days||{},week:data.week||cached(user.uid)||1,weeks:data.weeks||2,videos:data.videos||{},timer:data.timer,program:data.program,loading:!data.activities};applySubs(data.subs)
 const toggle=(date,item,title,category)=>{
  const id=date+'_'+item,has=db.checks.some(c=>c.id===id),D=new Date(date+'T00:00')
  let cur=db.checks.filter(c=>c.date===date&&c.id!==id&&c.category!=='Target').concat(has?[]:[{item,category}])
  const its=itemsOf(db.activities,D,db.week),sets=[],dels=[]
  if(/^w\d_\d+$|^xo$/.test(item)){const di=dayIdx(D),d0=new Set(cur.map(c=>c.item)),wd=d0.has('xo')||WORKOUT[di].items.every((_,i)=>d0.has(`w${di}_${i}`))
   its.filter(a=>/olahraga/i.test(a.raw)&&a.tcat==='Kesehatan').forEach(a=>{const e=cur.some(c=>c.item===a.id);if(wd&&!e){cur=cur.concat({item:a.id,category:'Kesehatan'});sets.push([date+'_'+a.id,{date,item:a.id,title:a.title,category:'Kesehatan'}])}if(!wd&&has&&e){cur=cur.filter(c=>c.item!==a.id);dels.push(date+'_'+a.id)}})}
  const dn=new Set(cur.map(c=>c.item))
  const goal=TCATS.filter(c=>its.some(a=>a.tcat===c)),hit=goal.filter(c=>its.filter(a=>a.tcat===c).every(a=>dn.has(a.id)))
  return run(()=>{const b=writeBatch(fs);has?b.delete(ref('checks',id)):b.set(ref('checks',id),{date,item,title,category});sets.forEach(([k,v])=>b.set(ref('checks',k),v));dels.forEach(k=>b.delete(ref('checks',k)))
   TCATS.forEach(c=>{const t=date+'_T_'+c,e=db.checks.some(x=>x.id===t);if(hit.includes(c)&&!e)b.set(ref('checks',t),{date,item:'T_'+c,title:'Target '+TLABEL[c],category:'Target'});if(!hit.includes(c)&&e)b.delete(ref('checks',t))})
   b.set(ref('days',date),tally(date,cur.concat(hit.map(()=>({category:'Target'}))),goal.length,{acts:cur.filter(c=>!/^w\d_\d+$|^xo$/.test(c.item)).length,plan:dayItems(db.activities,D,db.week).length}));return b.commit()})}
 const p={user,db,run,api,toggle,setPage,cat,setCat}
 const Page={Beranda:Home,Jadwal:Schedule,Modul:Modules,Evaluasi:Review,Pengaturan:Settings}[page]
 const NAV=[['Beranda','🏠'],['Jadwal','🗓️'],['Modul','🧩'],['Evaluasi','📊'],['Pengaturan','⚙️']],sb='flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] text-slate-400 hover:bg-blue-900/30 md:flex-row md:gap-3 md:px-3 md:text-sm'
 return <div className="min-h-screen">
  <aside className="fixed inset-y-0 left-0 z-10 flex w-14 flex-col overflow-y-auto border-r border-blue-900/50 bg-[#080e1e] p-1.5 md:w-56 md:p-3">
   <b className="mb-3 mt-1 text-center text-blue-400 md:text-left md:text-lg">◆<span className="hidden md:inline"> Life Planner</span></b>
   <nav className="flex flex-col gap-1">{NAV.map(([n,i])=><button key={n} title={n} onClick={()=>setPage(n)} className={'flex flex-col items-center gap-0.5 rounded-xl px-1 py-2 text-[10px] md:flex-row md:gap-3 md:px-3 md:text-sm '+(page===n?'bg-blue-600 font-semibold text-white':'text-slate-400 hover:bg-blue-900/30')}><span className="text-lg">{i}</span><span className="md:hidden">{n==='Pengaturan'?'Atur':n}</span><span className="hidden md:inline">{n}</span></button>)}</nav>
   <div className="mt-auto flex flex-col gap-1 pt-3">
    <span className="hidden truncate px-3 text-xs text-slate-500 md:block">{user.email}</span>
    <button className={sb} title="Tes koneksi" onClick={check}><span className="text-lg">{data.synced?'●':'○'}</span><span className="hidden md:inline">{data.synced?'Tersinkron':'Menyambung…'}</span></button>
    <button className={sb} title="Muat ulang total" onClick={hard}><span className="text-lg">↻</span><span className="hidden md:inline">Muat ulang</span></button>
    {inst&&<button className={sb} title="Pasang aplikasi" onClick={()=>{inst.prompt();setInst(null)}}><span className="text-lg">⬇</span><span className="hidden md:inline">Pasang aplikasi</span></button>}
    <button className={sb} title="Keluar" onClick={()=>signOut(auth)}><span className="text-lg">⎋</span><span className="hidden md:inline">Keluar</span></button>
   </div></aside>
  <main className="ml-14 max-w-5xl p-3 md:ml-56 md:p-4">
   {err&&<p className="card mb-3 text-red-300">{err}</p>}
   {diag&&<div className="card mb-3 space-y-2 text-sm"><div className="whitespace-pre-wrap">{diag}</div><div className="flex flex-wrap gap-2"><button className="btn !py-1" onClick={check}>Tes ulang</button><button className="btn !py-1" onClick={hard}>Muat ulang total</button><button className="tab" onClick={()=>setDiag(null)}>Tutup</button></div></div>}
   <Suspense fallback={<p className="p-4">Memuat…</p>}><Page {...p}/></Suspense></main>
 </div>
}
