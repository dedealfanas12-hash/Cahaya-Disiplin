import {useState} from 'react'
import {TLABEL,tm,DAYS,CATS,weekOf,monday,add,iso} from '../lib'
export default function Schedule({db,run,api}){
 const blank={title:'',start_time:'',end_time:'',category:'Rutinitas',day:null,any:false}
 const [week,setWeek]=useState(db.week),[day,setDay]=useState('all'),[f,setF]=useState(blank),[open,setOpen]=useState(false),[wm,setWm]=useState(false),[cp,setCp]=useState(0)
 const set=(k,v)=>setF({...f,[k]:v})
 const save=async e=>{e.preventDefault();const {id,any,...row}={...f,week};if(any){row.start_time='';row.end_time=''};if(await run(()=>api.saveAct(id,row))){setF(blank);setOpen(false)}}
 const rows=db.activities.filter(a=>a.week===week&&(day==='all'||a.day===null||a.day===+day))
 
 return <div className="space-y-4">
  <div className="card flex flex-wrap gap-2">{Array.from({length:db.weeks},(_,i)=>i+1).map(n=><button key={n} className={week===n?'btn':'tab'} onClick={()=>setWeek(n)}>Minggu {n}{db.week===n?' ●':''}</button>)}
   <select className="inp !w-auto" value={day} onChange={e=>setDay(e.target.value)}><option value="all">Semua (mingguan)</option>{DAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select>
   {week===db.week?<span className="px-3 py-2 text-sm text-blue-400">● Minggu {week} sedang aktif</span>:<button className="btn" onClick={()=>run(()=>api.setWeek(week))}>Aktifkan Minggu {week}</button>}<button className="btn ml-auto" onClick={()=>{setF(blank);setOpen(!open)}}>{open?'Tutup':'+ Tambah kegiatan'}</button><button className="tab" onClick={()=>setWm(!wm)}>⚙ Atur minggu</button></div>
  {wm&&<div className="card flex flex-wrap items-center gap-2 text-sm">
   {db.weeks<4&&<><span>Tambah Minggu {db.weeks+1}, salin dari:</span><select className="inp !w-auto" value={cp} onChange={e=>setCp(+e.target.value)}><option value={0}>Kosong</option>{Array.from({length:db.weeks},(_,i)=>i+1).map(n=><option key={n} value={n}>Minggu {n}</option>)}</select><button className="btn" onClick={async()=>{const n=db.weeks+1;if(await run(()=>api.addWeek(n,cp))){setWeek(n);setWm(false)}}}>Buat Minggu {db.weeks+1}</button></>}
   {db.weeks>1&&<button className="tab text-red-300" onClick={async()=>{if(confirm('Hapus Minggu '+db.weeks+' beserta seluruh kegiatannya?')&&await run(()=>api.delWeek(db.weeks))){setWeek(1);setWm(false)}}}>Hapus Minggu {db.weeks}</button>}</div>}
  {open&&<form onSubmit={save} className="card grid grid-cols-2 gap-2 md:grid-cols-3">
   <input className="inp col-span-2 md:col-span-3" placeholder="Nama kegiatan" required value={f.title} onChange={e=>set('title',e.target.value)}/>
   <label className="col-span-2 flex items-center gap-2 text-sm md:col-span-3"><input type="checkbox" checked={!!f.any} onChange={e=>set('any',e.target.checked)}/>Kapan saja (tanpa jam tertentu)</label>{!f.any&&['start_time','end_time'].map(k=><input key={k} aria-label={k==='start_time'?'Mulai':'Selesai'} type="time" required className="inp" value={f[k]} onChange={e=>set(k,e.target.value)}/>)}
   <select className="inp" value={f.category} onChange={e=>set('category',e.target.value)}>{Object.keys(CATS).map(c=><option key={c} value={c}>{TLABEL[c]||c}</option>)}</select>
   <select className="inp" value={f.day??''} onChange={e=>set('day',e.target.value===''?null:+e.target.value)}><option value="">Setiap hari</option>{DAYS.map((d,i)=><option key={d} value={i}>{d}</option>)}</select>
   <button className="btn">{f.id?'Simpan perubahan':'Tambah'} (Minggu {week})</button><button type="button" className="tab" onClick={()=>{setF(blank);setOpen(false)}}>Batal</button></form>}
  <div className="card overflow-x-auto"><table className="w-full text-sm"><tbody>{rows.map(a=><tr key={a.id} className="border-b border-slate-800"><td className="whitespace-nowrap py-2 pr-2 text-blue-300">{tm(a)}</td><td>{CATS[a.category]} {a.title}<div className="text-xs text-slate-500">{a.day===null?'Setiap hari':DAYS[a.day]}</div></td>
   <td className="whitespace-nowrap text-right"><button className="p-2" aria-label="Edit" onClick={()=>{setF({...a,any:!a.start_time});setOpen(true);scrollTo(0,0)}}>✏️</button><button className="p-2" aria-label="Hapus" onClick={()=>confirm('Hapus '+a.title+'?')&&run(()=>api.delAct(a.id))}>🗑️</button></td></tr>)}</tbody></table>{!rows.length&&<p>Belum ada kegiatan.</p>}</div>
 </div>
}
