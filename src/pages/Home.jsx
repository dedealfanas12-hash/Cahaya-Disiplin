import {CATS,TARGETS,ROTATION,SPORT,iso,dayIdx,weekOf,forDay} from '../lib'
import {Bar,Check} from './ui'
export default function Home({db,run,api,toggle,setPage,setCat}){
 const now=new Date(),date=iso(now),today=forDay(db.activities,now,db.week),done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item))
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2"><p className="text-2xl font-bold">{now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
   <div className="mb-3 flex flex-wrap items-center gap-2"><div className="flex rounded-xl border border-blue-900/60 p-1">{[1,2].map(n=><button key={n} onClick={()=>run(()=>api.setWeek(n))} className={db.week===n?'btn !py-1':'tab !py-1'}>Minggu {n}</button>)}</div><span className="text-sm text-blue-400">{ROTATION[dayIdx(now)][0]} · {SPORT[dayIdx(now)]}</span></div>
   <Bar label="Target harian" n={TARGETS.filter((_,i)=>done.has('t'+i)).length} of={8}/><Bar label="Jadwal hari ini" n={today.filter(a=>done.has(a.id)).length} of={today.length}/></section>
  <section className="card md:col-span-2 grid grid-cols-3 gap-2 sm:grid-cols-5">{Object.keys(CATS).slice(0,5).map(c=><button key={c} className="card text-xs" onClick={()=>{setCat(c);setPage('Modul')}}><div className="text-2xl">{CATS[c]}</div>{c}</button>)}</section>
  <section className="card"><h2 className="font-bold">Target harian</h2>{TARGETS.map((t,i)=><Check key={t} on={done.has('t'+i)} onClick={()=>toggle(date,'t'+i,t,'Target')}>{t}</Check>)}</section>
  <section className="card"><h2 className="font-bold">Jadwal hari ini</h2>{!today.length&&<p className="mt-2 text-sm text-slate-500">{db.loading?'Memuat jadwal…':'Belum ada kegiatan. Tambahkan lewat menu Jadwal.'}</p>}
   {today.map(a=><Check key={a.id} on={done.has(a.id)} onClick={()=>toggle(date,a.id,a.title,a.category)}><b className="text-blue-300">{a.start_time}–{a.end_time}</b> {CATS[a.category]} {a.title}</Check>)}</section>
 </div>
}
