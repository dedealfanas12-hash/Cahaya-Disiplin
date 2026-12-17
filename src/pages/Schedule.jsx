import {useState} from 'react'
import {sb,DAYS,CATS,weekOf,monday,add,iso} from '../lib'
export default function Schedule({db,run}){
 const blank={title:'',start_time:'',end_time:'',category:'Rutinitas',day:null}
 const [week,setWeek]=useState(weekOf(new Date(),db.anchor)),[day,setDay]=useState('all'),[f,setF]=useState(blank)
 const set=(k,v)=>setF({...f,[k]:v})
 const save=async e=>{e.preventDefault();const {id,user_id,...row}={...f,week};if(await run(id?sb.from('activities').update(row).eq('id',id):sb.from('activities').insert(row)))setF(blank)}
 const rows=db.activities.filter(a=>a.week===week&&(day==='all'||a.day===null||a.day===+day))
 const setCurrent=n=>run(sb.from('settings').upsert({anchor:iso(add(monday(new Date()),n===1?0:-7))}))
 return <div className="space-y-4">
  <div className="card flex flex-wrap gap-2">{[1,2].map(n=><button key={n} className={week===n?'btn':'tab'} onClick={()=>setWeek(n)}>Minggu {n}</button>)}
   <select className="inp !w-auto" value={day} onChange={e=>setDay(e.target.value)}><option value="all">Semua (mingguan)</option>{DAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select>
   <button className="tab" onClick={()=>setCurrent(week)}>Jadikan minggu berjalan</button></div>
  <form onSubmit={save} className="card grid grid-cols-2 gap-2 md:grid-cols-3">
   <input className="inp col-span-2 md:col-span-3" placeholder="Nama kegiatan" required value={f.title} onChange={e=>set('title',e.target.value)}/>
   {['start_time','end_time'].map(k=><input key={k} aria-label={k==='start_time'?'Mulai':'Selesai'} type="time" required className="inp" value={f[k]} onChange={e=>set(k,e.target.value)}/>)}
   <select className="inp" value={f.category} onChange={e=>set('category',e.target.value)}>{Object.keys(CATS).map(c=><option key={c}>{c}</option>)}</select>
   <select className="inp" value={f.day??''} onChange={e=>set('day',e.target.value===''?null:+e.target.value)}><option value="">Setiap hari</option>{DAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select>
   <button className="btn">{f.id?'Simpan perubahan':'Tambah'} (Minggu {week})</button>{f.id&&<button type="button" className="tab" onClick={()=>setF(blank)}>Batal</button>}</form>
  <div className="card overflow-x-auto"><table className="w-full text-sm"><tbody>{rows.map(a=><tr key={a.id} className="border-b border-slate-800"><td className="whitespace-nowrap py-2 pr-2 text-blue-300">{a.start_time}–{a.end_time}</td><td>{CATS[a.category]} {a.title}<div className="text-xs text-slate-500">{a.day===null?'Setiap hari':DAYS[a.day]}</div></td>
   <td className="whitespace-nowrap text-right"><button className="p-2" aria-label="Edit" onClick={()=>{setF(a);scrollTo(0,0)}}>✏️</button><button className="p-2" aria-label="Hapus" onClick={()=>confirm('Hapus '+a.title+'?')&&run(sb.from('activities').delete().eq('id',a.id))}>🗑️</button></td></tr>)}</tbody></table>{!rows.length&&<p>Belum ada kegiatan.</p>}</div>
 </div>
}
