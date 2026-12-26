import {t} from './i18n';
export default function Slide({p}){
  return <div className="slide">{p.image?<img src={p.image} alt={p.title} referrerPolicy="no-referrer"/>
    :<div className="caption"><h2>{p.title}</h2><p>{p.body}</p></div>}</div>
}
export const sections=[['today',t('Promo Hari Ini','Today\'s Promotion'),t('Penawaran dan sorotan spesial!','Exclusive offers and highlights!'),'half'],['partner','Partner Deal',t('Diskon dan promo dari partner!','Exclusive deals and discounts!'),'half'],
  ['food','Food & Drinks',t('Pelengkap serunya nonton!','To complete your movie experience!'),'full'],['feature','Cinemation Special Feature',t('Pengalaman eksklusif di Cinemation!','Exclusive experiences only at Cinemation!'),'full tall']];
