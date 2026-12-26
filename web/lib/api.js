'use client';
import {useEffect,useState} from 'react';
export const session=()=>{try{return JSON.parse(localStorage.getItem('session'))}catch{return null}};
export async function api(path,method='GET',body){
  const r=await fetch((process.env.NEXT_PUBLIC_API||'http://localhost:4000/api')+path,{method,
    headers:{'Content-Type':'application/json',Authorization:'Bearer '+(session()?.token||'')},body:body&&JSON.stringify(body)});
  const d=await r.json();
  if(!r.ok)throw new Error(d.error);
  return d;
}
export function useApi(path){
  const [data,set]=useState(null),[n,setN]=useState(0);
  useEffect(()=>{if(path)api(path).then(set).catch(e=>alert(e.message))},[path,n]);
  return [data,()=>setN(x=>x+1)];
}
export const rp=n=>'Rp'+Number(n).toLocaleString('id-ID');
const short=n=>new Intl.NumberFormat('en',{notation:'compact',maximumFractionDigits:1}).format(n||0);
export function Poster({m,rank}){
  const adult=/17|18|21/.test(m.rating);
  return <a className="card" href={'/movies/'+m.id}>
    {rank&&<span className="rank">{rank}</span>}{m.badge&&<span className="tag">{m.badge}</span>}
    <div className="poster">{m.poster_url?<img src={m.poster_url} alt={m.title}/>:<span>{m.title}</span>}</div>
    <b className="title">{m.title}</b>
    <div className="meta">{m.rating&&<span className={'age'+(adult?' adult':'')}>{m.rating}</span>}
      <span className="score"><span className="star">★</span> {Number(m.score)||0}</span><span><span className="heart">♥</span> {short(m.likes)}</span></div></a>
}
