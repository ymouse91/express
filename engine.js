const delta={u:-10,d:10,l:-1,r:1}, exits=[-8,40,43,29,15]
function initial(i){
 return levels[i][0].map(([c,x,y,d,q])=>({c,p:+x+10*y,d,q}))
}
const bed=t=>t.p-delta[t.d]
function advance(state,[c,k,d]){
 const a=state.map(t=>({...t})), v=delta[d]
 if(k==='t'){
  const t=a.find(t=>t.q===c)
  const dest=t&&a.find(b=>bed(b)===bed(t)+v&&b.q==='-')
  if(!dest)return
  dest.q=c;t.q='-'
 }else{
  const t=a.find(t=>t.c===c)
  if(!t||Math.abs(delta[t.d])!==Math.abs(v))return
  const p=(delta[t.d]===v?t.p:bed(t))+v
  if(k==='x'){
   if(d!==t.d||!exits.includes(p)||t.q!==c)return
   a.splice(a.indexOf(t),1)
  }else{
   if(p<0||p>34||p%10>4||a.some(b=>b.p===p||bed(b)===p))return
   t.p+=v
  }
 }
 return a
}
const solved=a=>a.every(t=>t.q==='-')
function options(a){
 const out=[]
 for(const t of a){
  for(const d of Object.keys(delta)){
   const moves=[]
   if(Math.abs(delta[d])===Math.abs(delta[t.d]))moves.push(t.c+'m'+d)
   if(d===t.d&&t.q===t.c)moves.push(t.c+'x'+d)
   if(t.q!=='-'&&a.some(b=>b.q==='-'&&bed(b)===bed(t)+delta[d]))moves.push(t.q+'t'+d)
   for(const m of moves){
    if(m[0]==='-')continue
    const b=advance(a,m)
    if(b)out.push([m,b])
   }
  }
 }
 return out
}
function key(a){return a.map(t=>t.c+String.fromCharCode(65+t.p)+t.q).join('')}
function solve(start){
 const seen=new Set([key(start)]),queue=[{a:start,path:[]}]
 for(let i=0;i<queue.length;i++){
  const {a,path}=queue[i];queue[i]=null
  for(const [m,b] of options(a)){
   const id=key(b)
   if(seen.has(id))continue
   if(solved(b))return [...path,m]
   seen.add(id);queue.push({a:b,path:[...path,m]})
  }
 }
}
