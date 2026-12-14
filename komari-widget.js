const C={bgTop:{light:'#FFFFFF',dark:'#161B22'},bgBottom:{light:'#EEF1F5',dark:'#0D1117'},fg:{light:'#1F2328',dark:'#E6EDF3'},dim:{light:'#59636E',dark:'#8B949E'},green:{light:'#1A7F37',dark:'#3FB950'},red:{light:'#CF222E',dark:'#F85149'},blue:{light:'#0969DA',dark:'#58A6FF'},track:{light:'#0000001A',dark:'#FFFFFF24'}};
function F(s,w){return w?{size:s,weight:w}:{size:s};}
function T(t,f,c,e){const el={type:'text',text:String(t),font:f,maxLines:1};if(c)el.textColor=c;return Object.assign(el,e||{});}
function row(ch,e){return Object.assign({type:'stack',direction:'row',alignItems:'center',children:ch},e||{});}
function spacer(){return{type:'spacer'};}
function icon(n,s,c){const el={type:'image',src:'sf-symbol:'+n,width:s,height:s};if(c)el.color=c;return el;}
function bar(pct,color){const p=Math.min(1,Math.max(0,pct/100));const fill=Math.round(p*1000);const ch=[];if(fill>0)ch.push({type:'stack',flex:fill>=1000?1:fill,height:5,backgroundColor:color,borderRadius:2.5,children:[]});if(fill<1000)ch.push({type:'stack',flex:fill<=0?1:1000-fill,height:5,children:[]});return{type:'stack',direction:'row',height:5,backgroundColor:C.track,borderRadius:2.5,flex:1,children:ch};}
function gb(b){return (b/1073741824).toFixed(1)+'G';}
function kb(b){return b>1048576?(b/1048576).toFixed(1)+'M/s':Math.round(b/1024)+'K/s';}
export default async function(ctx){
  const base=((ctx.env&&ctx.env.KOMARI_URL)||'http://monitor.zhiyuan0825.xyz:25774').replace(/\/$/,'');
  const root=(ch)=>({type:'widget',backgroundGradient:{type:'linear',colors:[C.bgTop,C.bgBottom],startPoint:{x:0,y:0},endPoint:{x:0,y:1}},padding:[12,14,12,14],gap:5,refreshAfter:new Date(Date.now()+60000).toISOString(),url:base,children:ch});
  try{
    const nr=await ctx.http.get(base+'/api/nodes');
    const nodes=(await nr.json()).data||[];
    const rows=[row([icon('server.rack',12,C.blue),T('路小雨探针',F(13,'bold'),C.fg),spacer(),T(new Date().toTimeString().slice(0,5),F(9,'medium'),C.dim)],{gap:4})];
    for(const n of nodes.slice(0,4)){
      let d=null;
      try{const rr=await ctx.http.get(base+'/api/recent/'+n.uuid);const arr=(await rr.json()).data||[];d=arr[0];}catch(e){}
      if(!d)continue;
      const online=d&&(Date.now()-new Date(d.updated_at).getTime()<300000);
      rows.push(row([icon('circle.fill',7,online?C.green:C.red),T(n.name,F(12,'semibold'),C.fg),spacer(),T(online?'在线':'离线',F(10,'medium'),online?C.green:C.red)],{gap:4}));
      if(d){
        const mem=d.ram.total?d.ram.used/d.ram.total*100:0;
        rows.push(row([T('CPU '+d.cpu.usage.toFixed(1)+'%',F(10),C.dim),spacer(),T('内存 '+mem.toFixed(0)+'%',F(10),C.dim),spacer(),T('↑'+kb(d.network.up)+' ↓'+kb(d.network.down),F(10),C.dim)],{gap:4}));
        const used=n.traffic_limit_type==='max'?Math.max(d.network.totalUp,d.network.totalDown):d.network.totalUp+d.network.totalDown;
        const lim=n.traffic_limit||0;
        rows.push(row([T('流量 '+gb(used)+(lim?'/'+gb(lim):''),F(10),C.dim),bar(lim?used/lim*100:0,C.blue)],{gap:6}));
      }
    }
    if(!nodes.length)rows.push(T('暂无节点',F(12),C.dim));
    try{
      const tr=await ctx.http.get(base+'/api/task/ping');const tasks=(await tr.json()).data||[];
      const hk=nodes[0];
      if(hk&&tasks.length){
        const pr=await ctx.http.get(base+'/api/records/ping?uuid='+hk.uuid);const recs=(await pr.json()).data.records||[];
        const latest={};for(const r of recs)if(!(r.task_id in latest))latest[r.task_id]=r.value;
        const parts=tasks.map(t=>t.name+' '+(latest[t.id]>=0?latest[t.id]+'ms':'超时'));
        rows.push(T(parts.join('  '),F(9),C.dim,{minScale:0.7}));
      }
    }catch(e){}
    return root(rows);
  }catch(e){
    return root([T('探针获取失败',F(13,'bold'),C.red),T(String(e&&e.message||e),F(10),C.dim,{maxLines:3})]);
  }
}
