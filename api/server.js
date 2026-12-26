const express=require('express'),cors=require('cors'),mysql=require('mysql2/promise'),bcrypt=require('bcryptjs'),jwt=require('jsonwebtoken'),crypto=require('crypto');
const {DB_HOST,DB_USER,DB_PASSWORD,DB_NAME,JWT_SECRET}=process.env;
const db=mysql.createPool({port:process.env.DB_PORT||3306,host:DB_HOST,user:DB_USER,password:DB_PASSWORD,database:DB_NAME,dateStrings:true});
const app=express(); app.use(cors(),express.json({limit:'3mb'}));
const q=async(s,p=[])=>(await db.query(s,p))[0];
const fail=(m,s=400)=>{throw Object.assign(new Error(m),{status:s})};
const h=f=>(req,res)=>f(req,res).catch(e=>{
  const m=e.code==='ER_DUP_ENTRY'?'Data sudah ada / kursi sudah dipesan':e.code?.startsWith('ER_ROW_IS_REFERENCED')?'Tidak bisa dihapus: sudah ada tiket':e.status?e.message:'Terjadi kesalahan server';
  if(!e.status)console.error(e); res.status(e.status||(e.code?409:500)).json({error:m});
});
const auth=role=>(req,res,next)=>{
  try{req.user=jwt.verify((req.headers.authorization||'').slice(7),JWT_SECRET)}catch{return res.status(401).json({error:'Silakan login'})}
  if(role&&req.user.role!==role)return res.status(403).json({error:'Khusus admin'});
  next();
};
const sign=u=>({token:jwt.sign({id:u.id,role:u.role},JWT_SECRET,{expiresIn:'1d'}),username:u.username,role:u.role});

app.post('/api/register',h(async(req,res)=>{
  const {username='',password=''}=req.body;
  if(username.length<3||password.length<6)fail('Username min. 3 dan password min. 6 karakter');
  await q('INSERT INTO users(username,password) VALUES(?,?)',[username,await bcrypt.hash(password,10)]);
  res.status(201).json({ok:true});
}));
app.post('/api/login',h(async(req,res)=>{
  const [u]=await q('SELECT * FROM users WHERE username=?',[req.body.username]);
  if(!u||!await bcrypt.compare(req.body.password||'',u.password))fail('Username atau password salah',401);
  res.json(sign(u));
}));

app.get('/api/schedules/:id/seats',h(async(req,res)=>{
  res.json(await q(`SELECT s.*, bs.seat_id IS NOT NULL booked FROM schedules j JOIN seats s ON s.studio_id=j.studio_id
    LEFT JOIN booking_seats bs ON bs.seat_id=s.id AND bs.schedule_id=j.id WHERE j.id=? ORDER BY row_no,col_no`,[req.params.id]));
}));
app.get('/api/studios/:id/seats',auth('admin'),h(async(req,res)=>res.json(await q('SELECT * FROM seats WHERE studio_id=? ORDER BY row_no,col_no',[req.params.id]))));
app.patch('/api/seats/:id',auth('admin'),h(async(req,res)=>{await q('UPDATE seats SET active=? WHERE id=?',[!!req.body.active,req.params.id]);res.json({ok:true})}));

app.post('/api/bookings',auth(),h(async(req,res)=>{
  const {schedule_id}=req.body, ids=[...new Set(req.body.seat_ids||[])];
  if(!ids.length||ids.length>8)fail('Pilih 1 sampai 8 kursi');
  const c=await db.getConnection();
  try{
    await c.beginTransaction();
    const [[j]]=await c.query('SELECT * FROM schedules WHERE id=? AND show_time>NOW() FOR UPDATE',[schedule_id]);
    if(!j)fail('Jadwal tidak tersedia');
    const [seats]=await c.query('SELECT id FROM seats WHERE id IN (?) AND studio_id=? AND active=1',[ids,j.studio_id]);
    if(seats.length!==ids.length)fail('Kursi tidak valid');
    const code='CN-'+crypto.randomBytes(4).toString('hex').toUpperCase();
    const [b]=await c.query('INSERT INTO bookings(code,user_id,schedule_id,total) VALUES(?,?,?,?)',[code,req.user.id,j.id,j.price*ids.length]);
    await c.query('INSERT INTO booking_seats VALUES ?',[ids.map(s=>[b.insertId,j.id,s])]);
    await c.commit(); res.status(201).json({code});
  }catch(e){await c.rollback();throw e}finally{c.release()}
}));
const ticket=`SELECT b.code,b.total,m.title,c.name cinema,st.name studio,j.show_time,GROUP_CONCAT(s.label ORDER BY s.row_no,s.col_no) seats
 FROM bookings b JOIN schedules j ON j.id=b.schedule_id JOIN movies m ON m.id=j.movie_id JOIN studios st ON st.id=j.studio_id
 JOIN cinemas c ON c.id=st.cinema_id JOIN booking_seats bs ON bs.booking_id=b.id JOIN seats s ON s.id=bs.seat_id WHERE b.user_id=?`;
app.get('/api/bookings',auth(),h(async(req,res)=>res.json(await q(ticket+' GROUP BY b.id ORDER BY b.id DESC',[req.user.id]))));
app.get('/api/bookings/:code',auth(),h(async(req,res)=>{
  const [t]=await q(ticket+' AND b.code=? GROUP BY b.id',[req.user.id,req.params.code]);
  if(!t)fail('Tiket tidak ditemukan',404); res.json(t);
}));

const fields={movies:['title','poster_url','trailer_url','description','duration','genre','director','cast_list','rating','release_date','status','language','backdrop_url','score','likes','badge'],
  cinemas:['name','city','address'],studios:['cinema_id','name','seat_rows','seat_cols'],schedules:['movie_id','studio_id','show_time','price'],promos:['title','body','image','category']};
const table=(req,res,next)=>fields[req.params.t]?next():res.status(404).json({error:'Tidak ditemukan'});
app.get('/api/:t',table,h(async(req,res)=>{
  const {t}=req.params;
  if(t==='studios')return res.json(await q('SELECT s.*,c.name cinema FROM studios s JOIN cinemas c ON c.id=s.cinema_id'));
  if(t==='schedules'){
    const id=req.query.movie_id;
    return res.json(await q(`SELECT j.*,m.title,s.name studio,c.id cinema_id,c.name cinema,c.city FROM schedules j JOIN movies m ON m.id=j.movie_id
      JOIN studios s ON s.id=j.studio_id JOIN cinemas c ON c.id=s.cinema_id ${id?'WHERE j.movie_id=? AND j.show_time>NOW()':''} ORDER BY j.show_time`,id?[id]:[]));
  }
  res.json(await q(`SELECT * FROM ${t} ORDER BY id DESC`));
}));
app.get('/api/:t/:id',table,h(async(req,res)=>{const [r]=await q(`SELECT * FROM ${req.params.t} WHERE id=?`,[req.params.id]);if(!r)fail('Tidak ditemukan',404);res.json(r)}));

async function save(req,res){
  const {t,id}=req.params, data={};
  for(const f of fields[t])data[f]=req.body[f]===''||req.body[f]===undefined?null:req.body[f];
  if(t==='studios'&&!(data.seat_rows>=1&&data.seat_rows<=15&&data.seat_cols>=1&&data.seat_cols<=20))fail('Baris 1-15, kolom 1-20');
  if(t==='schedules'){
    data.show_time=String(data.show_time).replace('T',' ');
    const [m]=await q('SELECT duration,status FROM movies WHERE id=?',[data.movie_id]);
    if(!m||m.status!=='now_playing')fail('Jadwal hanya untuk film now playing');
    const clash=await q(`SELECT j.id FROM schedules j JOIN movies m ON m.id=j.movie_id WHERE j.studio_id=? AND j.id<>?
      AND j.show_time<DATE_ADD(?,INTERVAL ? MINUTE) AND DATE_ADD(j.show_time,INTERVAL m.duration MINUTE)>?`,[data.studio_id,id||0,data.show_time,m.duration,data.show_time]);
    if(clash.length)fail('Jadwal bentrok di studio ini',409);
    if(id&&(await q('SELECT id FROM bookings WHERE schedule_id=?',[id])).length)fail('Jadwal sudah ada tiket, tidak bisa diubah',409);
  }
  let key=id;
  if(id)await q(`UPDATE ${t} SET ? WHERE id=?`,[data,id]);
  else key=(await q(`INSERT INTO ${t} SET ?`,[data])).insertId;
  if(t==='studios'){
    const seats=[];
    for(let r=1;r<=data.seat_rows;r++)for(let c=1;c<=data.seat_cols;c++)seats.push([key,r,c,String.fromCharCode(64+r)+c]);
    await q('INSERT IGNORE INTO seats(studio_id,row_no,col_no,label) VALUES ?',[seats]);
    await q('UPDATE seats SET active=0 WHERE studio_id=? AND (row_no>? OR col_no>?)',[key,data.seat_rows,data.seat_cols]);
  }
  res.json({id:key});
}
app.post('/api/:t',auth('admin'),table,h(save));
app.put('/api/:t/:id',auth('admin'),table,h(save));
app.delete('/api/:t/:id',auth('admin'),table,h(async(req,res)=>{await q(`DELETE FROM ${req.params.t} WHERE id=?`,[req.params.id]);res.json({ok:true})}));

(async()=>{
  await q("INSERT IGNORE INTO users(username,password,role) VALUES('admin',?,'admin')",[await bcrypt.hash('admin',10)]);
  app.listen(4000,()=>console.log('API di http://localhost:4000'));
})();
