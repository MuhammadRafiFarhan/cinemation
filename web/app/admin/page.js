'use client';
import {useEffect,useState} from 'react';
import {api,useApi,session} from '../../lib/api';
// [kolom, label, tipe, opsi]
const config={
  movies:['Movie',[['title','Judul'],['poster_url','URL poster','url'],['trailer_url','URL trailer YouTube','url'],['description','Deskripsi','area'],['duration','Durasi (menit)','number'],['genre','Genre'],['language','Bahasa'],['backdrop_url','URL gambar latar','url'],['score','Skor (0-10)','number'],['likes','Jumlah suka','number'],['badge','Label poster, mis. Presale'],['director','Sutradara'],['cast_list','Cast utama'],['rating','Rating usia'],['release_date','Tanggal rilis','date'],['status','Status','select',['now_playing','upcoming']]]],
  cinemas:['Bioskop',[['name','Nama'],['city','Kota'],['address','Alamat','area']]],
  studios:['Studio & bangku',[['cinema_id','Bioskop','ref','cinemas'],['name','Nama studio'],['seat_rows','Jumlah baris','number'],['seat_cols','Kursi per baris','number']]],
  schedules:['Jadwal',[['movie_id','Film','ref','movies'],['studio_id','Studio','ref','studios'],['show_time','Waktu tayang','datetime-local'],['price','Harga','number']]],
  promos:['Promo',[['title','Judul'],['category','Bagian di halaman depan (hero = banner atas)','select',['hero','today','partner','food','feature']],['body','Isi','area'],['image','Gambar promo','image']]]
};
const name=o=>o?(o.title||(o.cinema?o.cinema+' - ':'')+o.name):'';
function Crud({type}){
  const fields=config[type][1];
  const [rows,reload]=useApi('/'+type),[form,setForm]=useState({}),[refs,setRefs]=useState({}),[studio,setStudio]=useState(null);
  const [seats,reloadSeats]=useApi(studio&&`/studios/${studio}/seats`);
  useEffect(()=>{fields.filter(f=>f[2]==='ref').forEach(f=>api('/'+f[3]).then(d=>setRefs(r=>({...r,[f[0]]:d}))))},[]);
  const run=async(fn,done)=>{try{await fn();done()}catch(e){alert(e.message)}};
  const submit=e=>{e.preventDefault();run(()=>api('/'+type+(form.id?'/'+form.id:''),form.id?'PUT':'POST',form),()=>{setForm({});reload()})};
  // Gambar diperkecil di browser agar ringan disimpan di database
  const pickImage=(k,file)=>run(async()=>{
    const img=await createImageBitmap(file),s=Math.min(1,1200/img.width),c=document.createElement('canvas');
    c.width=img.width*s;c.height=img.height*s;
    const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,c.width,c.height);x.drawImage(img,0,0,c.width,c.height);
    setForm(f=>({...f,[k]:c.toDataURL('image/jpeg',0.8)}));
  },()=>{});
  return <><form className="panel" key={form.id||rows?.length} onSubmit={submit}>{fields.map(([k,l,t,o])=>{
      const p={value:form[k]??'',required:['title','name','duration','status','category','seat_rows','seat_cols','show_time','price'].includes(k)||t==='ref',onChange:e=>setForm({...form,[k]:e.target.value})};
      if(t==='image')return <div key={k}><label>{l}<input type="file" accept="image/*" onChange={e=>e.target.files[0]&&pickImage(k,e.target.files[0])}/></label>
        <label>Atau tempel URL gambar<input type="url" placeholder="https://..." value={form[k]?.startsWith('data:')?'':form[k]??''} onChange={e=>setForm({...form,[k]:e.target.value})}/></label>
        {form[k]&&<><img className="preview" src={form[k]} alt="Pratinjau"/><button type="button" className="alt" onClick={()=>setForm({...form,[k]:''})}>Hapus gambar</button></>}</div>;
      return <label key={k}>{l}{p.required&&'*'}{t==='area'?<textarea {...p}/>:t==='select'||t==='ref'?<select {...p}><option value="">Pilih</option>
        {t==='ref'?refs[k]?.map(x=><option key={x.id} value={x.id}>{name(x)}</option>):o.map(x=><option key={x}>{x}</option>)}</select>:<input type={t||'text'} step="any" {...p}/>}</label>})}
    <button className="submit">{form.id?'Simpan perubahan':'Tambah'}</button>{form.id&&<button type="button" className="alt" onClick={()=>setForm({})}>Batal</button>}</form>
    <div className="table"><table><tbody>{rows?.map(r=><tr key={r.id}>
      <td>{type==='schedules'?`${r.title}, ${r.cinema} ${r.studio}, ${r.show_time.slice(0,16)}`:name(r)}{r.image&&<img className="thumb" src={r.image} alt=""/>}</td>
      <td><div className="row">
        <button onClick={()=>setForm({...r,show_time:r.show_time?.slice(0,16).replace(' ','T')})}>Edit</button>
        {type==='studios'&&<button className="alt" onClick={()=>setStudio(r.id)}>Bangku</button>}
        <button className="alt" onClick={()=>confirm('Hapus data ini?')&&run(()=>api(`/${type}/${r.id}`,'DELETE'),reload)}>Hapus</button></div></td></tr>)}</tbody></table></div>
    {studio&&seats&&<><p>Klik kursi untuk mengaktifkan atau menonaktifkan.</p>
      <div className="seats" style={{gridTemplateColumns:`repeat(${Math.max(...seats.map(s=>s.col_no))},36px)`}}>{seats.map(s=>
        <button key={s.id} style={{gridRow:s.row_no,gridColumn:s.col_no}} className={'seat '+(s.active?'':'off')}
          onClick={()=>run(()=>api('/seats/'+s.id,'PATCH',{active:!s.active}),reloadSeats)}>{s.label}</button>)}</div></>}
  </>
}
export default function Admin(){
  const [tab,setTab]=useState('movies'),[ok,setOk]=useState(false);
  useEffect(()=>{session()?.role==='admin'?setOk(true):location.href='/login'},[]);
  if(!ok)return null;
  return <div className="admin"><h1>Admin</h1><p>Kelola film, bioskop, studio, jadwal, dan promo</p><div className="row">{Object.entries(config).map(([k,v])=><button key={k} className={k===tab?'':'alt'} onClick={()=>setTab(k)}>{v[0]}</button>)}</div><Crud key={tab} type={tab}/></div>
}
