import {useState,useEffect} from 'react'
import Workout from './Workout'
import {tm,CATS,TLABEL,ROTATION,DAYS,iso,dayIdx,dayItems} from '../lib'
import {Check} from './ui'
const TOP=['Spiritual','Kesehatan','Intelektual'],SUB=['AI & Teknologi','Finansial','Intelektual']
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
 const now=new Date(),date=iso(now),top=cat==='Spiritual'||cat==='Kesehatan'?cat:'Intelektual',[f,setF]=useState(null)
 const items=dayItems(db.activities,now,db.week).filter(a=>a.tcat===cat),done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item))
 const plan=ROTATION.map(([t,c],i)=>[i,t,c]).filter(r=>r[2]===cat),set=(k,v)=>setF({...f,[k]:v}),others=Array.from({length:db.weeks},(_,i)=>i+1).filter(w=>w!==(f&&f.id?f.week:db.week))
 const save=async e=>{e.preventDefault();const {id,ws,orig,any,...r}=f,row={...r,category:r.category||cat};if(any){row.start_time='';row.end_time=''}
  if(await run(async()=>{if(id){await api.saveAct(id,row);for(const w of ws){const m=db.activities.find(x=>x.week===w&&x.title===orig.title&&x.category===orig.category&&x.day===orig.day&&x.start_time===orig.start_time);await api.saveAct(m?m.id:null,{...row,week:w})}}else{await api.saveAct(null,{...row,week:db.week});for(const w of ws)await api.saveAct(null,{...row,week:w})}}))setF(null)}
 return <div className="space-y-4">
  <div className="flex flex-wrap gap-2">{TOP.map(c=><button key={c} className={c===top?'btn':'card'} onClick={()=>{setF(null);setCat(c==='Intelektual'&&top==='Intelektual'?cat:c)}}>{CATS[c]} {c}</button>)}</div>
  {top==='Intelektual'&&<div className="flex flex-wrap gap-2">{SUB.map(c=><button key={c} className={c===cat?'btn':'tab'} onClick={()=>{setF(null);setCat(c)}}>{CATS[c]} {TLABEL[c]}</button>)}</div>}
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
  {cat==='Kesehatan'&&<Workout db={db} toggle={toggle}/>}
  {plan.length>0&&<section className="card"><h2 className="mb-2 font-bold">Rotasi belajar</h2>{plan.map(([i,t])=><p key={i} className={'border-b border-slate-800 py-2 text-sm '+(i===dayIdx(now)?'font-bold text-blue-400':'')}>{DAYS[i]} — {t}</p>)}</section>}
  {cat==='Intelektual'?items.map(a=><Journal key={a.id} date={date} a={a} saved={db.notes.find(n=>n.id===date+'_j_'+a.id)} api={api} run={run}/>):<Note key={cat} date={date} cat={cat} saved={db.notes.find(n=>n.id===date+'_'+cat)} api={api} run={run}/>}
 </div>
}
