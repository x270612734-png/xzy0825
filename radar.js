// 网络诊断雷达 · 公开分享版（无服务器数据，顶部为本机出口/延迟/检测结果）
function C(light,dark){return{light:light,dark:dark};}
const BG=C('#FFFFFF','#23232B'),CARD=C('#F2F2F7','#2E2E38'),SUB=C('#FFFFFF','#3A3A46'),FG=C('#1C1C1E','#F2F2F7'),DIM=C('#8E8E93','#9A9AA8'),BLUE=C('#007AFF','#5E9BFF'),GREEN=C('#1FA84F','#3DDC84'),RED=C('#FF3B30','#FF5A5A'),PURPLE=C('#AF52DE','#B18CFF'),ORANGE=C('#E67E00','#FFB340');
function F(s,w){return w?{size:s,weight:w}:{size:s};}
function T(t,f,c,e){const el={type:'text',text:String(t),font:f,maxLines:1,minScale:0.6};if(c)el.textColor=c;return Object.assign(el,e||{});}
function row(ch,e){return Object.assign({type:'stack',direction:'row',alignItems:'center',children:ch},e||{});}
function col(ch,e){return Object.assign({type:'stack',direction:'column',alignItems:'start',children:ch},e||{});}
function sp(){return{type:'spacer'};}
function icon(n,s,c){const el={type:'image',src:'sf-symbol:'+n,width:s,height:s};if(c)el.color=c;return el;}
function card(ch,e){return Object.assign({type:'stack',direction:'column',alignItems:'start',backgroundColor:CARD,borderRadius:14,padding:[7,10,7,10],gap:4,children:ch},e||{});}
const REGION={SG:'新加坡',HK:'香港',TW:'台湾',JP:'日本',KR:'韩国',US:'美国',CN:'中国',GB:'英国',DE:'德国',AU:'澳大利亚'};
const CITY={Singapore:'新加坡市','Hong Kong':'香港',Taipei:'台北',Tokyo:'东京',Osaka:'大阪',Seoul:'首尔','Los Angeles':'洛杉矶','San Jose':'圣何塞',Seattle:'西雅图',Frankfurt:'法兰克福',London:'伦敦',Sydney:'悉尼',Shanghai:'上海',Beijing:'北京',Shenzhen:'深圳',Guangzhou:'广州'};
function latColor(ms){return ms==null?DIM:ms<100?GREEN:ms<250?ORANGE:RED;}
function flag(cc){if(!cc||cc.length!==2)return'🌐';return String.fromCodePoint(...[...cc.toUpperCase()].map(c=>127397+c.charCodeAt(0)));}
function gauge(score){
  const pct=Math.max(0,Math.min(100,score))/100;let dots='';
  for(let i=0;i<=20;i++){const a=Math.PI-(i/20)*Math.PI;const x=(42+36*Math.cos(a)).toFixed(1);const y=(40-36*Math.sin(a)).toFixed(1);
    const gc=score>=80?'#22A85A':score>=50?'#E8930C':'#F04438';dots+="<circle cx='"+x+"' cy='"+y+"' r='2.2' fill='"+(i/20<=pct?gc:'#B8B8C0')+"'/>";}
  const svg="<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 84 52'>"+dots+
    "<text x='42' y='38' text-anchor='middle' font-size='19' font-weight='700' fill='"+(score>=80?'#22A85A':score>=50?'#E8930C':'#F04438')+"'>"+score+"</text>"+
    "<text x='42' y='50' text-anchor='middle' font-size='8' fill='#8E8E93'>IP 纯净度</text></svg>";
  return{type:'image',src:'data:image/svg+xml,'+svg,width:70,height:43};
}
async function check(ctx,item){
  const url=item[3],mode=item[4]||'reach';
  const t0=Date.now();
  try{const r=await ctx.http.get(url,{timeout:6000,redirect:'manual',headers:{'User-Agent':'Mozilla/5.0 (iPhone; CPU iPhone OS 18_0 like Mac OS X) AppleWebKit/605.1.15'}});
    const ms=Date.now()-t0;let ok=r.status>0&&r.status<400;
    // 地区判定：首页能打开不等于能用（香港出口 ChatGPT/Claude 首页 200 但地区不支持）
    if(mode==='openai')ok=(r.status===401||r.status===200); // 403=unsupported_country
    else if(mode==='anthropic')ok=(r.status===405||r.status===200); // 403=region_unavailable
    else if(mode==='challenge')ok=ok||r.status===403; // Grok/Perplexity 人机验证 403 说明站点可达
    else if(mode==='tiktok'){const body=await r.text();const m=body.match(/"region":"([A-Z]{2})"/);ok=ok&&!(m&&['CN','HK','IN'].indexOf(m[1])>=0);}
    return{ok:ok,ms:ms,status:r.status};
  }catch(e){return{ok:false,ms:Date.now()-t0,status:0};}
}
const MEDIA=[
 ['Netflix','N','#E50914','https://www.netflix.com/title/81280792'],
 ['Disney+','D+','#1B2CC1','https://www.disneyplus.com/'],
 ['Spotify','S','#1DB954','https://open.spotify.com/'],
 ['TikTok','♪','#000000','https://www.tiktok.com/','tiktok'],
 ['YouTube','▶','#FF0000','https://www.youtube.com/generate_204'],
 ['Prime','P','#00A8E1','https://www.primevideo.com/']];
const AI=[
 ['ChatGPT','◎','#10A37F','https://api.openai.com/v1/models','openai'],
 ['Claude','✳','#D97757','https://api.anthropic.com/v1/messages','anthropic'],
 ['Gemini','✦','#4285F4','https://gemini.google.com/'],
 ['DeepSeek','D','#4D6BFE','https://chat.deepseek.com/'],
 ['Grok','G','#000000','https://grok.com/','challenge'],
 ['Perplexity','P','#20808D','https://www.perplexity.ai/','challenge']];
function cell(item,res){
  const st=!res?'未测':(res.ok?'✓ 可用 '+res.ms+'ms':'✕ 不可用');
  const sc=!res?DIM:(res.ok?GREEN:RED);
  return row([
    {type:'stack',direction:'row',alignItems:'center',backgroundColor:item[2],borderRadius:7,width:20,height:20,padding:[4,0,4,0],children:[sp(),T(item[1],F(11,'bold'),'#FFFFFF'),sp()]},
    col([T(item[0],F(11,'semibold'),FG),T(st,F(9),sc)],{gap:0})
  ],{gap:5,flex:1,height:30,backgroundColor:SUB,borderRadius:10,padding:[5,7,5,7]});
}
function grid(title,ic,items,results){
  const ok=results.filter(r=>r&&r.ok).length;
  const rows=[row([icon(ic,11,BLUE),T(title,F(12,'bold'),FG),sp(),T(ok+'/'+items.length,F(11,'semibold'),BLUE)],{gap:4,height:14})];
  for(let i=0;i<items.length;i+=2)rows.push(row([cell(items[i],results[i]),cell(items[i+1],results[i+1])],{gap:5,height:30}));
  return card(rows,{flex:1,gap:5,height:132});
}
export default async function(ctx){
  const env=ctx.env||{};
  const group=env.GROUP_NAME||'国外';
  const mode=env.MODE_NAME||'智能选优';
  const now=new Date();const hhmm=now.toTimeString().slice(0,5);
  // 并行：IP信息 / 延迟 / 流媒体 / AI
  // 延迟先单独测：第一次只热身建连，取第二次，避免首次 TLS 握手和并行检测挤占把数字测虚高
  const lat=await (async()=>{const probe=async()=>{const t0=Date.now();await ctx.http.get('https://www.google.com/generate_204',{timeout:6000,redirect:'manual'});return Date.now()-t0;};try{await probe();return await probe();}catch(e){try{return await probe();}catch(e2){return null;}}})();
  // 纯净度主接口 VPS叮（32源融合，机房IP会扣分）；失败回退 IPQuery
  const ipP=(async()=>{
    try{const r=await ctx.http.get('https://vpsding.com/check?json=1',{timeout:8000});const d=await r.json();
      if(d&&d.ok&&d.purity&&d.purity.score!=null){const g=d.geo||{},f=d.flags||{};
        return{ip:d.ip,cc:g.cc,country:g.country,city:g.city,isp:(d.asn&&d.asn.org)||'—',score:d.purity.score,tier:d.purity.tier,src:'VPS叮',
          attr:f.tor?'Tor':f.vpn?'VPN':f.open_proxy?'代理':(d.kind==='hosting'||f.hosting)?'机房':d.kind==='residential'?'家宽':'未知'};}
    }catch(e){}
    try{const r=await ctx.http.get('https://api.ipquery.io/?format=json',{timeout:6000});const d=await r.json();const l=d.location||{},k=d.risk||{};
      return{ip:d.ip,cc:l.country_code,country:l.country,city:l.city,isp:(d.isp&&(d.isp.isp||d.isp.org))||'—',
        score:k.risk_score==null?null:Math.max(0,100-k.risk_score),tier:null,src:'IPQuery',
        attr:k.is_datacenter?'机房':k.is_mobile?'移动':k.is_vpn?'VPN':k.is_proxy?'代理':k.is_tor?'Tor':'未知'};
    }catch(e){return null;}
  })();
  const mediaP=Promise.all(MEDIA.map(m=>check(ctx,m)));
  const aiP=Promise.all(AI.map(m=>check(ctx,m)));
  const [ip,media,ai]=await Promise.all([ipP,mediaP,aiP]);
  const score=!ip||ip.score==null?'—':ip.score;
  const region=((ip&&(REGION[ip.cc]||ip.country))||'')+' '+((ip&&(CITY[ip.city]||ip.city||ip.country))||'未知');
  const ispName=(ip&&ip.isp)||'—';
  const attr=(ip&&ip.attr)||'未知';
  const riskTxt=score==='—'?'—':(ip.tier||(score>=80?'低风险':score>=50?'中风险':'高风险'));
  const riskColor=score==='—'?DIM:score>=80?GREEN:score>=50?ORANGE:RED;
  function stat(ic,icColor,label,value){
    return col([row([icon(ic,9,icColor),T(label,F(9),DIM)],{gap:2}),T(value,F(12,'bold'),FG)],{gap:1,flex:1});
  }
  const children=[
    row([icon('waveform.path.ecg',15,BLUE),T('网络诊断雷达',F(15,'bold'),FG),T(hhmm,F(10),PURPLE),sp(),
      T('Key · 检测 ›',F(10),BLUE),
      {type:'stack',direction:'row',backgroundColor:'#2E6BFF',borderRadius:12,padding:[3,8,3,8],children:[T(mode,F(11,'semibold'),'#FFFFFF')]}
    ],{gap:6}),
    card([row([
      stat('globe',GREEN,'出口 IP',(ip&&ip.ip)||'—'),
      stat('bolt.fill',ORANGE,'延迟',lat==null?'—':lat+' ms'),
      stat('shield.fill',BLUE,'纯净度',score==='—'?'—':score+' 分'),
      stat('play.rectangle.fill',PURPLE,'流媒体',media.filter(r=>r.ok).length+'/6 可用'),
      stat('sparkles',BLUE,'AI 服务',ai.filter(r=>r.ok).length+'/6 可用')
    ],{gap:4})],{padding:[7,10,7,10]}),
    row([
      card([row([
        col([T('出口 · '+((ip&&ip.src)||'IPQuery'),F(10,'semibold'),BLUE),T(region,F(11,'bold'),FG),T('DNS · A —  AAAA —',F(9),DIM)],{gap:1,flex:1}),
        gauge(score==='—'?0:score)
      ],{gap:6})],{flex:1}),
      card([
        row([icon('point.3.connected.trianglepath.dotted',11,PURPLE),T(group,F(12,'bold'),FG),sp(),T(flag(ip&&ip.cc)+' '+((ip&&ip.country)||''),F(11),PURPLE)],{gap:5}),
        row([icon('bolt.fill',13,latColor(lat)),T(lat==null?'— ms':lat+' ms',F(17,'bold'),latColor(lat)),sp(),icon('arrow.clockwise',11,PURPLE)],{gap:5}),
        T('上次测速 · '+hhmm,F(10),DIM)
      ],{flex:1,gap:3})
    ],{gap:6,alignItems:'start'}),
    row([grid('流媒体','play.rectangle.fill',MEDIA,media),grid('AI 服务','sparkles',AI,ai)],{gap:6,alignItems:'start',height:132}),
    card([row([
      col([T('ISP / 机构',F(9),DIM),T(ispName,F(10,'semibold'),BLUE)],{gap:1,flex:2}),
      col([T('IP 属性',F(9),DIM),T(attr,F(11,'bold'),FG)],{gap:1,flex:1}),
      col([T('纯净评分',F(9),DIM),T(score==='—'?'—':score+' 分',F(11,'bold'),FG)],{gap:1,flex:1}),
      col([T('估算风险',F(9),DIM),T(riskTxt,F(11,'bold'),riskColor)],{gap:1,flex:1}),
      col([T('IP 检测 ›',F(9),DIM),T(hhmm,F(11,'bold'),PURPLE)],{gap:1,flex:1})
    ],{gap:4})],{padding:[7,10,7,10]})
  ];
  if(ctx.widgetFamily==='systemSmall'||ctx.widgetFamily==='systemMedium'||(ctx.widgetFamily&&ctx.widgetFamily.indexOf('accessory')===0)){
    return{type:'widget',backgroundColor:BG,padding:12,gap:6,refreshAfter:new Date(Date.now()+600000).toISOString(),children:[
      row([icon('waveform.path.ecg',14,BLUE),T('网络诊断雷达',F(14,'bold'),FG),sp(),T(hhmm,F(10),PURPLE)],{gap:5}),
      T(region+'  '+(lat==null?'—':lat+' ms'),F(15,'bold'),FG),
      T('纯净度 '+score+' · '+riskTxt,F(12),GREEN),
      T('流媒体 '+media.filter(r=>r.ok).length+'/6 · AI '+ai.filter(r=>r.ok).length+'/6',F(12),DIM)
    ]};
  }
  return{type:'widget',backgroundColor:BG,padding:10,gap:6,refreshAfter:new Date(Date.now()+600000).toISOString(),children:children};
}
