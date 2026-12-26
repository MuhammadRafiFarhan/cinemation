'use client';
import {useEffect,useState} from 'react';
import {FaEye,FaEyeSlash} from 'react-icons/fa6';
import {api} from './api';
import {t} from './i18n';
export default function Auth({register}){
  const [f,setF]=useState({username:'',password:'',confirm:''}),[show,setShow]=useState(false),[msg,setMsg]=useState(''),[busy,setBusy]=useState(false);
  useEffect(()=>{if(location.search.includes('baru=1'))setMsg(t('Akun dibuat. Silakan masuk.','Account created. Please log in.'))},[]);
  const set=k=>e=>{setF({...f,[k]:e.target.value});setMsg('')};
  const ready=f.username&&f.password&&(!register||f.confirm);
  async function submit(e){
    e.preventDefault();
    if(register&&f.password!==f.confirm)return setMsg(t('Konfirmasi password tidak sama.','Passwords do not match.'));
    setBusy(true);
    try{
      const r=await api(register?'/register':'/login','POST',{username:f.username.trim(),password:f.password});
      if(register)location.href='/login?baru=1';
      else{localStorage.setItem('session',JSON.stringify(r));location.href=r.role==='admin'?'/admin':'/'}
    }catch(err){setMsg(err.message);setBusy(false)}
  }
  const password=(k,label)=><label>{label}*<span className="pass"><input type={show?'text':'password'} placeholder={label} value={f[k]} onChange={set(k)} minLength={register?6:undefined} required/>
    <button type="button" aria-label={t('Tampilkan password','Show password')} aria-pressed={show} onClick={()=>setShow(!show)}>{show?<FaEyeSlash/>:<FaEye/>}</button></span></label>;
  return <form className="auth" onSubmit={submit}>
    <h1>{register?t('Daftar','Sign Up'):t('Masuk','Log In')}</h1>
    <p>{register?t('Buat akun untuk mulai memesan tiket','Create an account to start booking'):t('Selamat datang kembali, silakan masuk ke akunmu','Welcome back, please sign in to your account')}</p>
    <label>{register?'Email':t('Email atau username','Email or username')}*<input type={register?'email':'text'} maxLength={50} placeholder={t('Alamat email','Email address')} value={f.username} onChange={set('username')} required/></label>
    {password('password','Password')}
    {register?password('confirm',t('Ulangi password','Confirm password'))
      :<button type="button" className="link forgot" onClick={()=>setMsg(t('Reset password belum otomatis. Hubungi admin bioskop.','Automatic reset is not available yet. Please contact the cinema admin.'))}>{t('Lupa password?','Forgot password?')}</button>}
    {msg&&<p className="msg" role="alert">{msg}</p>}
    <button className="submit" disabled={!ready||busy}>{register?t('Daftar','Sign Up'):t('Masuk','Login')}</button>
    <p>{register?t('Sudah punya akun?','Already registered?'):t('Belum punya akun?','Not registered yet?')} <a className="link" href={register?'/login':'/register'}>{register?t('Masuk','Login'):t('Daftar','Sign Up')}</a></p>
  </form>
}
