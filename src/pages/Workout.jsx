import {useState} from 'react'
import {DAYS,WORKOUT,PROGRAM,TIPS,iso,dayIdx} from '../lib'
import {Bar,Check} from './ui'
function Extra({db,date,toggle}){
 const [t,setT]=useState(''),xo=db.checks.find(c=>c.date===date&&c.item==='xo')
 return <div className="mt-3 border-t border-slate-800 pt-3 text-sm"><p className="mb-2 text-xs text-slate-400">Selesaikan semua latihan di atas, atau isi olahraga lain: kegiatan "Olahraga" di jadwal otomatis tercentang.</p>
  {xo?<p>✓ {xo.title} <button className="tab" onClick={()=>toggle(date,'xo','','Kesehatan')}>Batalkan</button></p>
  :<div className="flex gap-2"><input className="inp" placeholder="Olahraga lain (mis. Badminton 45 menit)" value={t} onChange={e=>setT(e.target.value)}/><button className="btn" disabled={!t.trim()} onClick={()=>toggle(date,'xo','Olahraga lain: '+t.trim(),'Kesehatan')}>Selesai</button></div>}</div>
}
export default function Workout({db,toggle}){
 const now=new Date(),t=dayIdx(now),date=iso(now),[d,setD]=useState(t),w=WORKOUT[d]
 const done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item)),key=i=>`w${d}_${i}`,pic=i=>d===6?null:<img src={`${import.meta.env.BASE_URL}ex/${d}_${i}.webp`} alt={WORKOUT[d].items[i][0]} loading="lazy" className="h-28 w-auto shrink-0 rounded-lg"/>
 return <div className="space-y-3">
  <section className="card"><div className="flex flex-wrap gap-2">{DAYS.map((x,i)=><button key={x} onClick={()=>setD(i)} className={i===d?'btn':'tab'}>{x}{i===t?' •':''}</button>)}</div>
   <h2 className="mt-3 text-lg font-bold text-blue-300">{DAYS[d]} – {w.title}</h2>
   <p className="text-xs text-slate-400">±45 menit (05.30–06.15) · {w.note}</p>{d===6&&<img src={`${import.meta.env.BASE_URL}ex/6_b.webp`} alt="Istirahat" className="mt-3 w-full max-w-xs rounded-xl"/>}</section>
  <section className="card">{d===t&&<Bar label="Latihan hari ini" n={w.items.filter((_,i)=>done.has(key(i))).length} of={w.items.length}/>}
   {w.items.map(([n,dose],i)=>d===t
    ?<Check key={i} on={done.has(key(i))} onClick={()=>toggle(date,key(i),`${DAYS[d]}: ${n}`,'Kesehatan')}><span className="flex items-center gap-3">{pic(i)}<span><b>{i+1}. {n}</b> — {dose}</span></span></Check>
    :<p key={i} className="flex items-center gap-3 border-b border-slate-800 py-2 text-sm">{pic(i)}<span><b>{i+1}. {n}</b> — {dose}</span></p>)}
   {d!==t&&<p className="mt-2 text-xs text-slate-500">Centang tersedia saat Anda membuka hari ini ({DAYS[t]}).</p>}{d===t&&<Extra db={db} date={date} toggle={toggle}/>}</section>
  <section className="grid gap-3 md:grid-cols-2"><div className="card"><h3 className="mb-2 font-bold">Program progresif 30 hari</h3>{PROGRAM.map(([a,b])=><p key={a} className="flex justify-between gap-3 border-b border-slate-800 py-1 text-sm"><b className="text-blue-300">{a}</b><span className="text-right">{b}</span></p>)}</div>
   <div className="card"><h3 className="mb-2 font-bold">Tips penting</h3>{TIPS.map(x=><p key={x} className="py-1 text-sm">✔ {x}</p>)}</div></section></div>
}
