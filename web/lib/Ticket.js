import {t} from './i18n';
import {rp} from './api';
export default function Ticket({t:tk}){return <div className="ticket"><h2>Cinemation</h2><h3>{tk.title}</h3>
  <p>{tk.cinema}, {tk.studio}<br/>{tk.show_time.slice(0,16)}<br/>{t('Kursi','Seats')}: <b>{tk.seats}</b><br/>Total: {rp(tk.total)}</p><b>{tk.code}</b></div>}
