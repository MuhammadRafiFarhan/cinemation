'use client';
import {t} from '../../../lib/i18n';
import {useEffect,useState} from 'react';
import {useParams} from 'next/navigation';
import {api,useApi,session,rp} from '../../../lib/api';
export default function Booking(){
  const {id}=useParams(),[list]=useApi('/schedules?movie_id='+id);
  const [cinema,setCinema]=useState(''),[sid,setSid]=useState(''),[pick,setPick]=useState([]);
  const [seats,reload]=useApi(sid&&`/schedules/${sid}/seats`);
  // jadwal yang dipilih dari halaman detail
  useEffect(()=>{
    const x=list?.find(j=>j.id==new URLSearchParams(location.search).get('jadwal'));
    if(x){setCinema(String(x.cinema_id));setSid(String(x.id))}
  },[list]);
  const cinemas=[...new Map(list?.map(j=>[j.cinema_id,j.cinema]))];
  const j=list?.find(x=>x.id==sid);
  const toggle=s=>setPick(p=>p.includes(s)?p.filter(x=>x!==s):p.length<8?[...p,s]:p);
  async function buy(){
    if(!session())return location.href='/login';
    try{const r=await api('/bookings','POST',{schedule_id:+sid,seat_ids:pick});location.href='/ticket/'+r.code}
    catch(e){alert(e.message);setPick([]);reload()}
  }
  return <><h1>{t('Pesan tiket','Book tickets')}</h1>{list?.length===0&&<p>{t('Belum ada jadwal untuk film ini.','No showtimes for this movie yet.')}</p>}
    <form><select aria-label="Bioskop" value={cinema} onChange={e=>{setCinema(e.target.value);setSid('');setPick([])}}>
      <option value="">{t('Pilih bioskop','Choose a cinema')}</option>{cinemas.map(([v,n])=><option key={v} value={v}>{n}</option>)}</select>
    <select aria-label="Jadwal" value={sid} onChange={e=>{setSid(e.target.value);setPick([])}}>
      <option value="">{t('Pilih jadwal','Choose a showtime')}</option>{list?.filter(x=>x.cinema_id==cinema).map(x=><option key={x.id} value={x.id}>{x.show_time.slice(0,16)}, {x.studio}, {rp(x.price)}</option>)}</select></form>
    {j&&seats&&<><div className="screen">{t('Layar','Screen')}</div>
      <div className="seats" style={{gridTemplateColumns:`repeat(${Math.max(...seats.map(s=>s.col_no))},36px)`}}>
        {seats.map(s=><button key={s.id} style={{gridRow:s.row_no,gridColumn:s.col_no}} disabled={!s.active||!!s.booked} aria-pressed={pick.includes(s.id)}
          className={'seat '+(s.booked?'full':!s.active?'off':pick.includes(s.id)?'sel':'')} onClick={()=>toggle(s.id)}>{s.label}</button>)}</div>
      <p>{t('Hijau: tersedia. Kuning: pilihanmu. Merah: terisi. Abu-abu: tidak dipakai.','Green: available. Yellow: your pick. Red: taken. Gray: not in use.')}</p>
      <button disabled={!pick.length} onClick={buy}>{t('Bayar','Pay')} {rp(pick.length*j.price)}</button></>}
  </>
}
