'use client';
import {t} from '../../../lib/i18n';
import {useState} from 'react';
import {useParams} from 'next/navigation';
import {useApi,rp} from '../../../lib/api';
import Rail from '../../../lib/Rail';
const key=d=>[d.getFullYear(),d.getMonth()+1,d.getDate()].map(n=>String(n).padStart(2,'0')).join('-');
const NoSchedule=()=><svg viewBox="0 0 180 180" aria-hidden="true">
  <circle cx="90" cy="90" r="88" fill="#efefef"/><path fill="#d9d9d9" d="M36 88h106v54H36z"/>
  <path d="M36 80h106" stroke="#d9d9d9" strokeWidth="16"/><path d="M36 80h106" stroke="#929292" strokeWidth="16" strokeDasharray="12 16"/>
  <path d="M34 62L138 33" stroke="#d9d9d9" strokeWidth="17"/><path d="M34 62L138 33" stroke="#929292" strokeWidth="17" strokeDasharray="12 16"/>
  <circle cx="130" cy="100" r="25" fill="#929292"/><path d="M120 90l20 20m0-20l-20 20" stroke="#fff" strokeWidth="6" strokeLinecap="round"/></svg>;
export default function Detail(){
  const {id}=useParams(),[m]=useApi('/movies/'+id),[list]=useApi('/schedules?movie_id='+id);
  const [day,setDay]=useState(''),[more,setMore]=useState(false),[play,setPlay]=useState(false);
  if(!m)return <p>{t('Memuat…','Loading…')}</p>;
  const yt=m.trailer_url?.match(/(?:v=|youtu\.be\/|embed\/|shorts\/|live\/)([\w-]{11})/)?.[1];
  const days=Array.from({length:16},(_,i)=>{const d=new Date();d.setDate(d.getDate()+i);return d});
  const has=k=>list?.some(j=>j.show_time.startsWith(k));
  const sel=day||key(days[0]);
  const city=typeof window!=='undefined'?localStorage.getItem('city'):'';
  const today=list?.filter(j=>j.show_time.startsWith(sel)&&(!city||j.city===city))||[];
  const cinemas=[...new Set(today.map(j=>j.cinema))];
  const long=m.description?.length>140;
  return <div className="film">
    {(m.backdrop_url||m.poster_url)&&<div className="backdrop" style={{backgroundImage:`url("${m.backdrop_url||m.poster_url}")`}}/>}
    <div className="crumb"><a href="/">{t('Beranda','Home')}</a> / <a href="/movies">{t('Film','Movies')}</a> / <span>{m.title}</span></div>
    <div className="detail">
      <div className="poster">{m.poster_url?<img src={m.poster_url} alt={m.title}/>:m.title}</div>
      <div><h1>{m.title}</h1>
        <div className="chips">{m.rating&&<span className="age">{m.rating}</span>}{m.genre&&<span className="chip">{m.genre}</span>}
          <span className="chip">{Math.floor(m.duration/60)}h {m.duration%60}m</span>
          {yt&&<button className="play" aria-label="Putar trailer" onClick={()=>setPlay(true)}>▶</button>}</div>
        <dl>{[[t('Sutradara','Director'),m.director],[t('Pemeran','Starring'),m.cast_list],[t('Bahasa','Language'),m.language],[t('Rilis','Release'),m.release_date]].map(([k,v])=><div key={k}><dt>{k}</dt><dd>{v||'-'}</dd></div>)}</dl>
        <b>{t('Sinopsis','Synopsis')}</b>
        <p>{long&&!more?m.description.slice(0,140)+' ':m.description}{long&&<button className="more" onClick={()=>setMore(!more)}>{more?t('tutup','show less'):t('...selengkapnya','...read more')}</button>}</p></div></div>
    <>
      <Rail>{days.map((d,i)=>{const k=key(d);return <button key={k} className={'date'+(k===sel?' on':'')} disabled={!has(k)} onClick={()=>setDay(k)}>
        <span>{i?d.toLocaleDateString(t('id-ID','en-US'),{weekday:'short'}):t('Hari ini','Today')}</span><b>{k.slice(8)}</b></button>})}</Rail>
      {list&&!today.length&&<div className="empty"><NoSchedule/>{t('Jadwal tidak ditemukan','No schedule found')}</div>}
      {cinemas.map(c=><section key={c}><h2>{c}</h2><div className="row">{today.filter(j=>j.cinema===c).map(j=>
        <a key={j.id} className="time" href={`/booking/${m.id}?jadwal=${j.id}`}><b>{j.show_time.slice(11,16)}</b><small>{j.studio}, {rp(j.price)}</small></a>)}</div></section>)}</>
    {play&&<div className="modal" onClick={()=>setPlay(false)}><div>
      <button onClick={()=>setPlay(false)}>{t('Tutup','Close')}</button>
      <iframe src={`https://www.youtube.com/embed/${yt}?autoplay=1`} title="Trailer" referrerPolicy="strict-origin-when-cross-origin" allow="autoplay; encrypted-media; picture-in-picture" allowFullScreen/></div></div>}
  </div>
}
