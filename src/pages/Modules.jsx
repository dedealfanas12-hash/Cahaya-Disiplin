import Workout from './Workout'
import {CATS,DAYS,ROTATION,SPORT,weekOf,dayIdx} from '../lib'
export default function Modules({db,cat,setCat,toggle}){
 const w=weekOf(new Date(),db.anchor)
 const plan=cat==='Kesehatan'?SPORT.map((s,i)=>[i,s]):ROTATION.map((r,i)=>[i,r[0],r[1]]).filter(r=>cat==='Intelektual'||r[2]===cat)
 return <div className="space-y-4"><div className="flex flex-wrap gap-2">{Object.keys(CATS).slice(0,5).map(c=><button key={c} className={c===cat?'btn':'card'} onClick={()=>setCat(c)}>{CATS[c]} {c}</button>)}</div>
  {cat==='Kesehatan'&&<Workout db={db} toggle={toggle}/>}{cat!=='Spiritual'&&cat!=='Kesehatan'&&<section className="card"><h2 className="mb-2 font-bold">{cat==='Kesehatan'?'Olahraga mingguan':'Rotasi belajar'}</h2>{plan.map(([i,t])=><p key={i} className={'border-b border-slate-800 py-2 text-sm '+(i===dayIdx(new Date())?'text-blue-400 font-bold':'')}>{DAYS[i]} — {t}</p>)}</section>}
  <section className="card"><h2 className="mb-2 font-bold">Kegiatan {cat} (Minggu {w})</h2>{db.activities.filter(a=>a.week===w&&a.category===cat).map(a=><p key={a.id} className="py-1 text-sm">{a.start_time}–{a.end_time} · {a.title}</p>)}
   <p className="mt-2 text-xs text-slate-500">Total selesai: {db.checks.filter(c=>c.category===cat).length} checklist</p></section></div>
}
