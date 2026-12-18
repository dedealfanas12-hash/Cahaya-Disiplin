import {useEffect,useState,lazy,Suspense} from 'react'
import {onAuthStateChanged,signOut} from 'firebase/auth'
import {collection,doc,onSnapshot,setDoc,updateDoc,deleteDoc,addDoc,writeBatch,query,where} from 'firebase/firestore'
import {auth,fs,ok} from './firebase'
import {iso,add,monday,SEED} from './lib'
import Auth from './pages/Auth'
import Home from './pages/Home'
const Schedule=lazy(()=>import('./pages/Schedule'))
const Modules=lazy(()=>import('./pages/Modules'))
const Review=lazy(()=>import('./pages/Review'))
const cached=u=>{try{return localStorage.getItem('anchor_'+u)}catch{return null}}
const keep=(u,a)=>{try{localStorage.setItem('anchor_'+u,a)}catch{}}

export default function App(){
 const [user,setUser]=useState(),[data,setData]=useState({}),[page,setPage]=useState('Beranda'),[cat,setCat]=useState('Spiritual'),[err,setErr]=useState('')
 useEffect(()=>ok?onAuthStateChanged(auth,u=>{setUser(u);if(!u)setData({})}):undefined,[])
 useEffect(()=>{
  if(!user)return
  const base=['users',user.uid],err2=e=>setErr(e.message)
  const watch=(name,key,sort,q)=>onSnapshot(q||collection(fs,...base,name),s=>setData(d=>({...d,[key]:s.docs.map(x=>({id:x.id,...x.data()})).sort(sort)})),err2)
  const off=[watch('activities','activities',(a,b)=>a.start_time.localeCompare(b.start_time)),
   watch('checks','checks',(a,b)=>a.date.localeCompare(b.date),query(collection(fs,...base,'checks'),where('date','>=',iso(add(new Date(),-120))))),
   watch('notes','notes',(a,b)=>b.createdAt-a.createdAt),
   onSnapshot(doc(fs,...base,'settings','main'),s=>s.exists()?(keep(user.uid,s.data().anchor),setData(d=>({...d,anchor:s.data().anchor}))):(!s.metadata.fromCache&&setDoc(s.ref,{anchor:iso(monday(new Date()))})),err2)]
  return()=>off.forEach(f=>f())
 },[user])
 if(!ok)return <p className="p-8">Isi file .env (lihat README), lalu jalankan ulang.</p>
 if(user===undefined)return <p className="p-8">Memuat…</p>
 if(!user)return <Auth/>
 const col=n=>collection(fs,'users',user.uid,n),ref=(n,id)=>doc(fs,'users',user.uid,n,id)
 const run=async f=>{try{await f();setErr('');return true}catch(e){setErr(e.message);return false}}
 const api={
  saveAct:(id,row)=>id?updateDoc(ref('activities',id),row):addDoc(col('activities'),row),
  delAct:id=>deleteDoc(ref('activities',id)),
  setAnchor:anchor=>setDoc(ref('settings','main'),{anchor}),
  addNote:n=>addDoc(col('notes'),{...n,createdAt:Date.now()}),
  delNote:id=>deleteDoc(ref('notes',id)),
  seed:()=>{const b=writeBatch(fs);SEED.forEach(a=>b.set(doc(col('activities')),a));return b.commit()}}
 const db={activities:data.activities||[],checks:data.checks||[],notes:data.notes||[],anchor:data.anchor||cached(user.uid)||iso(monday(new Date())),loading:!data.activities}
 const toggle=(date,item,title,category)=>{const id=date+'_'+item;return run(()=>db.checks.some(c=>c.id===id)?deleteDoc(ref('checks',id)):setDoc(ref('checks',id),{date,item,title,category}))}
 const p={db,run,api,toggle,setPage,cat,setCat,seed:()=>run(api.seed)}
 const Page={Beranda:Home,Jadwal:Schedule,Modul:Modules,Evaluasi:Review}[page]
 return <div className="mx-auto max-w-5xl p-4 pb-24">
  <header className="mb-4 flex items-center justify-between"><b className="text-lg text-blue-400">◆ Life Planner</b><button className="tab" onClick={()=>signOut(auth)}>Keluar</button></header>
  <nav className="fixed inset-x-0 bottom-0 z-10 flex justify-around border-t border-blue-900/50 bg-[#080e1e] p-2 md:static md:mb-4 md:justify-start md:gap-2 md:border-0 md:bg-transparent">{['Beranda','Jadwal','Modul','Evaluasi'].map(n=><button key={n} onClick={()=>setPage(n)} className={page===n?'btn':'tab'}>{n}</button>)}</nav>
  {err&&<p className="card mb-3 text-red-300">{err}</p>}
  <Suspense fallback={<p className="p-4">Memuat…</p>}><Page {...p}/></Suspense>
 </div>
}
