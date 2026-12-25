import {useState,useEffect} from 'react'
import Workout from './Workout'
import {SUBS,TCATS,tm,CATS,TLABEL,ROTATION,DAYS,iso,dayIdx,dayItems} from '../lib'
import {Check} from './ui'
const TOP=['Spiritual','Kesehatan','Intelektual']
function Note({date,cat,saved,api,run}){
 const [t,setT]=useState(saved?.content||'');useEffect(()=>setT(saved?.content||''),[saved?.content])
 return <section className="card"><h2 className="mb-2 font-bold">Catatan hari ini · {TLABEL[cat]}</h2><textarea className="inp" rows="4" value={t} onChange={e=>setT(e.target.value)} placeholder="Apa yang dipelajari / dikerjakan hari ini?"/><button className="btn mt-2" onClick={()=>run(()=>api.saveNote(date,cat,t))}>Simpan catatan</button></section>
}
function Journal({date,a,saved,api,run}){
 const L=/baca|buku/i.test(a.raw)?['Buku yang dibaca','Insight yang didapat']:/bahasa|inggris|mandarin|english|china/i.test(a.raw)?['Materi yang dipelajari','Sampai di mana']:['Yang dipelajari / dikerjakan','Catatan & insight']
 const [x,setX]=useState(saved?.a||''),[y,setY]=useState(saved?.b||'');useEffect(()=>{setX(saved?.a||'');setY(saved?.b||'')},[saved?.a,saved?.b])
 return <section className="card"><h2 className="mb-2 font-bold">Jurnal · {a.title}</h2>{[[L[0],x,setX,2],[L[1],y,setY,3]].map(([l,v,s,r])=><label key={l} className="mb-2 block text-xs text-slate-400">{l}<textarea className="inp mt-1" rows={r} value={v} onChange={e=>s(e.target.value)}/></label>)}<button className="btn" onClick={()=>run(()=>api.saveJournal(date,a,L,x,y))}>Simpan jurnal</button></section>
}
export default function Modules({db,cat,setCat,toggle,api,run}){
 if(!TCATS.includes(cat))cat='Spiritual'
 const now=new Date(),date=iso(now),top=cat==='Spiritual'||cat==='Kesehatan'?cat:'Intelektual',[f,setF]=useState(null),[mg,setMg]=useState(null)
 const items=dayItems(db.activities,now,db.week).filter(a=>a.tcat===cat),done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item))
 const plan=ROTATION.map(([t,c],i)=>[i,t,c]).filter(r=>r[2]===cat),set=(k,v)=>setF({...f,[k]:v}),others=Array.from({length:db.weeks},(_,i)=>i+1).filter(w=>w!==(f&&f.id?f.week:db.week))
 const save=async e=>{e.preventDefault();const {id,ws,orig,any,...r}=f,row={...r,category:r.category||cat};if(any){row.start_time='';row.end_time=''}
  const ops=[];if(id){ops.push([id,row]);ws.forEach(w=>{const m=db.activities.find(x=>x.week===w&&x.title===orig.title&&x.category===orig.category&&x.day===orig.day&&x.start_time===orig.start_time);ops.push([m?m.id:null,{...row,week:w}])})}else{ops.push([null,{...row,week:db.week}]);ws.forEach(w=>ops.push([null,{...row,week:w}]))}
  run(()=>api.saveActs(ops));setF(null)}
 const mset=(i,k,v)=>setMg(mg.map((y,j)=>j===i?{...y,[k]:v}:y))
 const saveSubs=()=>{const list=mg.map(x=>({...x,name:x.name.trim()})).filter(x=>x.name);if(!list.length)return;const removed=SUBS.filter(x=>!list.some(y=>y.id===x.id)).map(x=>x.id)
  if(removed.length&&!confirm('Hapus kategori yang dihilangkan? Kegiatannya dipindah ke kategori pertama.'))return
  run(()=>api.saveSubs(list,removed));if(removed.includes(cat))setCat(list[0].id);setMg(null)}
 return <div className="space-y-4">
  <div className="flex flex-wrap gap-2">{TOP.map(c=><button key={c} className={c===top?'btn':'card'} onClick={()=>{setF(null);setCat(c==='Intelektual'?(top==='Intelektual'?cat:SUBS[0].id):c)}}>{c==='Intelektual'?'🧠':CATS[c]} {c}</button>)}</div>
  {top==='Intelektual'&&<div className="flex flex-wrap gap-2">{SUBS.map(({id:c})=><button key={c} className={c===cat?'btn':'tab'} onClick={()=>{setF(null);setCat(c)}}>{CATS[c]} {TLABEL[c]}</button>)}<button className="tab" onClick={()=>setMg(mg?null:SUBS.map(x=>({...x})))}>⚙ Atur kategori</button></div>}
  {mg&&<div className="card space-y-2 text-sm"><p className="text-xs text-slate-400">Ubah nama atau ikon, hapus, atau tambah kategori Intelektual. Kegiatan dari kategori yang dihapus dipindah ke kategori pertama.</p>
   {mg.map((x,i)=><div key={x.id} className="flex gap-2"><input className="inp !w-14 text-center" maxLength={4} value={x.icon||''} onChange={e=>mset(i,'icon',e.target.value)}/><input className="inp" placeholder="Nama kategori" value={x.name} onChange={e=>mset(i,'name',e.target.value)}/><button className="p-2" aria-label="Hapus" onClick={()=>mg.length>1&&setMg(mg.filter((_,j)=>j!==i))}>🗑️</button></div>)}
   <div className="flex flex-wrap gap-2"><button className="tab" onClick={()=>setMg([...mg,{id:'k_'+Date.now().toString(36),name:'',icon:'📘'}])}>+ Tambah kategori</button><button className="btn" onClick={saveSubs}>Simpan perubahan</button><button className="tab" onClick={()=>setMg(null)}>Batal</button></div></div>}
  <section className="card"><div className="mb-2 flex items-center justify-between"><h2 className="font-bold">Kegiatan hari ini · {TLABEL[cat]}</h2><button className="tab" onClick={()=>setF({title:'',start_time:'',end_time:'',day:null,ws:[],any:false})}>+ Tambah</button></div>
   {f&&<form onSubmit={save} className="mb-3 grid grid-cols-2 gap-2 rounded-xl bg-[#070c1a] p-3"><input className="inp col-span-2" placeholder="Nama kegiatan" required value={f.title} onChange={e=>set('title',e.target.value)}/>
    <label className="col-span-2 flex items-center gap-2 text-xs"><input type="checkbox" checked={!!f.any} onChange={e=>set('any',e.target.checked)}/>Kapan saja (tanpa jam tertentu)</label>{!f.any&&['start_time','end_time'].map(k=><input key={k} type="time" required className="inp" value={f[k]} onChange={e=>set(k,e.target.value)}/>)}
    <select className="inp" value={f.day??''} onChange={e=>set('day',e.target.value===''?null:+e.target.value)}><option value="">Setiap hari</option>{DAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select>
    {others.length>0&&<div className="col-span-2 text-xs">{f.id?'Terapkan perubahan juga ke':'Tambahkan juga ke'}:{others.map(w=><label key={w} className="ml-3 inline-flex items-center gap-1"><input type="checkbox" checked={f.ws.includes(w)} onChange={e=>set('ws',e.target.checked?[...f.ws,w]:f.ws.filter(x=>x!==w))}/>Minggu {w}</label>)}</div>}
    <button className="btn">Simpan</button><button type="button" className="tab" onClick={()=>setF(null)}>Batal</button></form>}
   {items.map(a=><div key={a.id} className="flex items-center"><div className="min-w-0 flex-1"><Check on={done.has(a.id)} onClick={()=>toggle(date,a.id,a.title,a.tcat)}><b className="text-blue-300">{tm(a)}</b> {a.title}</Check></div>
    <button className="p-2" aria-label="Edit" onClick={()=>setF({id:a.id,title:a.raw,start_time:a.start_time,end_time:a.end_time,day:a.day,category:a.category,week:a.week,any:!a.start_time,ws:[],orig:{title:a.raw,category:a.category,day:a.day,start_time:a.start_time}})}>✏️</button>
    <button className="p-2" aria-label="Hapus" onClick={()=>confirm('Hapus '+a.title+'?')&&run(()=>api.delAct(a.id))}>🗑️</button></div>)}
   {!items.length&&<p className="text-sm text-slate-500">Tidak ada kegiatan {TLABEL[cat]} hari ini.</p>}</section>
  {cat==='Kesehatan'&&<Workout db={db} toggle={toggle} api={api} run={run}/>}
  {plan.length>0&&<section className="card"><h2 className="mb-2 font-bold">Rotasi belajar</h2>{plan.map(([i,t])=><p key={i} className={'border-b border-slate-800 py-2 text-sm '+(i===dayIdx(now)?'font-bold text-blue-400':'')}>{DAYS[i]} — {t}</p>)}</section>}
  {cat==='Intelektual'?items.map(a=><Journal key={a.id} date={date} a={a} saved={db.notes.find(n=>n.id===date+'_j_'+a.id)} api={api} run={run}/>):<Note key={cat} date={date} cat={cat} saved={db.notes.find(n=>n.id===date+'_'+cat)} api={api} run={run}/>}
 </div>
}
