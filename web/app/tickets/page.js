'use client';
import {t} from '../../lib/i18n';
import {useApi} from '../../lib/api';
export default function Tickets(){
  const [list]=useApi('/bookings');
  return <><h1>{t('Tiket saya','My tickets')}</h1>{list?.length===0&&<p>{t('Belum ada tiket.','No tickets yet.')} <a href="/movies">{t('Pilih film','Choose a movie')}</a>.</p>}
    {list?.map(x=><p key={x.code}><a href={'/ticket/'+x.code}>{x.title}, {x.show_time.slice(0,16)}, {t('kursi','seats')} {x.seats}</a></p>)}</>
}
