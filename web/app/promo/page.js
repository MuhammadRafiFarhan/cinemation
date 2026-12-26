'use client';
import {useEffect,useState} from 'react';
import {useApi} from '../../lib/api';
import Slide,{sections} from '../../lib/Slide';
export default function Promo(){
  const [promos]=useApi('/promos'),[c,setC]=useState('');
  useEffect(()=>setC(new URLSearchParams(location.search).get('bagian')||''),[]);
  return <><h1>{sections.find(s=>s[0]===c)?.[1]||'Promo'}</h1>
    {promos?.filter(p=>!c||p.category===c).map(p=><div key={p.id}><Slide p={p}/><h3>{p.title}</h3><p>{p.body}</p></div>)}</>
}
