import {useState} from 'react'
import {sendPasswordResetEmail} from 'firebase/auth'
import {auth} from '../firebase'
const dl=(name,text,type)=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1500)}
const csv=rows=>'\uFEFF'+rows.map(r=>r.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(',')).join('\r\n')
export default function Settings({api,user}){
 const [msg,setMsg]=useState(''),[pm,setPm]=useState(''),pw=user.providerData?.some(p=>p.providerId==='password'),st=new Date().toISOString().slice(0,10)
 const go=async f=>{setMsg('Memproses…');try{setMsg(await f())}catch(e){setMsg('❌ '+e.message)}}
 const json=()=>go(async()=>{const o=await api.exportAll();dl(`life-planner-cadangan-${st}.json`,JSON.stringify(o),'application/json');return `✅ Cadangan diunduh: ${o.data.activities.length} kegiatan, ${o.data.checks.length} centang, ${o.data.notes.length} catatan.`})
 const rc=()=>go(async()=>{const c=(await api.exportAll()).data.checks.sort((a,b)=>a.date.localeCompare(b.date));dl(`riwayat-aktivitas-${st}.csv`,csv([['Tanggal','Kategori','Kegiatan'],...c.map(x=>[x.date,x.category,x.title])]),'text/csv');return `✅ ${c.length} baris riwayat aktivitas diunduh.`})
 const rn=()=>go(async()=>{const n=(await api.exportAll()).data.notes.sort((a,b)=>a.date.localeCompare(b.date));dl(`catatan-${st}.csv`,csv([['Tanggal','Jenis','Isi'],...n.map(x=>[x.date,x.type,x.content])]),'text/csv');return `✅ ${n.length} catatan diunduh.`})
 const imp=e=>{const f=e.target.files[0];e.target.value='';if(!f||!confirm('Impor akan menambah atau menimpa data yang ID-nya sama. Lanjutkan?'))return;go(async()=>`✅ ${await api.importAll(JSON.parse(await f.text()))} data berhasil diimpor.`)}
 return <div className="space-y-4">
  <section className="card"><h2 className="font-bold">Akun</h2><p className="mt-1 text-sm text-slate-300">{user.email}</p><p className="text-xs text-slate-500">ID akun: …{user.uid.slice(-6)}</p></section>
  <section className="card"><h2 className="font-bold">Keamanan</h2>{pw?<><p className="mb-2 mt-1 text-xs text-slate-400">Kirim tautan ke email Anda untuk mengganti password.</p><button className="tab" onClick={async()=>{setPm('Mengirim…');try{await sendPasswordResetEmail(auth,user.email);setPm('✅ Email atur ulang password dikirim ke '+user.email+'. Cek juga folder Spam.')}catch(e){setPm('❌ '+e.message)}}}>Kirim email atur ulang password</button>{pm&&<p className="mt-2 text-sm text-blue-300">{pm}</p>}</>:<p className="mt-1 text-sm text-slate-400">Akun ini masuk dengan Google, jadi password dikelola oleh Google.</p>}</section>
  <section className="card"><h2 className="font-bold">Cadangan data</h2><p className="mb-3 mt-1 text-xs text-slate-400">Simpan file cadangan di HP atau Google Drive, sebaiknya seminggu sekali. Cadangan berisi seluruh jadwal, riwayat, catatan, dan pengaturan.</p>
   <div className="flex flex-wrap gap-2"><button className="btn" onClick={json}>⬇ Unduh cadangan lengkap (JSON)</button><button className="tab" onClick={rc}>Riwayat aktivitas (CSV)</button><button className="tab" onClick={rn}>Catatan (CSV)</button></div>
   <label className="mt-4 block text-xs text-slate-400">Pulihkan dari cadangan (file JSON)<input type="file" accept=".json,application/json" className="inp mt-1" onChange={imp}/></label>
   {msg&&<p className="mt-3 whitespace-pre-wrap text-sm text-blue-300">{msg}</p>}</section></div>
}
