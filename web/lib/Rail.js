'use client';
import {useEffect,useRef,useState} from 'react';

const DELAY=4000; // jeda geser dalam milidetik (4000 = 4 detik)

export default function Rail({children,kind='',auto}){
  const ref=useRef(null);
  const [pause,setPause]=useState(false);
  // Semua baris banner promo punya "kind", sedangkan daftar film tidak
  const autoSlide=auto||kind!=='';

  const move=dir=>{
    const el=ref.current;
    if(!el||el.children.length<2)return;
    const [a,b]=el.children;
    const step=b.offsetLeft-a.offsetLeft;
    const atStart=el.scrollLeft<=5;
    const atEnd=el.scrollLeft+el.clientWidth>=el.scrollWidth-5;

    if(dir>0&&atEnd)el.scrollTo({left:0,behavior:'smooth'});
    else if(dir<0&&atStart)el.scrollTo({left:el.scrollWidth,behavior:'smooth'});
    else el.scrollBy({left:dir*step,behavior:'smooth'});
  };

  useEffect(()=>{
    if(!autoSlide||pause)return;
    const timer=setInterval(()=>{
      if(!document.hidden)move(1);
    },DELAY);
    return ()=>clearInterval(timer);
  },[autoSlide,pause]);

  return (
    <div
      className="rail-wrap"
      onMouseEnter={()=>setPause(true)}
      onMouseLeave={()=>setPause(false)}
      onTouchStart={()=>setPause(true)}
      onTouchEnd={()=>setPause(false)}
      onTouchCancel={()=>setPause(false)}
    >
      <div ref={ref} className={'rail '+kind}>{children}</div>
      <button className="arrow left" aria-label="Geser ke kiri" onClick={()=>move(-1)}>‹</button>
      <button className="arrow right" aria-label="Geser ke kanan" onClick={()=>move(1)}>›</button>
    </div>
  );
}