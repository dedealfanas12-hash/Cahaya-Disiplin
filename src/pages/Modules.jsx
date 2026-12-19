import {useState,useEffect} from 'react'
import Workout from './Workout'
import {CATS,TLABEL,ROTATION,DAYS,iso,dayIdx,dayItems} from '../lib'
import {Check} from './ui'
const TOP=['Spiritual','Kesehatan','Intelektual'],SUB=['AI & Teknologi','Finansial','Intelektual']
function Note({date,cat,saved,api,run}){
 const [t,setT]=useState(saved?.content||'');useEffect(()=>setT(saved?.content||''),[saved?.content])
 return <section className="card"><h2 className="mb-2 font-bold">Catatan hari ini · {TLABEL[cat]}</h2><textarea className="inp" rows="4" value={t} onChange={e=>setT(e.target.value)} placeholder="Apa yang dipelajari / dikerjakan hari ini?"/><button className="btn mt-2" onClick={()=>run(()=>api.saveNote(date,cat,t))}>Simpan catatan</button></section>
}
export default function Modules({db,cat,setCat,toggle,api,run}){
 const now=new Date(),date=iso(now),top=cat==='Spiritual'||cat==='Kesehatan'?cat:'Intelektual'
 const items=dayItems(db.activities,now,db.week).filter(a=>a.tcat===cat),done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item))
 const plan=ROTATION.map(([t,c],i)=>[i,t,c]).filter(r=>r[2]===cat)
 return <div className="space-y-4">
  <div className="flex flex-wrap gap-2">{TOP.map(c=><button key={c} className={c===top?'btn':'card'} onClick={()=>setCat(c==='Intelektual'&&top==='Intelektual'?cat:c)}>{CATS[c]} {c}</button>)}</div>
  {top==='Intelektual'&&<div className="flex flex-wrap gap-2">{SUB.map(c=><button key={c} className={c===cat?'btn':'tab'} onClick={()=>setCat(c)}>{CATS[c]} {TLABEL[c]}</button>)}</div>}
  <section className="card"><h2 className="mb-2 font-bold">Kegiatan hari ini · {TLABEL[cat]}</h2>
   {items.map(a=><Check key={a.id} on={done.has(a.id)} onClick={()=>toggle(date,a.id,a.title,a.tcat)}><b className="text-blue-300">{a.start_time}–{a.end_time}</b> {a.title}</Check>)}
   {!items.length&&<p className="text-sm text-slate-500">Tidak ada kegiatan {TLABEL[cat]} hari ini.</p>}</section>
  {cat==='Kesehatan'&&<Workout db={db} toggle={toggle}/>}
  {plan.length>0&&<section className="card"><h2 className="mb-2 font-bold">Rotasi belajar</h2>{plan.map(([i,t])=><p key={i} className={'border-b border-slate-800 py-2 text-sm '+(i===dayIdx(now)?'font-bold text-blue-400':'')}>{DAYS[i]} — {t}</p>)}</section>}
  <Note key={cat} date={date} cat={cat} saved={db.notes.find(n=>n.id===date+'_'+cat)} api={api} run={run}/>
 </div>
}
