// Every page runs in a sandboxed frame (CSP: no network, no forms, no base).
// The frame's own <head> receives the CSP meta, a shared design base and the bridge,
// so the page renders in standards mode and page CSS still loads after the base.
const CSP = "default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data:; connect-src 'none'; form-action 'none'; base-uri 'none'";
const BASE = `
:root{
  --paper:#f6f6f3;--surface:#ffffff;--ink:#12161a;--muted:#5f6771;--line:#e6e8e4;
  --accent:#1f5a4c;--accent-ink:#17453a;--accent-soft:#eaf3ef;--ok:#14603a;--ok-soft:#e7f4ec;
  --warn:#8a5a00;--warn-soft:#fbf1dc;--danger:#a1231b;--danger-soft:#fbebe9;
  --radius:18px;--radius-sm:12px;
  --shadow-sm:0 1px 2px rgba(16,20,24,.05),0 1px 1px rgba(16,20,24,.03);
}
html{-webkit-text-size-adjust:100%;text-size-adjust:100%}
body{margin:0;padding:0;background:linear-gradient(180deg,#fcfcfa 0,#f6f6f3 260px,#f4f5f2 100%);color:var(--ink);
  font-family:-apple-system,BlinkMacSystemFont,"SF Hebrew","Segoe UI",Rubik,"Noto Sans Hebrew",Arial,sans-serif;
  font-size:17px;line-height:1.55;-webkit-font-smoothing:antialiased;overflow-wrap:break-word}
h1,h2,h3{line-height:1.15;letter-spacing:-.02em;margin:0 0 .35em;font-weight:700}
h1{font-size:clamp(26px,6.6vw,30px);letter-spacing:-.028em;text-wrap:balance}
h2{font-size:20px;letter-spacing:-.01em}
h3{font-size:17px}
p{margin:0 0 .85em}
small{font-size:14px;color:var(--muted)}
a{color:var(--accent);text-underline-offset:3px}
img{max-width:100%;height:auto}
button,input,select,textarea{font:inherit;color:inherit}
button{cursor:pointer}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
hr{border:0;border-top:1px solid var(--line);margin:22px 0}
table{width:100%;border-collapse:collapse}
th,td{text-align:start;padding:10px 8px;border-bottom:1px solid var(--line)}
::selection{background:var(--accent-soft);color:var(--ink)}

/* Expanders: a summary is a control, not a line of text.
   One pattern for every page: tinted row, hairline, round chevron button that fills when open. */
details{margin:16px 0}
details>summary{list-style:none;display:flex;align-items:center;gap:10px;min-height:52px;
  padding:11px 12px 11px 14px;margin:0;background:#f3f5f2;border:1px solid #e7eae5;border-radius:14px;
  font-size:15px;font-weight:600;line-height:1.35;color:var(--ink);cursor:pointer;user-select:none;
  -webkit-tap-highlight-color:transparent;transition:background .16s ease,border-color .16s ease}
details>summary::-webkit-details-marker{display:none}
details>summary::marker{content:""}
details>summary::after{content:"";flex:none;width:28px;height:28px;margin-inline-start:auto;border-radius:50%;
  background-color:var(--surface);border:1px solid var(--line);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%2314181c' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E");
  background-repeat:no-repeat;background-position:center;background-size:15px 15px;
  transition:transform .2s ease,background-color .2s ease,border-color .2s ease}
details>summary:hover{background:#eceee9;border-color:#dfe3dd}
details>summary:active{background:#e4e7e1}
details[open]>summary{background:var(--accent-soft);border-color:#d3e4dd}
details[open]>summary::after{transform:rotate(180deg);background-color:var(--accent);border-color:var(--accent);
  background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 24 24' fill='none' stroke='%23ffffff' stroke-width='2.2' stroke-linecap='round' stroke-linejoin='round'%3E%3Cpath d='M6 9.5l6 6 6-6'/%3E%3C/svg%3E")}
details>summary>svg:first-child,details>summary>img:first-child{flex:none;width:19px;height:19px;opacity:.85;color:var(--accent)}
details>:not(summary){margin-block-start:12px}
`;
const BRIDGE = `<script>(function(){let state={},listeners=[],statuses=[],status='connecting',seq=0,waiting=new Map(),identity={email:null};function request(msg){return new Promise((resolve,reject)=>{const id=++seq;const timer=setTimeout(()=>{waiting.delete(id);reject(Error('Cloud write not confirmed'))},15000);waiting.set(id,{resolve,reject,timer});parent.postMessage(Object.assign({id},msg),'*')})}
function parseComments(){const out=[];for(const k of Object.keys(state)){const v=state[k];if(k.slice(0,3)!=='cm_'||typeof v!=='string')continue;try{const x=JSON.parse(v);if(x&&typeof x.t==='string'&&typeof x.x==='string'&&typeof x.c==='number'&&!x.d)out.push({id:k.slice(3),thread:x.t,text:x.x,author:typeof x.a==='string'?x.a:null,created:x.c,edited:typeof x.e==='number'?x.e:null})}catch(e){}}return out.sort((a,b)=>a.created-b.created||(a.id<b.id?-1:1))}
function safeUrl(v){try{if(typeof v!=='string'||v.length>2048)return null;const u=new URL(v);if(u.protocol!=='http:'&&u.protocol!=='https:')return null;if(u.username||u.password)return null;return u.href}catch(e){return null}}
function escH(s){return String(s).split('&').join('&amp;').split('<').join('&lt;').split('>').join('&gt;').split('"').join('&quot;').split("'").join('&#39;')}
function linkify(text){text=String(text);let out='',i=0;const stop=c=>{const n=c.charCodeAt(0);return n<=32||n===60||n===62||n===34||n===39||n===96||(n>=1424&&n<=1535)};while(i<text.length){const a=text.indexOf('http://',i),b=text.indexOf('https://',i);let k=a<0?b:b<0?a:Math.min(a,b);if(k<0){out+=escH(text.slice(i));break}out+=escH(text.slice(i,k));let e=k;while(e<text.length&&!stop(text[e]))e++;let raw=text.slice(k,e);while(raw.length&&'.,;:!?)]}'.indexOf(raw[raw.length-1])>=0){raw=raw.slice(0,-1)}const u=safeUrl(raw);if(u){out+='<a href="'+escH(u)+'" dir="ltr" rel="noopener noreferrer">'+escH(raw)+'</a>';i=k+raw.length}else{out+=escH(text.slice(k,k+1));i=k+1}}return out}
function openLink(v){const u=safeUrl(v);if(!u)return false;parent.postMessage({type:'shared:open',url:u},'*');return true}
document.addEventListener('click',e=>{const a=e.target&&e.target.closest?e.target.closest('a[href]'):null;if(!a)return;e.preventDefault();openLink(a.getAttribute('href'))},true);
window.shared={linkify,openLink,get:()=>structuredClone(state),subscribe(fn){listeners.push(fn);fn(structuredClone(state));return()=>listeners=listeners.filter(f=>f!==fn)},onStatus(fn){statuses.push(fn);fn(status);return()=>statuses=statuses.filter(f=>f!==fn)},set(key,value){return request({type:'shared:set',key,value})},identity:()=>({email:identity.email}),comments:{list(thread){const l=parseComments();return thread==null?l:l.filter(c=>c.thread===thread)},add:(thread,text)=>request({type:'shared:comment',op:'add',thread,text}),edit:(id,text)=>request({type:'shared:comment',op:'edit',cid:id,text}),remove:id=>request({type:'shared:comment',op:'remove',cid:id})}};addEventListener('message',e=>{if(e.source!==parent)return;const m=e.data;if(m?.type==='shared:identity'){identity={email:typeof m.email==='string'?m.email:null};listeners.forEach(fn=>fn(structuredClone(state)))}if(m?.type==='shared:state'){state=m.state||{};listeners.forEach(fn=>fn(structuredClone(state)))}if(m?.type==='shared:status'){status=m.status;statuses.forEach(fn=>fn(status))}if(m?.type==='shared:remeasure'){lastH=0;reportHeight()}
if(m?.type==='shared:ack'){const p=waiting.get(m.id);if(p){clearTimeout(p.timer);waiting.delete(m.id);m.error?p.reject(Error(m.error)):p.resolve()}}});parent.postMessage({type:'shared:ready'},'*')
var lastH=0;function reportHeight(){try{ensureBody();var d=document.documentElement,b=document.body;if(!b)return;var h=Math.ceil(b.getBoundingClientRect().height);if(!h)h=Math.ceil(d.scrollHeight);if(h===lastH)return;lastH=h;parent.postMessage({type:'shared:height',height:h},'*')}catch(e){}}
var hq=null;function queueHeight(){if(hq)return;hq=setTimeout(function(){hq=null;reportHeight()},70)}
var ro=null,bodyObserved=false;function ensureBody(){try{if(ro&&!bodyObserved&&document.body){ro.observe(document.body);bodyObserved=true}}catch(e){}}
if(window.ResizeObserver){try{ro=new ResizeObserver(queueHeight);ro.observe(document.documentElement);ensureBody()}catch(e){}}
document.addEventListener('DOMContentLoaded',function(){ensureBody();queueHeight()});
if(window.MutationObserver){try{new MutationObserver(queueHeight).observe(document.documentElement,{subtree:true,childList:true,characterData:true,attributes:true})}catch(e){}}
addEventListener('load',queueHeight);addEventListener('resize',queueHeight);addEventListener('pageshow',queueHeight);
document.addEventListener('load',queueHeight,true);
if(document.fonts&&document.fonts.ready)document.fonts.ready.then(queueHeight).catch(function(){});
queueHeight();setTimeout(queueHeight,250);setTimeout(queueHeight,900);setTimeout(queueHeight,2000);
})();<\/script>`;
export function isolated(html){
  const head = `<meta http-equiv="Content-Security-Policy" content="${CSP}"><style id="shared-base">${BASE}</style>${BRIDGE}`;
  const doc = String(html ?? '');
  if (/<head[^>]*>/i.test(doc)) return doc.replace(/<head[^>]*>/i, tag => tag + head);
  if (/<html[^>]*>/i.test(doc)) return doc.replace(/<html[^>]*>/i, tag => tag + '<head>' + head + '</head>');
  return '<!doctype html><html lang="he" dir="rtl"><head><meta charset="utf-8">' + head + '</head><body>' + doc + '</body></html>';
}
