const short=/^\/bs[1-9]\d{0,8}$/;
export function route(u){
 const path=u.pathname;
 if(/^\/bs[1-9]\d{0,8}\/$/.test(path))return {redirect:path.slice(0,-1)+u.search};
 if(short.test(path))return {asset:'/stelle.html'};
 const rule=/^\/(?:br|r)([1-9]\d{0,8})(\/?)$/.exec(path);
 if(rule)return path==='/r'+rule[1]?{asset:'/regel.html'}:{redirect:'/r'+rule[1]+u.search};
 if(path==='/stelle'||path==='/stelle.html'){
  const id=u.searchParams.get('id');
  if(id&&short.test('/'+id)){
   const q=new URLSearchParams(u.search);q.delete('id');
   return {redirect:'/'+id+(q.size?'?'+q:'')};
  }
  return {asset:'/stelle.html'};
 }
 if(path==='/')return {asset:'/index.html'};
 if(path==='/vorschlagen')return {asset:'/vorschlagen.html'};
 if(path==='/datenfelder')return {asset:'/datenfelder.html'};
 return {asset:path};
}
export function makeWorker(assets){
 return {fetch(request){
  if(!['GET','HEAD'].includes(request.method))return new Response('Methode nicht erlaubt',{status:405,headers:{Allow:'GET, HEAD'}});
  const u=new URL(request.url), r=route(u);
  if(r.redirect)return Response.redirect(new URL(r.redirect,u),302);
  if(!Object.hasOwn(assets,r.asset))return new Response('Seite nicht gefunden',{status:404});
  const [type,data]=assets[r.asset], headers={'Content-Type':type,'X-Content-Type-Options':'nosniff'};
  if(type.startsWith('text/html'))headers['Cache-Control']='no-cache';
  return new Response(request.method==='HEAD'?null:Uint8Array.from(atob(data),c=>c.charCodeAt(0)),{headers});
 }};
}
