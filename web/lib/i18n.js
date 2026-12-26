export const lang=()=>typeof window==='undefined'?'id':localStorage.getItem('lang')||'id';
export const t=(id,en)=>lang()==='en'?en:id;
