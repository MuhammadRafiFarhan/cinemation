'use client';
import {t} from '../lib/i18n';
import {useState} from 'react';
import {useApi,Poster} from '../lib/api';
import Rail from '../lib/Rail';
import Slide,{sections} from '../lib/Slide';
const Head=({title,sub,href})=><div className="head"><div><h2>{title}</h2><p>{sub}</p></div><a className="view" href={href}>{t('Lihat semua','View All')} ›</a></div>;
export default function Home(){
  const [movies]=useApi('/movies'),[promos]=useApi('/promos'),[tab,setTab]=useState('now_playing');
  const list=movies?.filter(m=>m.status===tab)||[];
  const of=c=>promos?.filter(p=>(p.category||'hero')===c)||[];
  return <>
    {of('hero').length>0&&<Rail kind="hero" auto>{of('hero').map(p=><Slide key={p.id} p={p}/>)}</Rail>}
    <Head title={t('Jelajahi Film','Explore Movies')} sub={t('Film seru yang siap menghiburmu!','Exciting movies that will entertain you!')} href={'/movies?tab='+tab}/>
    <div className="tabs">{[['now_playing',t('Sedang tayang','Now playing')],['upcoming',t('Segera tayang','Upcoming')]].map(([v,l])=>
      <button key={v} className={tab===v?'on':''} onClick={()=>setTab(v)}>{l}</button>)}</div>
    {list.length?<Rail key={tab}>{list.map((m,i)=><Poster key={m.id} m={m} rank={i+1}/>)}</Rail>:<p className="center">{t('Belum ada film di daftar ini.','No movies in this list yet.')}</p>}
    <div className="dotted"/>
    {sections.map(([c,title,sub,kind])=>of(c).length>0&&<section key={c} id={c}>
      <Head title={title} sub={sub} href={'/promo?bagian='+c}/>
      <Rail kind={kind}>{of(c).map(p=><Slide key={p.id} p={p}/>)}</Rail><div className="dotted"/></section>)}
  </>
}
