'use client';
import {t} from '../../../lib/i18n';
import {useParams} from 'next/navigation';
import {useApi} from '../../../lib/api';
import Ticket from '../../../lib/Ticket';
export default function Page(){
  const {code}=useParams(),[tk]=useApi('/bookings/'+code);
  return tk?<><Ticket t={tk}/><p><button className="noprint" onClick={()=>window.print()}>{t('Cetak tiket','Print ticket')}</button></p></>:<p>{t('Memuat…','Loading…')}</p>
}
