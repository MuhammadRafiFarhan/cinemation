'use client';
import {t} from '../lib/i18n';
import {useEffect,useState} from 'react';
import {usePathname} from 'next/navigation';
import {api,session} from '../lib/api';
import Search from '../lib/Search';
import Footer from '../lib/Footer';
import './globals.css';
export default function Layout({children}){
  const home=usePathname()==='/';
  const [u,setU]=useState(null),[cities,setCities]=useState([]),[city,setCity]=useState(''),[search,setSearch]=useState(false),[ready,setReady]=useState(false);
  useEffect(()=>{
    setU(session());setReady(true);document.documentElement.lang=localStorage.getItem('lang')||'id';setCity(localStorage.getItem('city')||'');
    api('/cinemas').then(d=>setCities([...new Set(d.map(c=>c.city).filter(Boolean))])).catch(()=>{});
  },[]);
  const pick=v=>{localStorage.setItem('city',v);location.reload()};
  const out=()=>{localStorage.removeItem('session');location.href='/'};
  return <html lang="id"><body>{ready&&<>
    <nav><a className="logo" href="/">Cinemation</a>{search&&home?<Search onClose={()=>setSearch(false)}/>:<><a href="/movies">{t('Film','Movies')}</a><a href="/#feature">{t('Fitur Spesial','Special Feature')}</a><a href="/#food">F&amp;B</a><a href="/promo">Promo</a>
      {u?.role==='admin'&&<a href="/admin">Admin</a>}{u&&<a href="/tickets">{t('Tiket saya','My tickets')}</a>}
      <span className="actions"><select aria-label="Kota" value={city} onChange={e=>pick(e.target.value)}><option value="">📍 {t('Semua kota','All cities')}</option>{cities.map(c=><option key={c}>{c}</option>)}</select>
        {u?<button onClick={out}>{t('Keluar','Logout')} ({u.username})</button>:<><a className="navbtn" href="/login">{t('Masuk','Login')}</a><a className="navbtn solid" href="/register">{t('Daftar','Sign Up')}</a></>}
        {home&&<button className="navbtn" aria-label="Buka pencarian" onClick={()=>setSearch(true)}>⌕</button>}</span></>}</nav>
    <main>{children}</main><Footer/></>}</body></html>
}
