(function(){var re=new Map([[`&`,`&amp;`],[`<`,`&lt;`],[`>`,`&gt;`],[`"`,`&quot;`],[`'`,`&#39;`]]),O=e=>e.replace(/[&<>"']/g,e=>re.get(e)??e),er=e=>e instanceof Error?e.message:String(e),r=(e,t)=>{let n=new Uint8Array(t),r=0;for(let t of e)n.set(t,r),r+=t.byteLength;return n},i=async(e,t,n={})=>{if(e.body===null)return{bytes:new Uint8Array,truncated:!1};let i=n.timeoutMs===void 0?1/0:Date.now()+n.timeoutMs,a=e.body.getReader(),o=[],s=0,c=async e=>(await a.cancel().catch(()=>void 0),{bytes:e,truncated:!0});for(;;){if(Date.now()>i)return await c(r(o,s));let{done:e,value:n}=await a.read();if(e)return{bytes:r(o,s),truncated:!1};if(s+n.byteLength>t)return o.push(n.subarray(0,t-s)),await c(r(o,t));o.push(n),s+=n.byteLength}},a=async(e,t,n={})=>{let{bytes:r,truncated:a}=await i(e,t,n);return{text:new TextDecoder().decode(r),truncated:a}},o=3e4,s=300,c=class extends Error{kind;url;status;body;constructor(e,t,n,r,i,a){super(e,a),this.kind=t,this.url=n,this.status=r,this.body=i,this.name=`FetchJsonError`}},l=(e,t)=>{let n=new Headers(e.headers),r={headers:n,signal:t};return e.method!==void 0&&(r.method=e.method),e.json===void 0?e.body!==void 0&&(r.body=e.body):(n.has(`content-type`)||n.set(`content-type`,`application/json`),r.body=JSON.stringify(e.json)),n.has(`accept`)||n.set(`accept`,`application/json`),r},u=(e,t=s)=>{let n=e.replaceAll(/\s+/g,` `).trim();return n.length<=t?n:`${n.slice(0,t)}…`},d=(e,t,n,r,i,a)=>r.aborted?new c(`${t} timed out after ${a}ms`,`timeout`,n,void 0,void 0,{cause:e}):i?.aborted===!0?new c(`${t} was aborted`,`aborted`,n,void 0,void 0,{cause:e}):new c(`${t} could not be reached: ${er(e)}`,`transport`,n,void 0,void 0,{cause:e}),f=async(e,t={})=>{let n=String(e),r=t.label??`${t.method??`GET`} ${n}`,i=t.timeoutMs??o,f=AbortSignal.timeout(i),p=t.signal===void 0?f:AbortSignal.any([t.signal,f]),m=t.fetch??fetch,h,g;try{h=await m(n,l(t,p)),g=h.ok||(t.accept??[]).includes(h.status)?await h.text():(await a(h,s*4)).text}catch(e){throw d(e instanceof Error?e:Error(String(e)),r,n,f,t.signal,i)}if(!h.ok&&!(t.accept??[]).includes(h.status)){let e=u(g);throw new c(`${r} failed (HTTP ${h.status})${e===``?``:`: ${e}`}`,`status`,n,h.status,e)}if(g.trim()===``)return{status:h.status,headers:h.headers,json:void 0};try{return{status:h.status,headers:h.headers,json:JSON.parse(g)}}catch(e){if(!h.ok)return{status:h.status,headers:h.headers,json:void 0};throw new c(`${r} answered something that is not JSON (HTTP ${h.status}): ${u(g)}`,`parse`,n,h.status,u(g),{cause:e})}},p=async(e,t={})=>(await f(e,t)).json,m=class extends Error{status;constructor(e,t){super(e),this.status=t,this.name=`EmbedError`}},h=async e=>{let t=await e.json().catch(()=>void 0);return new m(typeof t?.error==`string`?t.error:`request failed (${e.status})`,e.status)},g=({base:e,automationId:t},n,r)=>`${e}/${n}/${encodeURIComponent(t)}/${r}`,_=async e=>{try{return await p(e,{label:`The server`})}catch(e){throw e instanceof c&&e.kind===`status`&&e.status!==void 0?await h(new Response(e.body??``,{status:e.status})):e}},ee=512,te=(e,t)=>{let n=0;for(let r of e){if(r!==0)return n+Math.clz32(r)-24;if((n+=8)>=t)return n}return n},ne=async(e,t,n)=>{if(crypto.subtle===void 0)throw Error(t);let r=new TextEncoder;for(let t=0;;t+=1){if(te(new Uint8Array(await crypto.subtle.digest(`SHA-256`,r.encode(`${e.salt}:${t}`))),e.difficulty)>=e.difficulty)return`${e.salt}:${t}`;t%ee===511&&(n?.(t+1),await new Promise(e=>setTimeout(e,0)))}},v=e=>{try{return window.localStorage.getItem(e)??void 0}catch{}},y=(e,t)=>{try{window.localStorage.setItem(e,t)}catch{}},b=e=>{let t=v(e);if(t!==void 0&&t!==``)return t;let n=crypto.randomUUID();return y(e,n),n},e=e=>document.currentScript??document.querySelector(`script[src*="${e}"]`),ie=e=>{let t=e.dataset.automation;if(t!==void 0&&t!==``)return{automationId:t,base:(e.dataset.base??new URL(e.src,window.location.href).origin).replace(/\/$/,``)}},x={seq:`seq`,delta:`delta`,pending:`pending`,error:`error`,done:`done`},S=`#e47100`,C=e=>{let t=/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.exec(e.trim())?.[1];if(t===void 0)return;let n=t.length===3?[...t].map(e=>e+e).join(``):t,r=e=>Number.parseInt(n.slice(e,e+2),16);return[r(0),r(2),r(4)]},w=e=>{let t=e/255;return t<=.03928?t/12.92:((t+.055)/1.055)**2.4},T=e=>{let[t,n,r]=C(e)??[0,0,0];return .2126*w(t)+.7152*w(n)+.0722*w(r)},E=(e,t)=>(Math.max(e,t)+.05)/(Math.min(e,t)+.05),D=(e,t)=>{let n=T(e);return E(n,T(t))>=E(n,T(`#ffffff`))?t:`#ffffff`},t=(e,t,n)=>{let r,i=()=>window[t],a=()=>new Promise((t,r)=>{let a=document.querySelector(`script[src="${e}"]`),o=a??document.createElement(`script`),s=()=>{a===null&&o.remove(),r(Error(n))};if(o.addEventListener(`load`,()=>{let e=i();e===void 0?s():t(e)}),o.addEventListener(`error`,s),a===null){o.src=e,o.async=!0,document.head.append(o);return}let c=i();c!==void 0&&t(c)});return async()=>{let e=r??=a();try{return await e}catch(t){throw r===e&&(r=void 0),t}}},ae=t(`https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit`,`turnstile`,`The bot check failed to load`),oe=async(e,t)=>{let n=await ae();return new Promise((r,i)=>{n.render(e,{sitekey:t,callback:r,"error-callback":()=>i(Error(`Bot check failed. Reload the page.`))})})},k=(e,t)=>`intentic.visitor-chat.${e}.${t}`,se=e=>b(k(e,`conversation`)),A=e=>b(k(e,`key`)),ce=e=>v(k(e,`name`)),le=(e,t)=>y(k(e,`name`),t),ue=e=>Math.max(0,Number(v(k(e,`cursor`))??0)||0),de=(e,t)=>y(k(e,`cursor`),String(t)),et=e=>v(k(e,`spoke`))===`1`,j=e=>y(k(e,`spoke`),`1`),M=e=>{let t=crypto.randomUUID();return y(k(e,`conversation`),t),y(k(e,`key`),``),y(k(e,`cursor`),`0`),y(k(e,`spoke`),`0`),t},N=t(`https://accounts.google.com/gsi/client`,`google`,`Google sign-in failed to load`),P=async(e,t)=>{let n=await N();return new Promise(r=>{n.accounts.id.initialize({client_id:t,callback:e=>r({idToken:e.credential})}),n.accounts.id.renderButton(e,{theme:`outline`,size:`large`,text:`signin_with`})})},F={0:`#fdfbfa`,50:`#faf8f6`,300:`#d8d3ce`,400:`#a6a09b`,500:`#7f7974`,600:`#625c57`,700:`#4c4742`,800:`#312d29`,900:`#201c19`,200:`#e8e4e0`},I={light:{card:F[0],overlay:F[0],line:F[200],lineStrong:F[300],content:F[900],muted:F[600],subtle:F[500],danger:`#bb0916`,inkToward:`#000000`},dark:{card:F[900],overlay:F[800],line:F[800],lineStrong:F[700],content:F[50],muted:F[400],subtle:F[500],danger:`#ff7064`,inkToward:`#ffffff`}},L=(e,t,n)=>{let[r,i]=[C(e),C(t)];return r===void 0||i===void 0?e:`#${r.map((e,t)=>Math.round(e*n+i[t]*(1-n))).map(e=>e.toString(16).padStart(2,`0`)).join(``)}`},R=(e,t)=>{let n=I[e],r=L(t,n.inkToward,.85);return`
    --accent: ${t};
    --accent-ink: ${r};
    --on-accent: ${D(t,F[900])};
    --accent-wash: ${L(r,n.overlay,.14)};
    --accent-wash-hover: ${L(r,n.overlay,.22)};
    --accent-line: ${L(r,n.line,.22)};
    --accent-ring: ${L(r,n.card,.25)};
    --card: ${n.card};
    --overlay: ${n.overlay};
    --line: ${n.line};
    --line-strong: ${n.lineStrong};
    --content: ${n.content};
    --muted: ${n.muted};
    --subtle: ${n.subtle};
    --danger: ${n.danger};
    --bubble-agent: ${L(n.overlay,n.card,.35)};
    --bubble-visitor: ${L(n.overlay,n.card,.55)};`},z={"top-right":`top: var(--gap); right: var(--gap);`,"top-left":`top: var(--gap); left: var(--gap);`,"bottom-right":`bottom: var(--gap); right: var(--gap);`,"bottom-left":`bottom: var(--gap); left: var(--gap);`},B={"top-right":`top: calc(var(--gap) + 3.5rem); right: var(--gap);`,"top-left":`top: calc(var(--gap) + 3.5rem); left: var(--gap);`,"bottom-right":`bottom: calc(var(--gap) + 3.5rem); right: var(--gap);`,"bottom-left":`bottom: calc(var(--gap) + 3.5rem); left: var(--gap);`},V=e=>{let t=C(e.accent)===void 0?S:e.accent;return`
:host {
    all: initial;
    ${R(`light`,t)}
    --gap: 1.25rem;
    /* The app's radius scale (@intentic/ui tokens.css), by the names it uses them under: controls at lg. */
    --radius-md: 0.5rem;
    --radius-lg: 0.75rem;
    --radius-xl: 1rem;
    --radius-2xl: 1.25rem;
    position: fixed;
    z-index: 2147483000;
    ${z[e.position]}
    font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
    font-size: 14px;
    line-height: 1.5;
    color: var(--content);
}

/* The site decides light or dark, and the visitor's system where the site does not say (data-scheme, element.ts). */
@media (prefers-color-scheme: dark) {
    :host(:not([data-scheme="light"])) {
        ${R(`dark`,t)}
    }
}
:host([data-scheme="dark"]) {
    ${R(`dark`,t)}
}

*, *::before, *::after { box-sizing: border-box; }

/* The app's 6px bar (ui/styles/base.css), in this widget's own tokens: base.css cannot reach across the shadow boundary. */
*, *::before, *::after { scrollbar-width: thin; scrollbar-color: var(--line-strong) transparent; }
::-webkit-scrollbar { width: 6px; height: 6px; }
::-webkit-scrollbar-thumb { background: var(--line-strong); border-radius: 9999px; }
::-webkit-scrollbar-thumb:hover { background: var(--muted); }

button {
    font: inherit;
    color: inherit;
    cursor: pointer;
    border: 0;
    background: none;
}

/* The one place the accent is painted solid. */
.launcher {
    display: grid;
    place-items: center;
    width: 3.25rem;
    height: 3.25rem;
    border-radius: 999px;
    background: var(--accent);
    color: var(--on-accent);
    box-shadow: 0 6px 20px rgb(0 0 0 / 0.18);
    transition: transform 120ms ease, box-shadow 120ms ease;
}
.launcher:hover { transform: scale(1.05); box-shadow: 0 8px 26px rgb(0 0 0 / 0.24); }
.launcher:focus-visible { outline: 2px solid var(--accent); outline-offset: 3px; }
.launcher svg { width: 1.5rem; height: 1.5rem; fill: none; stroke: currentColor; stroke-width: 1.8; stroke-linecap: round; stroke-linejoin: round; }

/* A reply arrived while the panel was shut. Painted in the panel's own surface colour, not the accent: the launcher is
   already accent, and a dot the same colour would not read as a mark on it. Grid-placed over the icon, so adding it
   cannot move the glyph off centre. */
.unread {
    grid-area: 1 / 1;
    place-self: start end;
    width: 0.65rem;
    height: 0.65rem;
    margin: -0.1rem -0.1rem 0 0;
    border-radius: 999px;
    background: var(--card);
    box-shadow: 0 0 0 2px var(--accent);
}
.unread[hidden] { display: none; }

.panel {
    position: fixed;
    ${B[e.position]}
    display: flex;
    flex-direction: column;
    width: min(23rem, calc(100vw - 2 * var(--gap)));
    height: min(32rem, calc(100vh - 2 * var(--gap) - 4rem));
    background: var(--card);
    border: 1px solid var(--line);
    border-radius: var(--radius-xl);
    box-shadow: 0 12px 40px rgb(0 0 0 / 0.22);
    overflow: hidden;
}

.header {
    display: flex;
    align-items: center;
    gap: 0.5rem;
    padding: 0.75rem 0.75rem 0.75rem 1rem;
    border-bottom: 1px solid var(--line);
}
.title { flex: 1; min-width: 0; font-weight: 600; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
.icon-button { display: grid; place-items: center; width: 1.75rem; height: 1.75rem; border-radius: var(--radius-md); color: var(--muted); transition: background-color 120ms ease, color 120ms ease; }
.icon-button:hover { background: var(--overlay); color: var(--content); }
.icon-button:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 1px; }
.icon-button svg { width: 1rem; height: 1rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }

.ai-disclosure { margin: 0; padding: 0.5rem 1rem; border-bottom: 1px solid var(--line); color: var(--muted); font-size: 0.75rem; line-height: 1.4; }

.log {
    flex: 1;
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.875rem;
    overflow-y: auto;
    overscroll-behavior: contain;
}

/* Keep both bubbles bordered so visitor and agent messages share one grid. */
.msg {
    max-width: 85%;
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius-lg);
    white-space: pre-wrap;
    overflow-wrap: anywhere;
}
.msg.agent, .msg.person { align-self: flex-start; background: var(--bubble-agent); border: 1px solid var(--line); }
.msg.visitor { align-self: flex-end; background: var(--bubble-visitor); border: 1px solid var(--accent-line); }
.msg.notice { align-self: center; max-width: 100%; text-align: center; color: var(--muted); font-size: 0.8125rem; padding: 0.25rem 0; }
.msg.failed { align-self: center; max-width: 100%; text-align: center; color: var(--danger); font-size: 0.8125rem; }

/* Who wrote it, over the first of their messages in a row, once a chat has both a person and an AI answering in it. */
.log.named .msg[data-who]::before { content: attr(data-who); display: block; color: var(--muted); font-size: 0.75rem; line-height: 1.4; }
.log.named .msg.agent[data-who] + .msg.agent[data-who]::before, .log.named .msg.person + .msg.person::before { display: none; }

/* Three dots while the agent is thinking and has written nothing yet, the turn can take seconds. */
.typing { display: inline-flex; gap: 0.25rem; align-items: center; height: 1.5em; }
.typing span { width: 0.375rem; height: 0.375rem; border-radius: 999px; background: var(--muted); animation: blink 1.2s infinite; }
.typing span:nth-child(2) { animation-delay: 0.2s; }
.typing span:nth-child(3) { animation-delay: 0.4s; }
@keyframes blink { 0%, 60%, 100% { opacity: 0.25; } 30% { opacity: 1; } }
@media (prefers-reduced-motion: reduce) { .typing span { animation: none; opacity: 0.5; } }

.gate { display: flex; flex-direction: column; gap: 0.625rem; padding: 0 0.875rem 0.875rem; }
.gate p { margin: 0; color: var(--muted); font-size: 0.8125rem; }
.offline { margin: 0; padding: 0 0.875rem 0.625rem; color: var(--muted); font-size: 0.8125rem; text-align: center; }
/* Google's button and Turnstile's iframe are slotted from the light DOM, they are third-party frames. */
::slotted(*) { display: block; }

/* One shell holding the input and the send button, exactly as the app's composer does (ChatPanel's footer): the frame is what takes focus. */
.composer { padding: 0.75rem; }
.composer-shell {
    display: flex;
    align-items: flex-end;
    gap: 0.5rem;
    padding: 0.25rem 0.25rem 0.25rem 0.75rem;
    background: var(--overlay);
    border: 1px solid var(--line-strong);
    border-radius: var(--radius-2xl);
    transition: border-color 120ms ease, box-shadow 120ms ease;
}
.composer-shell:focus-within { border-color: var(--accent-ink); box-shadow: 0 0 0 2px var(--accent-ring); }
.composer textarea {
    flex: 1;
    min-height: 2rem;
    max-height: 7rem;
    padding: 0.375rem 0 0.375rem;
    border: 0;
    background: transparent;
    color: var(--content);
    font: inherit;
    resize: none;
}
.composer textarea:focus { outline: none; }
.composer textarea::placeholder { color: var(--subtle); }
.composer textarea:disabled { color: var(--muted); }

.send {
    display: grid;
    place-items: center;
    width: 2rem;
    height: 2rem;
    flex-shrink: 0;
    border-radius: 999px;
    background: var(--accent-wash);
    color: var(--accent-ink);
    transition: background-color 120ms ease;
}
.send:hover:not(:disabled) { background: var(--accent-wash-hover); }
.send:focus-visible { outline: 2px solid var(--accent-ink); outline-offset: 1px; }
.send:disabled { background: var(--overlay); color: var(--subtle); cursor: default; }
.send svg { width: 1.125rem; height: 1.125rem; fill: none; stroke: currentColor; stroke-width: 2; stroke-linecap: round; stroke-linejoin: round; }
/* The paper plane's ink sits up and to the right of its box, so it reads off-centre in a circle. Nudge it. */
.send svg { translate: -1px 1px; }

.footer { padding: 0 0.75rem 0.625rem; text-align: center; }
.footer a { color: var(--muted); font-size: 0.6875rem; text-decoration: none; }
.footer a:hover { text-decoration: underline; }

[hidden] { display: none !important; }
`},H=()=>({raw:``,name:void 0,data:void 0,retry:void 0}),tt=e=>{let t=[],n=!1,r=!1,i,a=H(),o=()=>{e({event:a.name,data:a.data?.join(`
`),id:i,retry:a.retry,raw:a.raw}),a=H()},s=(e,t)=>{e===`event`?a.name=t:e===`data`?(a.data??=[],a.data.push(t)):e===`id`&&!t.includes(`\0`)?i=t:e===`retry`&&/^\d+$/.test(t)&&(a.retry=Number(t))},c=(e,t)=>{if(a.raw+=e+t,e===``){o();return}if(e.startsWith(`:`))return;let n=e.indexOf(`:`);s(n<0?e:e.slice(0,n),n<0?``:e.slice(n+(e.charAt(n+1)===` `?2:1)))},l=(e,n)=>{let r=e;t.length>0&&(r=t.join(``)+e,t.length=0),c(r,n)},u=e=>{let r=/\r\n|\r|\n/gu,i=0;for(let a=r.exec(e);a!==null;a=r.exec(e)){if(a[0]===`\r`&&a.index===e.length-1){t.push(e.slice(i,a.index)),n=!0;return}l(e.slice(i,a.index),a[0]),i=a.index+a[0].length}i<e.length&&t.push(e.slice(i))};return{feed:e=>{let t=e;if(!r&&t!==``&&(r=!0,t.startsWith(`﻿`)&&(a.raw+=`﻿`,t=t.slice(1))),n&&t!==``){n=!1;let e=t.startsWith(`
`);l(``,e?`\r
`:`\r`),t=e?t.slice(1):t}u(t)},end:()=>{n?(n=!1,l(``,`\r`)):t.length>0&&l(``,``),a.raw!==``&&o()}}},U=`door/intentic.visitor-chat`,nt=`x-intentic-pow`,rt=`x-intentic-pow-caller`,W=e=>e===void 0||e.status>=502&&e.status<=504||e.status>=520&&e.status<=530,G=e=>_(g(e,U,`config`)),it=(e,t)=>_(`${e.base}/${U}/~challenge?caller=${encodeURIComponent(t)}`),at=(e,{conversationId:t,key:n},r)=>_(`${g(e,U,`messages`)}?conversation=${encodeURIComponent(t)}&after=${r}&visitor=${encodeURIComponent(n)}`),K=(e,t)=>{let{powNonce:n,...r}=t,i=new Headers({"content-type":`application/json`});return n===void 0?{url:g(e,U,`message`),init:{method:`POST`,headers:i,body:JSON.stringify(r)}}:(i.set(nt,n),i.set(rt,t.conversationId),{url:g(e,U,`proven`),init:{method:`POST`,headers:i,body:JSON.stringify(r)}})},ot=async(e,t,n)=>{let{url:r,init:i}=K(e,t),a=await fetch(r,i);if(!a.ok||a.body===null)throw await h(a);let o=a.body.getReader(),s=new TextDecoder,c=[],l=tt(e=>c.push(e)),u=()=>{let e=c;c=[];for(let t of e)if(t.data!==void 0&&(t.event===x.seq&&n.seq(Number(t.data)),t.event===x.delta&&n.delta(t.data),t.event===x.pending&&n.pending(t.data),t.event===x.error&&n.failed(t.data),t.event===x.done))return!0;return!1};for(;;){let{done:e,value:t}=await o.read().catch(()=>({done:!0,value:void 0}));if(e)break;if(l.feed(s.decode(t,{stream:!0})),u()){await o.cancel().catch(()=>void 0);return}}l.feed(s.decode()),l.end(),u()||n.cut()},st=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"/></svg>`,ct=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 6 6 18M6 6l12 12"/></svg>`,lt=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>`,ut=`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m22 2-7 20-4-9-9-4Z"/><path d="M22 2 11 13"/></svg>`,dt=8e3,en=4e3,q=2e4,tn=9e4,J=3e5,nn=6e5,rn=5,an=6e4,on=`https://intentic.dev`,Y={en:{agent:`Replies are written by an AI assistant and may contain mistakes.`,either:`A person or an AI assistant answers here. AI replies are marked and may contain mistakes.`,byAi:`AI assistant`,byPerson:`Our team`,offline:`This chat is offline right now. It will reconnect by itself.`},pl:{agent:`Odpowiedzi pisze asystent AI. Mogą zawierać błędy.`,either:`Odpowiada tu człowiek albo asystent AI. Odpowiedzi AI są oznaczone i mogą zawierać błędy.`,byAi:`Asystent AI`,byPerson:`Nasz zespół`,offline:`Czat jest teraz offline. Połączy się ponownie sam.`},de:{agent:`Die Antworten stammen von einem KI-Assistenten und können Fehler enthalten.`,either:`Hier antwortet ein Mensch oder ein KI-Assistent. KI-Antworten sind gekennzeichnet und können Fehler enthalten.`,byAi:`KI-Assistent`,byPerson:`Unser Team`,offline:`Dieser Chat ist gerade offline. Er verbindet sich von selbst wieder.`},fr:{agent:`Les réponses sont rédigées par un assistant IA et peuvent contenir des erreurs.`,either:`Une personne ou un assistant IA vous répond ici. Les réponses de l'IA sont signalées et peuvent contenir des erreurs.`,byAi:`Assistant IA`,byPerson:`Notre équipe`,offline:`Ce chat est hors ligne pour le moment. Il se reconnectera tout seul.`},es:{agent:`Las respuestas las escribe un asistente de IA y pueden contener errores.`,either:`Aquí responde una persona o un asistente de IA. Las respuestas de la IA están marcadas y pueden contener errores.`,byAi:`Asistente de IA`,byPerson:`Nuestro equipo`,offline:`Este chat está sin conexión en este momento. Se volverá a conectar solo.`}},X=e=>Object.entries(Y).find(([t])=>t===e.toLowerCase().split(`-`)[0])?.[1]??Y.en,sn=({aiDisclosure:e,aiDisclosureText:t,answeredBy:n},r)=>{if(e===!1)return;let i=X(r);return t?.trim()||(n===`person`?void 0:n===`either`?i.either:i.agent)},cn=`Someone will answer you here.`,Z=`The connection closed before the reply finished. Try again.`,ln=`<span class="typing"><span></span><span></span><span></span></span>`,un=()=>{let e=getComputedStyle(document.documentElement).colorScheme.split(` `),[t,n]=[e.includes(`light`),e.includes(`dark`)];return t===n?void 0:n?`dark`:`light`},dn=class extends HTMLElement{config;endpoint;root;panel;launcher;log;composer;sendButton;gate;gateNote;gateSlotTarget;unreadDot;offlineNote;status;conversationId=``;key=``;cursor=0;drawn=new Set;read=0;spoke=!1;owed;quickUntil=0;partial;cut=!1;pollTimer;pollFailures=0;displayName;idToken;antiBotToken;antiBotSpent=!1;open=!1;sending=!1;offline=!1;gatesOwed=!1;configure(e,t){this.config=e,this.endpoint=t}connectedCallback(){this.shadowRoot===null&&(this.conversationId=se(this.config.automationId),this.key=A(this.config.automationId),this.displayName=ce(this.config.automationId),this.read=ue(this.config.automationId),this.spoke=et(this.config.automationId),this.root=this.attachShadow({mode:`open`}),this.root.innerHTML=this.template(),this.bind()),this.matchPage(),this.spoke&&this.collect(),document.addEventListener(`visibilitychange`,this.onSeen),window.addEventListener(`online`,this.onSeen)}disconnectedCallback(){window.clearTimeout(this.pollTimer),document.removeEventListener(`visibilitychange`,this.onSeen),window.removeEventListener(`online`,this.onSeen)}onSeen=()=>{document.visibilityState===`hidden`?(window.clearTimeout(this.pollTimer),this.pollTimer=void 0):(this.pollFailures=0,this.collect())};template(){let e=sn(this.config,navigator.language);return`
<style>${V(this.config)}</style>
<button class="launcher" part="launcher" aria-haspopup="dialog" aria-expanded="false" aria-label="${O(`Open ${this.config.title}`)}">
    ${st}
    <span class="unread" part="unread" hidden></span>
</button>
<div class="panel" role="dialog" aria-modal="false" aria-label="${O(this.config.title)}" ${e===void 0?``:`aria-describedby="ai-disclosure"`} hidden>
    <div class="header">
        <span class="title">${O(this.config.title)}</span>
        <button class="icon-button reset" aria-label="Start a new chat" title="Start a new chat">${lt}</button>
        <button class="icon-button close" aria-label="Close chat">${ct}</button>
    </div>
    ${e===void 0?``:`<p id="ai-disclosure" class="ai-disclosure">${O(e)}</p>`}
    <div class="log${this.config.answeredBy===`agent`?``:` named`}" role="log" aria-live="polite"><div class="status" hidden></div></div>
    <div class="gate" hidden>
        <p class="gate-note"></p>
        <slot name="gate"></slot>
    </div>
    <p class="offline" role="status" hidden>${O(X(navigator.language).offline)}</p>
    <div class="composer">
        <!-- The shell is what takes focus and draws the edge, so the textarea inside it is bare (see .composer-shell). -->
        <div class="composer-shell">
            <textarea rows="1" maxlength="${dt}" placeholder="Write a message…" aria-label="Message"></textarea>
            <button class="send" aria-label="Send message" disabled>${ut}</button>
        </div>
    </div>
    <div class="footer"><a href="${on}" target="_blank" rel="noopener">Powered by Intentic</a></div>
</div>`}bind(){let e=e=>this.root.querySelector(e);this.launcher=e(`.launcher`),this.panel=e(`.panel`),this.log=e(`.log`),this.status=e(`.status`),this.composer=e(`textarea`),this.sendButton=e(`.send`),this.gate=e(`.gate`),this.gateNote=e(`.gate-note`),this.unreadDot=e(`.unread`),this.offlineNote=e(`.offline`),this.gateSlotTarget=document.createElement(`div`),this.gateSlotTarget.slot=`gate`,this.append(this.gateSlotTarget),this.launcher.addEventListener(`click`,()=>this.toggle()),e(`.close`).addEventListener(`click`,()=>this.toggle(!1)),e(`.reset`).addEventListener(`click`,()=>this.startNewThread()),this.sendButton.addEventListener(`click`,()=>void this.submit()),this.composer.addEventListener(`input`,()=>{this.autoGrow(),this.refreshSendState()}),this.composer.addEventListener(`keydown`,e=>{e.key===`Enter`&&!e.shiftKey&&(e.preventDefault(),this.submit())}),this.panel.addEventListener(`keydown`,e=>{e.key===`Escape`&&this.toggle(!1)})}matchPage(){let e=un();e===void 0?delete this.dataset.scheme:this.dataset.scheme=e}toggle(e=!this.open){this.open=e,this.panel.hidden=!e,this.launcher.setAttribute(`aria-expanded`,String(e)),this.launcher.hidden=this.offline&&!e,this.matchPage(),e?(this.markRead(),this.primeGreeting(),this.scrollToEnd(),this.openGates(),this.collect(),this.composer.focus()):this.schedulePoll()}primeGreeting(){this.log.firstElementChild===this.status&&this.config.greeting!==``&&this.log.prepend(this.bubble(`greeting`,this.config.greeting))}async collect(){if(!this.sending){let{conversationId:e,key:t,cursor:n}=this;try{let r=this.spoke?await at(this.endpoint,{conversationId:e,key:t},n):void 0;r===void 0&&await G(this.endpoint),this.pollFailures=0,this.setOffline(!1),r!==void 0&&!this.sending&&this.conversationId===e&&this.cursor===n&&this.take(r)}catch(t){this.pollFailures=Math.min(this.pollFailures+1,rn);let n=W(t instanceof m?t:void 0);n&&!this.sending?this.setOffline(!0):!n&&this.cut&&this.conversationId===e&&this.showStatus(`failed`,Z)}}this.schedulePoll()}setOffline(e){this.offline!==e&&(this.offline=e,this.launcher.hidden=e&&!this.open,this.offlineNote.hidden=!e,e&&this.status.classList.contains(`agent`)&&this.showStatus(void 0),this.refreshSendState(),this.scrollToEnd(),this.schedulePoll(),!e&&this.open&&this.gatesOwed&&this.openGates())}take({replies:e,cursor:t,state:n}){this.cursor=t;let r=e.filter(e=>!this.drawn.has(e.seq));r.length>0&&this.primeGreeting();for(let{seq:e,from:t=`agent`,text:n}of r)this.draw(e,t,n);let i=r.some(e=>e.from!==`visitor`);n===`writing`?this.showStatus(`typing`):this.cut&&!i?this.showStatus(`failed`,Z):n===`waiting`?(i||this.status.hidden||this.status.classList.contains(`agent`))&&this.showStatus(`notice`,cn):(i||this.status.classList.contains(`agent`))&&this.showStatus(void 0),this.cut=this.cut&&n===`writing`,this.owe(n);let a=r.findLast(e=>e.from===`person`);a!==void 0&&(this.quickUntil=Math.max(this.quickUntil,a.at+J)),this.open?this.markRead():e.some(e=>e.from!==`visitor`&&e.seq>this.read)&&this.markUnread(!0),r.length>0&&this.scrollToEnd()}owe(e){e===void 0?this.quickUntil=this.owed===void 0?this.quickUntil:0:this.owed===void 0&&(this.quickUntil=Date.now()+J),this.owed=e}schedulePoll(){if(window.clearTimeout(this.pollTimer),!(this.spoke||this.offline)||!this.isConnected||document.visibilityState===`hidden`)return;let e=this.cut||Date.now()<this.quickUntil,t=this.open?e?en:q:e?q:tn,n=this.offline&&this.open?an:nn;this.pollTimer=window.setTimeout(()=>void this.collect(),Math.min(t*2**this.pollFailures,n))}markRead(){this.markUnread(!1),this.read=Math.max(this.read,this.cursor,...this.drawn),de(this.config.automationId,this.read)}markUnread(e){this.unreadDot.hidden=!e,this.launcher.setAttribute(`aria-label`,e?`${this.config.title}: a new reply is waiting`:`Open ${this.config.title}`)}async openGates(){if(this.gatesOwed=!1,this.config.access===`google`&&this.idToken===void 0){if(this.config.googleClientId===void 0){this.showGate(`This chat requires sign-in, but the site hasn't finished setting it up.`),this.refreshSendState();return}this.showGate(`Sign in to start the chat.`),this.refreshSendState();try{let{idToken:e}=await P(this.gateSlotTarget,this.config.googleClientId);this.idToken=e}catch(e){this.showGate(Q(e));return}}if(this.config.antiBot!==`off`&&this.antiBotToken===void 0)try{await this.solveAntiBot()}catch(e){this.gatesOwed?(this.hideGate(),this.setOffline(!0)):this.showGate(Q(e));return}this.hideGate(),this.refreshSendState();let e=document.activeElement;(e===null||e===document.body||this.contains(e))&&this.composer.focus()}async solveAntiBot(){if(this.config.antiBot===`turnstile`){if(this.config.turnstileSiteKey===void 0)throw Error(`This chat's bot check isn't finished being set up.`);this.showGate(`One quick check before we start.`),this.antiBotToken={kind:`turnstile`,value:await oe(this.gateSlotTarget,this.config.turnstileSiteKey)},this.antiBotSpent=!1;return}this.showGate(`Checking your browser…`);let e;try{e=await it(this.endpoint,this.conversationId)}catch(e){throw this.gatesOwed=W(e instanceof m?e:void 0),e}this.antiBotToken={kind:`pow`,value:await ne(e,`This page must be served over HTTPS to start a chat.`)},this.antiBotSpent=!1}showGate(e){this.gateNote.textContent=e,this.gate.hidden=!1}hideGate(){this.gate.hidden=!0,this.gateSlotTarget.replaceChildren()}startNewThread(){this.conversationId=M(this.config.automationId),this.key=A(this.config.automationId),this.log.replaceChildren(this.status),this.showStatus(void 0),this.cursor=0,this.drawn=new Set,this.read=0,this.owed=void 0,this.quickUntil=0,this.partial=void 0,this.cut=!1,this.spoke=!1,this.pollFailures=0,this.markUnread(!1),this.schedulePoll(),this.primeGreeting(),this.composer.focus(),this.antiBotToken!==void 0&&(this.antiBotToken=void 0,this.refreshSendState(),this.openGates())}autoGrow(){this.composer.style.height=`auto`,this.composer.style.height=`${this.composer.scrollHeight}px`}gatesSatisfied(){return(this.config.access!==`google`||this.idToken!==void 0)&&(this.config.antiBot===`off`||this.antiBotToken!==void 0)}refreshSendState(){let e=this.gatesSatisfied()&&!this.sending;this.composer.disabled=!e,this.sendButton.disabled=!e||this.offline||this.composer.value.trim()===``}bubble(e,t){let n=X(navigator.language),r=document.createElement(`div`);return r.className=`msg ${e===`greeting`?`agent`:e}`,(e===`agent`||e===`person`)&&(r.dataset.who=e===`agent`?n.byAi:n.byPerson),e===`person`&&this.log.classList.add(`named`),r.textContent=t,r}draw(e,t,n){let r=t===`visitor`?[...this.log.querySelectorAll(`.msg.visitor:not([data-seq])`)].find(e=>e.textContent===n):void 0;if(r!==void 0){this.number(r,e);return}t!==`visitor`&&(this.partial?.remove(),this.partial=void 0);let i=this.bubble(t,n);this.number(i,e),this.log.insertBefore(i,[...this.log.querySelectorAll(`[data-seq]`)].find(t=>Number(t.dataset.seq)>e)??this.status)}number(e,t){this.drawn.add(t),e.dataset.seq=String(t)}showStatus(e,t=``){this.status.hidden=e===void 0,this.status.className=e===void 0?`status`:`status msg ${e===`typing`?`agent`:e}`,this.status.innerHTML=e===`typing`?ln:O(t),e!==void 0&&this.scrollToEnd()}scrollToEnd(){this.log.scrollTop=this.log.scrollHeight}captureName(){if(!this.config.requireName||this.displayName!==void 0)return;let e=window.prompt(`What's your name?`)?.trim();e!==void 0&&e!==``&&(this.displayName=e,le(this.config.automationId,e))}async submit(){let e=this.composer.value.trim();if(e===``||this.sending||this.offline||!this.gatesSatisfied())return;this.captureName(),this.sending=!0,this.composer.value=``,this.autoGrow(),this.refreshSendState();let t=this.bubble(`visitor`,e);this.log.insertBefore(t,this.status),this.showStatus(`typing`),this.scrollToEnd();let{conversationId:n}=this,r=()=>this.conversationId!==n,i,a=``,o=!1,s={conversationId:n,key:this.key,content:e,...this.displayName===void 0?{}:{displayName:this.displayName},...this.idToken===void 0?{}:{idToken:this.idToken},...this.antiBotToken?.kind===`turnstile`&&!this.antiBotSpent?{turnstileToken:this.antiBotToken.value}:{},...this.antiBotToken?.kind===`pow`&&!this.antiBotSpent?{powNonce:this.antiBotToken.value}:{}};try{let e=e=>()=>{o=!0,r()||e()};if(await ot(this.endpoint,s,{seq:e=>{let n=t.dataset.seq===void 0?t:i;!r()&&n!==void 0&&this.number(n,e)},delta:e=>{r()||(a+=e,i===void 0&&(this.showStatus(void 0),i=this.bubble(`agent`,a),this.log.insertBefore(i,this.status)),i.textContent=a,this.scrollToEnd())},pending:t=>e(()=>{this.showStatus(`notice`,t),this.owe(`waiting`)})(),failed:t=>e(()=>this.showStatus(`failed`,t))(),cut:e(()=>{this.partial=i,this.cut=!0})}),r())return;this.spoke=!0,this.antiBotSpent=this.antiBotToken!==void 0,j(this.config.automationId),!o&&i===void 0?this.owe(`writing`):o||this.owe(void 0),this.open&&this.markRead()}catch(n){let i=n instanceof m?n:void 0,a=W(i);if(a&&this.setOffline(!0),r())return;t.remove(),this.composer.value=e,this.autoGrow(),this.showStatus(a?void 0:`failed`,a?``:Q(n)),i?.status===403&&(this.antiBotToken=void 0,this.openGates())}finally{this.sending=!1,this.refreshSendState(),this.composer.focus(),this.cut?this.collect():this.schedulePoll()}}},Q=e=>e instanceof Error?e.message:`Something went wrong. Try again.`,$=`intentic-visitor-chat`,n=e(`/visitor-chat/widget.js`)??e(`/webchat/widget.js`);n===null?console.error(`[intentic] the Visitor chat embed could not find its own <script> tag`):(async e=>{let t=ie(e);if(t===void 0){console.error(`[intentic] the Visitor chat embed needs data-automation="<automation id>"`);return}let n=await G(t).catch(e=>{console.error(`[intentic] Visitor chat is unavailable:`,e)});if(n===void 0)return;customElements.get($)===void 0&&customElements.define($,dn);let r=document.createElement($);r.configure(n,t),document.body.append(r)})(n)})();