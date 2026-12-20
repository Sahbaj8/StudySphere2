export async function api(path,options={}){
 const res=await fetch('/api'+path,{credentials:'same-origin',...options,headers:{'Content-Type':'application/json',...options.headers}});
 const data=await res.json().catch(()=>({message:'Unable to contact server.'}));
 if(!res.ok){const error=new Error(data.message||'Request failed');error.status=res.status;throw error;}
 return data;
}
