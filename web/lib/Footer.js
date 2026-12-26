import {FaFacebook,FaXTwitter,FaInstagram,FaThreads,FaYoutube,FaGooglePlay,FaApple} from 'react-icons/fa6';
import {t,lang} from './i18n';
// Ganti href="#" dengan alamat asli
const socials=[['Facebook',FaFacebook],['X',FaXTwitter],['Instagram',FaInstagram],['Threads',FaThreads],['YouTube',FaYoutube]];
export default function Footer(){
  const cols={[t('Perusahaan','Company')]:[t('Tentang Kami','About Us'),t('Hubungan Investor','Investor Relation'),t('Ketentuan Hukum','Legal Term')],
    [t('Bantuan','Support')]:[t('Hubungi Kami & FAQ','Contact Us & FAQ'),t('Masukan','Feedback'),t('Berita','News'),t('Kemitraan','Partnership')]};
  const setLang=v=>{localStorage.setItem('lang',v);location.reload()};
  return <footer>
    <div className="foot">
      <div><div className="logo">Cinemation</div><p>{t('Nonton jadi lebih seru di Indonesia','Making movie nights more fun in Indonesia')}</p>
        <div className="stores">
          <a className="store" href="#"><FaGooglePlay/><span><small>GET IT ON</small>Google Play</span></a>
          <a className="store" href="#"><FaApple/><span><small>Download on the</small>App Store</span></a></div></div>
      {Object.entries(cols).map(([h,items])=><div key={h}><h4>{h}</h4>{items.map(x=><a key={x} href="#">{x}</a>)}</div>)}
      <div><h4>{t('Ikuti kami:','Follow us:')}</h4><div className="social">{socials.map(([n,Icon])=><a key={n} href="#" aria-label={n} title={n}><Icon/></a>)}</div>
        <select aria-label={t('Bahasa','Language')} value={lang()} onChange={e=>setLang(e.target.value)}><option value="id">ID  Bahasa Indonesia</option><option value="en">US  English (United States)</option></select></div>
    </div>
    <div className="copy"><div>Copyright © 2026 Cinemation. All Rights Reserved.</div><span><a href="#">{t('Ketentuan','Legal Terms')}</a><a href="#">{t('Kebijakan Privasi','Privacy Policy')}</a></span></div>
    <button className="top" aria-label={t('Kembali ke atas','Back to top')} onClick={()=>scrollTo({top:0,behavior:'smooth'})}>︿</button>
  </footer>
}
