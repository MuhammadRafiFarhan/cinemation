'use client';
import {t} from '../../lib/i18n';
import {useEffect,useState} from 'react';
import {useApi,Poster} from '../../lib/api';
export default function Movies(){
  const [movies]=useApi('/movies'),[tab,setTab]=useState('now_playing');
  useEffect(()=>{const t=new URLSearchParams(location.search).get('tab');if(t)setTab(t)},[]);
  const list=movies?.filter(m=>m.status===tab);
  return <div className="catalog">
    <h1><a href="/" aria-label="Kembali ke beranda">←</a> {t('Film','Movies')}</h1>
    <div className="pills">{[['now_playing',t('Sedang Tayang','Now Playing')],['upcoming',t('Segera Tayang','Coming Soon')]].map(([v,l])=>
      <button key={v} className={tab===v?'on':''} aria-pressed={tab===v} onClick={()=>setTab(v)}>{l}</button>)}</div>
    {list?.length===0&&<p>{t('Belum ada film di daftar ini.','No movies in this list yet.')}</p>}
    <div className="grid">{list?.map(m=><Poster key={m.id} m={m}/>)}</div>
  </div>
}
