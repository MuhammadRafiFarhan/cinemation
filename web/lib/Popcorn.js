'use client';
// acak yang hasilnya selalu sama, agar render server dan browser cocok
const rnd=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x)};
// [jumlah, batas atas, ukuran, warna]
const layers=[[65,120,1,'#efede9'],[60,175,1.1,'#e8e6e1']];
export default function Popcorn(){
  return <div className="popcorn" aria-hidden="true">
    {layers.map(([n,top,size,color],l)=><svg key={l} viewBox="0 0 1200 260" preserveAspectRatio="xMidYMax slice">
      <defs><g id={'pc'+l} stroke="#f3f0ea" strokeWidth="1.5">
        <circle cx="-11" cy="2" r="12"/><circle cx="2" cy="-10" r="13"/><circle cx="13" cy="1" r="11"/><circle cx="3" cy="11" r="12"/><circle cx="-7" cy="10" r="9"/>
        <circle r="10" stroke="none"/></g></defs>
      {Array.from({length:n},(_,i)=>{
        const k=l*300+i,x=Math.round(i/n*1240-20+rnd(k)*30);
        const wave=Math.round(Math.sin(x/110+l*2)*22);
        const y=Math.round(top+wave+rnd(k+1)**1.5*(275-top));
        return <use key={i} href={'#pc'+l} fill={color} transform={`translate(${x} ${y}) rotate(${Math.round(rnd(k+2)*360)}) scale(${(size*(.75+rnd(k+3)*.45)).toFixed(2)})`}/>;
      })}
    </svg>)}
  </div>
}
