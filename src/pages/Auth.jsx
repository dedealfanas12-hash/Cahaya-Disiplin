import {useState} from 'react'
import {sb} from '../lib'
export default function Auth(){
 const [f,setF]=useState({email:'',password:''}),[reg,setReg]=useState(false),[msg,setMsg]=useState('')
 const submit=async e=>{e.preventDefault();setMsg('Memproses…');const {data,error}=reg?await sb.auth.signUp({...f,options:{emailRedirectTo:location.origin+location.pathname}}):await sb.auth.signInWithPassword(f);setMsg(error?error.message:reg&&!data.session?'Cek email untuk konfirmasi, lalu masuk.':'')}
 return <form onSubmit={submit} className="card mx-auto mt-24 max-w-sm space-y-3"><h1 className="text-xl font-bold">{reg?'Daftar':'Masuk'} · Life Planner</h1>
  {['email','password'].map(k=><input key={k} className="inp" type={k} placeholder={k} required minLength={k==='password'?6:undefined} value={f[k]} onChange={e=>setF({...f,[k]:e.target.value})}/>)}
  <button className="btn w-full">{reg?'Daftar':'Masuk'}</button><button type="button" className="tab w-full" onClick={()=>setReg(!reg)}>{reg?'Sudah punya akun':'Buat akun baru'}</button><p className="text-sm text-blue-300">{msg}</p></form>
}
