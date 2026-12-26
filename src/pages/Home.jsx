import {progInfo,SUBS,tm,CATS,TCATS,TLABEL,ROTATION,SPORT,iso,dayIdx,dayItems} from '../lib'
import {Bar,Check} from './ui'
export default function Home({db,run,api,toggle,setPage,setCat}){
 const now=new Date(),date=iso(now),today=dayItems(db.activities,now,db.week),done=new Set(db.checks.filter(c=>c.date===date).map(c=>c.item))
 const goal=TCATS.filter(c=>today.some(a=>a.tcat===c)),stat=c=>{const l=today.filter(a=>a.tcat===c);return[l.filter(a=>done.has(a.id)).length,l.length]}
 const hit=goal.filter(c=>{const[n,m]=stat(c);return n===m})
 return <div className="grid gap-4 md:grid-cols-2">
  <section className="card md:col-span-2"><p className="text-2xl font-bold">{now.toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</p>
   <div className="mb-3 flex flex-wrap items-center gap-2"><div className="flex rounded-xl border border-blue-900/60 p-1">{Array.from({length:db.weeks},(_,i)=>i+1).map(n=><button key={n} onClick={()=>run(()=>api.setWeek(n))} className={db.week===n?'btn !py-1':'tab !py-1'}>Minggu {n}</button>)}</div><span className="text-sm text-blue-400">{ROTATION[dayIdx(now)][0]} · {SPORT[dayIdx(now)]}</span></div>
   {(pi=>pi&&!pi.wait&&!pi.done&&<p className="mb-2 text-xs text-slate-400">Program 30 hari · Hari {pi.day}/30 · {pi.ph[3]} · saran {pi.ph[2]} set</p>)(progInfo(db.program&&db.program.start))}
   <Bar label="Target harian" n={hit.length} of={goal.length}/><Bar label="Jadwal hari ini" n={today.filter(a=>done.has(a.id)).length} of={today.length}/></section>
  <section className="card md:col-span-2 grid grid-cols-3 gap-2">{['Spiritual','Kesehatan','Intelektual'].map(c=><button key={c} className="card text-xs" onClick={()=>{setCat(c==='Intelektual'?SUBS[0].id:c);setPage('Modul')}}><div className="text-2xl">{c==='Intelektual'?'🧠':CATS[c]}</div>{c}</button>)}</section>
  <section className="card"><h2 className="font-bold">Target harian</h2><p className="mb-2 text-xs text-slate-400">Tercentang otomatis saat semua kegiatan kategorinya selesai. Ketuk untuk membuka.</p>
   {goal.map(c=>{const[n,m]=stat(c);return <Check key={c} on={n===m} onClick={()=>{setCat(c);setPage('Modul')}}>{CATS[c]} {TLABEL[c]} <span className="text-xs text-slate-500">{n}/{m}</span></Check>})}</section>
  <section className="card"><h2 className="font-bold">Jadwal hari ini</h2>{!today.length&&<p className="mt-2 text-sm text-slate-500">{db.loading?'Memuat jadwal…':'Belum ada kegiatan. Tambahkan lewat menu Jadwal.'}</p>}
   {today.map(a=><Check key={a.id} on={done.has(a.id)} onClick={()=>toggle(date,a.id,a.title,a.tcat)}><b className="text-blue-300">{tm(a)}</b> {CATS[a.tcat]} {a.title}</Check>)}</section>
 </div>
}
