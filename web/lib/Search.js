'use client';
import {t} from './i18n';
import {useEffect,useState} from 'react';
import {api} from './api';
export default function Search({onClose}){
  const [q,setQ]=useState(''),[data,setData]=useState([]);
  useEffect(()=>{
    Promise.all(['movies','cinemas','promos'].map(t=>api('/'+t))).then(([m,c,p])=>setData([
      ...m.map(x=>({type:'Film',label:x.title,href:'/movies/'+x.id})),
      ...c.map(x=>({type:t('Bioskop','Cinema'),label:x.name+(x.city?', '+x.city:''),href:'/movies',city:x.city})),
      ...p.map(x=>({type:'Promo',label:x.title,href:'/promo?bagian='+(x.category||'hero')}))
    ])).catch(()=>{});
    const esc=e=>e.key==='Escape'&&onClose();
    addEventListener('keydown',esc);return ()=>removeEventListener('keydown',esc);
  },[]);
  const found=q.trim()?data.filter(x=>x.label.toLowerCase().includes(q.trim().toLowerCase())).slice(0,8):[];
  const go=x=>{if(x.city)localStorage.setItem('city',x.city);location.href=x.href};
  return <>
    <form className="search" role="search" onSubmit={e=>{e.preventDefault();found[0]&&go(found[0])}}>
      <span aria-hidden="true">⌕</span>
      <input autoFocus value={q} onChange={e=>setQ(e.target.value)} aria-label="Cari" placeholder={t('Cari film, bioskop, atau promo...','Search movies, cinemas, promotions...')}/>
      <button>{t('Cari','Search')}</button>
      {q.trim()&&<div className="results">{found.length?found.map((x,i)=><button type="button" key={i} onClick={()=>go(x)}><span>{x.label}</span><small>{x.type}</small></button>)
        :<p>{t('Tidak ada hasil untuk','No results for')} “{q}”.</p>}</div>}
    </form>
    <button type="button" className="close" aria-label="Tutup pencarian" onClick={onClose}>✕</button>
  </>
}
