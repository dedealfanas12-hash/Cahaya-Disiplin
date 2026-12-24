import {useState} from 'react'
import {createUserWithEmailAndPassword,signInWithEmailAndPassword,GoogleAuthProvider,signInWithPopup,sendPasswordResetEmail} from 'firebase/auth'
import {auth} from '../firebase'
const ERR={'auth/invalid-credential':'Email atau password salah.','auth/email-already-in-use':'Email sudah terdaftar. Pilih Masuk, atau gunakan Google.','auth/weak-password':'Password minimal 6 karakter.','auth/operation-not-allowed':'Metode login ini belum diaktifkan di Firebase (Authentication → Sign-in method).','auth/unauthorized-domain':'Domain situs belum ditambahkan di Authentication → Settings → Authorized domains.','auth/popup-blocked':'Popup diblokir browser. Izinkan popup lalu coba lagi.','auth/invalid-email':'Format email tidak valid.','auth/too-many-requests':'Terlalu banyak percobaan. Coba lagi beberapa menit lagi.','auth/popup-closed-by-user':'','auth/cancelled-popup-request':''}
export default function Auth(){
 const [f,setF]=useState({email:'',password:''}),[reg,setReg]=useState(false),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false)
 const go=async fn=>{setBusy(true);setMsg('');try{await fn()}catch(x){setMsg(x.code in ERR?ERR[x.code]:x.message)}setBusy(false)}
 const reset=()=>{if(!f.email){setMsg('Isi email dulu, lalu klik Lupa password.');return}go(async()=>{await sendPasswordResetEmail(auth,f.email);setMsg('Jika email terdaftar, tautan atur ulang password sudah dikirim. Cek juga folder Spam.')})}
 return <div className="card mx-auto mt-16 max-w-sm space-y-4">
  <h1 className="text-xl font-bold">◆ Life Planner</h1><p className="text-sm text-slate-400">Pilih salah satu cara masuk. Data akan sama selama akunnya sama.</p>
  <button disabled={busy} className="btn w-full !bg-white !text-slate-800" onClick={()=>go(()=>signInWithPopup(auth,new GoogleAuthProvider()))}><b className="mr-2 text-blue-600">G</b>Lanjutkan dengan Google</button>
  <div className="flex items-center gap-2 text-xs text-slate-500"><span className="h-px flex-1 bg-slate-800"/>atau dengan email<span className="h-px flex-1 bg-slate-800"/></div>
  <form onSubmit={e=>{e.preventDefault();go(()=>(reg?createUserWithEmailAndPassword:signInWithEmailAndPassword)(auth,f.email,f.password))}} className="space-y-3">
   {['email','password'].map(k=><input key={k} className="inp" type={k} placeholder={k} required minLength={k==='password'?6:undefined} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
   <button disabled={busy} className="btn w-full">{reg?'Daftar dengan Email':'Masuk dengan Email'}</button></form>
  {!reg&&<button type="button" className="tab w-full" onClick={reset}>Lupa password?</button>}
  <button type="button" className="tab w-full" onClick={()=>{setReg(!reg);setMsg('')}}>{reg?'Sudah punya akun? Masuk':'Belum punya akun? Daftar'}</button>
  <p className="text-sm text-blue-300">{busy?'Memproses…':msg}</p></div>
}
