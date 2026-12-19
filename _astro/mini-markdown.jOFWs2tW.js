import{e as s}from"./account-core.Dei-M62E.js";function _t(a,o="board"){const t=o==="case",r=o==="case-workspace",l=o==="trace"||r,d=a.map(A=>A.split("|"));if(!d.length||d.some(([A,c,u,w,j,f,S,k,M,N])=>!A||!c||!u||!w||!j||N!==void 0||(r?!f||S!==void 0&&(!S||!k||!M):f!==void 0)||!t&&(j.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(j))))return"<p>卡片暂时无法显示，请参考下方正文。</p>";const b=(A,c,u=!1)=>{const w=u?"ol":"ul";return`<details class="md-case-detail"><summary>${A}</summary><${w}>${c.split("；").map(j=>`<li>${s(j)}</li>`).join("")}</${w}></details>`},y=d.map(([A,c,u,w,j,f,S,k,M],N)=>l?`
    <section class="md-trace-slide" data-whiteboard-slide${N?" hidden":""}>
      <div class="md-whiteboard-pan" tabindex="0" aria-label="当前白板图，放大后可滚动">
        <img src="data:image/svg+xml;base64,${j}" alt="${r?s(f):`第 ${N+1} 步的完整白板，本步新增或改写处为紫色`}" decoding="async" />
      </div>
      <div class="md-trace-notes" tabindex="0" aria-label="本步说明">
        <h4>${s(A)}</h4>
        <dl>
          <div><dt>${r?"先问玩家":"动笔时机"}</dt><dd>${s(c)}</dd></div>
          <div><dt>${r?"核对证据":"照着画"}</dt><dd>${s(r?w:u)}</dd></div>
          <div><dt>${r?"本轮结论":"更新依据"}</dt><dd>${s(r?u:w)}</dd></div>
        </dl>
        ${r&&S?[b("事件还原",S,!0),b("逐条核对物证",k),b("DM 提示与揭晓顺序",M,!0)].join(""):""}
      </div>
    </section>`:`
    <section data-whiteboard-slide${N?" hidden":""}>
      <h4>${s(A)}</h4>
      <p><strong>${t?"先问玩家":"动笔时机"}</strong>　${s(c)}</p>
      ${t?`<ol class="md-case-chain" aria-label="证据链">${j.split("→").map(D=>`<li>${s(D.trim())}</li>`).join("")}</ol>`:`<img src="data:image/svg+xml;base64,${j}" alt="" decoding="async" />`}
      <p><strong>${t?"本轮结论":"本阶段更新"}</strong>　${s(u)}</p>
      <p><strong>${t?"核对依据":"更新依据"}</strong>　${s(w)}</p>
    </section>`).join("");if(l){const A=r?"案件复盘工作区":"逐笔白板跟画",c=d.map(([u],w)=>`<option value="${w}">${w+1}. ${s(u)}</option>`).join("");return`<div class="md-trace-entry">
      <button type="button" data-whiteboard-open>打开${r?"案件复盘":"逐笔白板"} · ${d.length} ${r?"张":"步"}</button>
      <dialog class="md-whiteboard-cards md-trace-workspace${r?" md-case-workspace":""}" data-whiteboard-deck aria-label="${A}">
        <header class="md-trace-heading">
          <div><h3>${A}</h3><p>${r?"沿箭头复盘证据，图中人物与物品为示意":"紫色是本步新增或改写的内容"}</p></div>
          <button type="button" data-whiteboard-close>返回档案</button>
        </header>
        <nav class="md-trace-nav" aria-label="${r?"案件卡片":"白板步骤"}">
          <button type="button" data-whiteboard-prev disabled>${r?"上一张":"上一步"}</button>
          <select data-whiteboard-select aria-label="${r?"跳到案件":"跳到步骤"}">${c}</select>
          <span data-whiteboard-count aria-live="polite">1 / ${d.length}</span>
          <button type="button" data-whiteboard-next${d.length===1?" disabled":""}>${r?"下一张":"下一步"}</button>
          ${r?"":'<button type="button" data-whiteboard-zoom aria-pressed="false">放大白板</button>'}
        </nav>
        <div class="md-trace-stage">${y}</div>
      </dialog>
    </div>`}return`<div class="md-whiteboard-cards" data-whiteboard-deck>
    <nav aria-label="${t?"案件推理卡":"白板阶段卡"}">
      <button type="button" data-whiteboard-prev disabled>${t?"上一张":"上一阶段"}</button>
      <span data-whiteboard-count aria-live="polite">1 / ${d.length}</span>
      <button type="button" data-whiteboard-next${d.length===1?" disabled":""}>${t?"下一张":"下一阶段"}</button>
    </nav>
    ${y}
  </div>`}function fe(a,{openTrace:o=!1,openCases:t=!1}={}){const r=[];for(const l of a.querySelectorAll("[data-whiteboard-deck]")){let S=function(k,M=!0){if(k<0||k>=d.length)return;d[f].hidden=!0,f=k,d[f].hidden=!1,A.textContent=`${f+1} / ${d.length}`,c&&(c.value=String(f),d[f].querySelector(".md-trace-notes").scrollTop=0,d[f].querySelectorAll(".md-case-detail").forEach(D=>{D.open=!1}));const N=l.ownerDocument.activeElement;b.disabled=f===0,y.disabled=f===d.length-1,N===y&&y.disabled&&b.focus(),N===b&&b.disabled&&y.focus(),M&&l.dispatchEvent(new CustomEvent("juben-workspace-step",{detail:f}))};const d=[...l.querySelectorAll("[data-whiteboard-slide]")],b=l.querySelector("[data-whiteboard-prev]"),y=l.querySelector("[data-whiteboard-next]"),A=l.querySelector("[data-whiteboard-count]"),c=l.querySelector("[data-whiteboard-select]");let u;if(c){const k=l.parentElement.querySelector("[data-whiteboard-open]");u=()=>{l.open||l.showModal()},k.addEventListener("click",u),l.querySelector("[data-whiteboard-close]").addEventListener("click",()=>l.close()),l.addEventListener("close",()=>{k.isConnected&&k.focus({preventScroll:!0})}),(l.classList.contains("md-case-workspace")?t:o)&&u()}const w=l.querySelector("[data-whiteboard-zoom]"),j=w?.textContent;w&&w.addEventListener("click",()=>{const k=l.classList.toggle("is-enlarged");w.setAttribute("aria-pressed",String(k)),w.textContent=k?"缩回全图":j});let f=0;b.addEventListener("click",()=>S(f-1)),y.addEventListener("click",()=>S(f+1)),c?.addEventListener("change",()=>S(Number(c.value))),c&&r.push({deck:l,slides:d,goTo:S,open:u})}return r}const Kt=/(?<gate>不要翻开下一页|不可翻开下一页|重投仍平|强制公开不能藏|经典版(?:跳过走向说明|跳过|省略)|只拿出符合条件的一个剧场)|(?<material>虚拟轨\s*\d+(?:[–—／/、-]\d+)*|现实轨\s*\d+(?:[–—／/、-]\d+)*|《Remember Me》|《Hello Zepp》|「名侦探的分析思路」[\d–—\s]*|编号\s*46|剧场\s*[12])|(?<number>每地最多(?:搜)?两条|每人最多藏一张|五人留在现实搜证，一人进虚拟|\d{1,2}:\d{2}|\d+\s*(?:AP|分钟|点))/g;function lt(a){let o=0,t="";for(const r of a.matchAll(Kt)){const l=r.groups.gate?"gate":r.groups.material?"material":"number";t+=s(a.slice(o,r.index)),t+=`<mark class="md-run-highlight is-${l}">${s(r[0])}</mark>`,o=r.index+r[0].length}return t+s(a.slice(o))}function Jt(a){const o=a.match(/^【([^】]+)】(.*)$/);if(!o)return`<li>${lt(a)}</li>`;const[,t,r]=o;return`<li class="md-run-scene-${t.includes("DM 念")?"speak":t.includes("玩家接话")?"player":"cue"}"><strong>${s(t)}</strong><div>${lt(r)}</div></li>`}function Gt(a,o){let t;if(a.startsWith("["))try{t=JSON.parse(a)}catch{}return Array.isArray(t)&&t.every(r=>Array.isArray(r)&&typeof r[0]=="string"&&Array.isArray(r[1])&&r[1].every(l=>Array.isArray(l)&&typeof l[0]=="string"&&typeof l[1]=="string"))?t.map(([r,l],d)=>`<details class="md-run-reference md-run-scene"${o?.[d]?` data-run-branch="${s(o[d])}" hidden`:""}>
      <summary>${s(r)}</summary><ol>${l.map(([b,y])=>`<li class="md-run-scene-${b.startsWith("DM 念")?"speak":b.startsWith("DM ")?"cue":"player"}"><strong>${s(b)}</strong><div>${lt(y)}</div></li>`).join("")}</ol></details>`).join(""):`<details class="md-run-reference md-run-scene"><summary>小剧场 · 台词与走位</summary><ol>${a.split("；").map(Jt).join("")}</ol></details>`}function Bt(a){const[o,t,r]=a.split("~"),l=t&&/^[A-Za-z0-9+/]+={0,2}$/.test(t),d=t?.match(/^@([a-f0-9]{40}|[a-f0-9]{64})$/)?.[1],b=r&&/^https:\/\//.test(r)?`<a href="${s(r)}" target="_blank" rel="noopener noreferrer">官方试听与下载页</a>`:"",y=d?`<button type="button" data-run-audio-load="${d}">播放音频</button>`:"",A=ft(o)?'<button type="button" data-run-audio-loop aria-pressed="false" aria-label="单曲循环">单曲循环 · 关</button>':"";return`<div class="md-run-audio-track"><strong>${s(o)}</strong>${b}${y}${A}<label>${l||d?"替换本机音源":"选择音频"} <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" data-run-audio="${s(o)}"></label><audio controls preload="none"${l?` src="data:audio/mpeg;base64,${t}"`:" hidden"}></audio><small role="status"></small></div>`}const ft=a=>a.startsWith("BGM · "),Ct={edition:["本场开法",{standard:"普通版（首次带本建议）",classic:"经典版"}],verdict:["首轮处决名单是否包含简清",{yes:"包含简清",no:"不包含简清"}],ending:["玩家最终向警方汇报了什么",{reveal:"说出徐光骗保或多层虚拟",conceal:"只汇报两人已死，隐去骗保和多层虚拟"}]};function Pt(a){try{return JSON.parse(a)?.decision}catch{return null}}function Dt(a){try{const o=JSON.parse(a)?.worldBoard;return o&&typeof o=="object"&&Array.isArray(o.groups)&&o.groups.length?o:null}catch{return null}}function Wt(a){try{const o=JSON.parse(a)?.stoneCheck;return o&&typeof o=="object"&&Array.isArray(o.players)&&o.players.length>=3?o:null}catch{return null}}function Ut(a){try{const o=JSON.parse(a)?.battleBoard;return o&&typeof o=="object"&&Array.isArray(o.players)&&Array.isArray(o.cells)?o:null}catch{return null}}function Ft(a,o){if(!a)return"";const t=a.title||"搜宝与轮次结算板";return`<section class="md-run-battle" data-run-battle="${o}" aria-label="${s(t)}">
    <header class="md-run-battle-head">
      <div>
        <h5>${s(t)}</h5>
        <p data-battle-sub></p>
      </div>
      <div class="md-run-battle-pills" data-battle-pills></div>
    </header>
    <div class="md-run-battle-flags" data-battle-flags></div>
    <div class="md-run-battle-roster" data-battle-roster></div>
    <div class="md-run-battle-tabs" role="tablist">
      <button type="button" role="tab" data-battle-tab="map" aria-selected="true">① 搜宝格（20格）</button>
      <button type="button" role="tab" data-battle-tab="combat" aria-selected="false">② 报杀与宣读结算</button>
    </div>
    <div class="md-run-battle-panel" data-battle-panel></div>
    <details class="md-run-reference md-run-battle-history" data-battle-history>
      <summary>历史轮次报杀记录 <span data-battle-history-count>(0)</span></summary>
      <div data-battle-history-body></div>
    </details>
  </section>`}function Zt(a,o){if(!a)return"";const t=a.title||"多人验身 · 自动判光卡",r=Number(a.totalRounds)||5,l=Number(a.groupSize)||3;return`<section class="md-run-stone" data-run-stone="${o}" aria-label="${s(t)}">
    <header class="md-run-stone-head">
      <div>
        <h5>${s(t)}</h5>
        <p>每轮 <strong>${l}</strong> 人同按，共 <strong>${r}</strong> 轮（第 1 轮为票数最多 3 人，其余人各选 2 人）</p>
      </div>
      <span class="md-run-stone-progress" data-stone-progress>0 / ${r} 轮</span>
    </header>
    <div class="md-run-stone-rounds" role="tablist" aria-label="验身轮次" data-stone-rounds></div>
    <div class="md-run-stone-stage" data-stone-stage></div>
    <div class="md-run-stone-history" data-stone-history></div>
  </section>`}function Qt(a,o){if(!a)return"";const t=a.title||"动态搜证与世界变动记录板",r=Number(a.maxPlaces)||3,l=Number(a.maxActions)||1,d=Array.isArray(a.players)?a.players:[];return`<section class="md-run-world" data-run-world="${o}" aria-label="${s(t)}">
    <header class="md-run-world-head">
      <div>
        <h5>${s(t)}</h5>
        <p>每人限搜 <strong>${r}</strong> 地 · <strong>${l}</strong> 行动点（变动会自动同步给后续搜查者）</p>
      </div>
      <span class="md-run-world-summary" data-world-summary>已变动 0 处</span>
    </header>
    ${d.length?'<div class="md-run-world-players" role="tablist" aria-label="当前接待玩家" data-world-players></div>':""}
    <div class="md-run-world-banner" data-world-banner hidden></div>
    <div class="md-run-world-groups" data-world-groups></div>
    <article class="md-run-world-card" data-world-card></article>
    <details class="md-run-reference md-run-world-log" data-world-log>
      <summary>本场全部世界变动 <span data-world-log-count>(0)</span></summary>
      <div data-world-log-body></div>
    </details>
  </section>`}function Vt(a){if(!a)return"";const o={...Ct,...a.choices&&typeof a.choices=="object"?a.choices:{}},t=(a.inputs||[]).filter(l=>Object.hasOwn(o,l)).map(l=>{const[d,b]=o[l];return`<label>${s(d)}<select data-run-choice="${s(l)}"><option value="">请选择</option>${Object.entries(b).map(([y,A])=>`<option value="${s(y)}">${s(A)}</option>`).join("")}</select></label>`}),r=(a.notes||[]).map(([l,d])=>`<p data-run-branch="${s(l)}" hidden>${lt(d)}</p>`);return t.length||r.length?`<aside class="md-run-decision" aria-label="本场判定">${t.join("")}<div aria-live="polite">${r.join("")}</div></aside>`:""}function Yt(a,{id:o="virtual-game",title:t="虚拟游戏"}={}){const r=a.map(b=>b.split("|"));if(!r.length||r.some(b=>b.length<6||b.length>9||b.slice(0,6).some(y=>!y)||!/^\d{1,2}$/.test(b[1])))return"<p>现场流程暂时无法显示。</p>";const l=[...new Set(r.flatMap(b=>(b[8]||"").split("；").filter(ft)))],d=`《${s(t)}》现场带本`;return`<div class="md-runbook-entry" data-run-case="${s(o)}"><button type="button" data-run-open>打开现场带本 · ${r.length} 步</button>
    <dialog class="md-whiteboard-cards md-trace-workspace md-runbook" aria-label="${d}">
      <header class="md-trace-heading md-run-header"><h3>${d}</h3><div><button type="button" data-run-new>新开一场</button><button type="button" data-run-close>返回档案</button></div></header>
      <div class="md-run-position">
        <select aria-label="跳到步骤" data-run-select>${r.map(([b],y)=>`<option value="${y}">${y+1}. ${s(b)}</option>`).join("")}</select>
        <progress aria-label="带本进度" value="1" max="${r.length}"></progress>
      </div>
      ${l.length?`<details class="md-run-bgm"><summary>背景音乐 · 独立播放</summary><div class="md-run-bgm-tracks">${l.map(Bt).join("")}</div></details>`:""}
      <div class="md-run-body">
        ${r.map(([b,y,A,c,u,w,j,f,S],k)=>`<section data-run-step data-minutes="${y}"${f?` data-run-reference="${s(f)}"`:""}${k?" hidden":""}>
          <h4>${s(b)}</h4>
          ${Number(y)?`<div class="md-run-timer"><output>${y}:00</output><span role="status"></span>
            <button type="button" data-run-clock="toggle">开始</button><button type="button" data-run-clock="add">＋5 分钟</button><button type="button" data-run-clock="reset">重置</button></div>`:""}
          <dl><div class="md-run-say"><dt>对玩家说</dt><dd>${lt(A)}</dd></div></dl>
          ${Vt(Pt(f))}
          ${Qt(Dt(f),k)}
          ${Zt(Wt(f),k)}
          ${Ft(Ut(f),k)}
          ${j?Gt(j,Pt(f)?.scenes):""}
          <dl class="md-run-actions"><div><dt>DM 操作</dt><dd><ol>${c.split("；").map(M=>`<li>${lt(M)}</li>`).join("")}</ol></dd></div></dl>
          <div class="md-run-resources">
            <details class="md-run-reference md-run-material"><summary>物料与判定 <small>仅 DM 查看</small></summary><ul>${u.split("↵").map(M=>`<li>${lt(M)}</li>`).join("")}</ul></details>
            ${S&&!S.split("；").every(ft)?`<details class="md-run-reference md-run-audio"><summary>现场音频</summary>${S.split("；").filter(M=>!ft(M)).map(Bt).join("")}</details>`:""}
          </div>
          <dl class="md-run-check"><div><dt>进入下一步前</dt><dd>${lt(w)}</dd></div></dl>
        </section>`).join("")}
      </div>
      <nav class="md-run-footer" aria-label="现场步骤">
        <button type="button" data-run-prev disabled>← 上一步</button>
        <span data-run-count aria-live="polite"></span>
        <button type="button" data-run-next>下一步 →</button>
      </nav>
    </dialog></div>`}function Xt(a,o,t){const r=new Map(a.map(c=>[c,c.closest(".md-run-audio-track").querySelector("audio")])),l=new Promise((c,u)=>{const w=globalThis.indexedDB.open("atw-juben-runbook-audio",1);w.onupgradeneeded=()=>w.result.createObjectStore("tracks"),w.onsuccess=()=>c(w.result),w.onerror=()=>u(w.error),w.onblocked=()=>u(new Error("Audio storage is blocked"))}),d=async c=>{const u=await l;return new Promise((w,j)=>{const f=u.transaction("tracks").objectStore("tracks").get(c);f.onsuccess=()=>w(f.result),f.onerror=()=>j(f.error)})},b=async(c,u)=>{const w=await l;return new Promise((j,f)=>{const S=w.transaction("tracks","readwrite");S.oncomplete=j,S.onerror=()=>f(S.error),S.onabort=()=>f(S.error),S.objectStore("tracks").put(u,c)})},y=new Map,A=new MutationObserver(()=>{if(!a[0].isConnected){for(const c of r.values())c.pause(),y.has(c)&&URL.revokeObjectURL(y.get(c));l.then(c=>c.close(),()=>{}),A.disconnect()}});A.observe(a[0].ownerDocument.body,{childList:!0,subtree:!0});for(const[c,u]of r){let Q=function(R,W=R.name){if(!c.isConnected)return;u.pause(),y.has(u)&&URL.revokeObjectURL(y.get(u));const V=URL.createObjectURL(R);y.set(u,V),u.src=V,u.hidden=!1,S&&(S.hidden=!0),f.textContent=W};const w=c.dataset.runAudio,j=c.closest(".md-run-audio-track"),f=j.querySelector('[role="status"]'),S=j.querySelector("[data-run-audio-load]"),k=j.querySelector("[data-run-audio-loop]");k?.addEventListener("click",()=>{u.loop=!u.loop,k.setAttribute("aria-pressed",String(u.loop)),k.textContent=`单曲循环 · ${u.loop?"开":"关"}`});let M=0,N=!!t;async function D(R){try{await u.play(),R===M&&(f.textContent="")}catch(W){if(R!==M||W.name==="AbortError")return;W.name==="NotAllowedError"?f.textContent="音频已就绪，请点播放器里的播放键。":N&&(N=!1,S.hidden=!1,S.textContent="重试播放",f.textContent="播放未开始，请重试。")}}S&&o&&S.addEventListener("click",async()=>{const R=++M,W=S.dataset.runAudioLoad;if(N){u.src=t(W),u.hidden=!1,S.hidden=!0,f.textContent="正在连接音源…",D(R);return}S.disabled=!0,f.textContent="正在加载音频…";try{const V=await o(W);if(R!==M)return;if(V.type!=="audio/mpeg"||!V.size)throw new Error("Invalid audio");Q(V,"已加载"),c.isConnected&&D(R)}catch{R===M&&(f.textContent="音频加载失败，请重试或选择本机音源。")}finally{S.disabled=!1}}),d(w).then(R=>{R&&M===0&&Q(R)},()=>{}),c.addEventListener("change",async()=>{const R=c.files[0];if(!R)return;const W=++M;Q(R);try{await b(w,R)}catch{W===M&&(f.textContent=`${R.name}（本次可播，刷新后需重新选择）`)}}),u.addEventListener("play",()=>{f.textContent="";for(const[R,W]of r)W!==u&&ft(R.dataset.runAudio)===ft(w)&&W.pause()}),u.addEventListener("error",()=>{S&&u.currentSrc.startsWith("http")?(N=!1,S.hidden=!1,S.textContent="重试播放",f.textContent="音源连接失败，请重试。"):f.textContent="无法播放，请换用 MP3 或 M4A 文件。"})}}function $e(a,o=!1,t,r){const l=a.querySelector(".md-runbook-entry");if(!l)return;const d=l.querySelector("dialog"),b=[...d.querySelectorAll("[data-run-audio]")];b.length&&Xt(b,t,r);const y=[...d.querySelectorAll("[data-run-step]")],A=d.querySelector("[data-run-select]"),c=d.querySelector("progress"),u=d.querySelector("[data-run-count]"),w=d.querySelector("[data-run-prev]"),j=d.querySelector("[data-run-next]"),f=l.querySelector("[data-run-open]"),S=y.map(n=>({left:Number(n.dataset.minutes)*6e4,end:0,announced:!1})),k=`atw-juben-${l.dataset.runCase}-run-v1`,M=[...d.querySelectorAll("[data-run-choice]")],N=new Map;for(const n of M){const i=n.dataset.runChoice;N.has(i)||N.set(i,new Set([...n.options].map($=>$.value).filter(Boolean)))}const D=Object.fromEntries([...Object.keys(Ct),...N.keys()].map(n=>[n,""])),Q=[...d.querySelectorAll("[data-run-branch]")],R=[...d.querySelectorAll("[data-run-world]")],W=new Map,V={},tt=n=>({activePlayer:n.players?.[0]||"",selectedPlace:n.groups?.[0]?.places?.[0]?.id||"",visits:{},actionsUsed:{},exclusives:{},changes:{}});for(const n of R){const i=Number(n.dataset.runWorld),$=Dt(y[i]?.dataset.runReference||"");$&&(W.set(i,$),V[i]=tt($))}const $t=[...d.querySelectorAll("[data-run-stone]")],rt=new Map,st={},mt=n=>{const i=Number(n.totalRounds)||5;return{activeRound:0,rounds:Array.from({length:i},()=>({picker:"",members:[],locked:!1}))}};for(const n of $t){const i=Number(n.dataset.runStone),$=Wt(y[i]?.dataset.runReference||"");$&&(rt.set(i,$),st[i]=mt($))}const kt=[...d.querySelectorAll("[data-run-battle]")],pt=new Map,et={},dt=n=>({tab:"map",round:1,activePlayer:n.players?.[0]?.name||"",dead:{},flags:{},searched:{},kills:{},resolved:{}});for(const n of kt){const i=Number(n.dataset.runBattle),$=Ut(y[i]?.dataset.runReference||"");$&&(pt.set(i,$),et[i]=dt($))}let J=0;try{const n=JSON.parse(localStorage.getItem(k));for(const i of Object.keys(D)){const $=n?.choices?.[i];(N.has(i)?N.get(i).has($):Object.hasOwn(Ct[i]?.[1]||{},$))&&(D[i]=$)}if(n?.boards&&typeof n.boards=="object")for(const[i,$]of W){const e=n.boards[i];if(!e||typeof e!="object")continue;const q=tt($);typeof e.activePlayer=="string"&&(!$.players?.length||$.players.includes(e.activePlayer))&&(q.activePlayer=e.activePlayer),typeof e.selectedPlace=="string"&&(q.selectedPlace=e.selectedPlace),e.visits&&typeof e.visits=="object"&&(q.visits=e.visits),e.actionsUsed&&typeof e.actionsUsed=="object"&&(q.actionsUsed=e.actionsUsed),e.exclusives&&typeof e.exclusives=="object"&&(q.exclusives=e.exclusives),e.changes&&typeof e.changes=="object"&&(q.changes=e.changes),V[i]=q}if(n?.stones&&typeof n.stones=="object")for(const[i,$]of rt){const e=n.stones[i];if(!e||!Array.isArray(e.rounds))continue;const q=mt($);Number.isInteger(e.activeRound)&&e.activeRound>=0&&e.activeRound<q.rounds.length&&(q.activeRound=e.activeRound),q.rounds=q.rounds.map((O,B)=>{const p=e.rounds[B];return!p||typeof p!="object"?O:{picker:typeof p.picker=="string"?p.picker:"",members:Array.isArray(p.members)?p.members.filter(L=>typeof L=="string"):[],locked:!!p.locked}}),st[i]=q}if(n?.battles&&typeof n.battles=="object")for(const[i,$]of pt){const e=n.battles[i];if(!e||typeof e!="object")continue;const q=dt($);(e.tab==="map"||e.tab==="combat")&&(q.tab=e.tab),Number.isInteger(e.round)&&e.round>=1&&(q.round=e.round),typeof e.activePlayer=="string"&&$.players.some(O=>O.name===e.activePlayer)&&(q.activePlayer=e.activePlayer),e.dead&&typeof e.dead=="object"&&(q.dead=e.dead),e.flags&&typeof e.flags=="object"&&(q.flags=e.flags),e.searched&&typeof e.searched=="object"&&(q.searched=e.searched),e.kills&&typeof e.kills=="object"&&(q.kills=e.kills),e.resolved&&typeof e.resolved=="object"&&(q.resolved=e.resolved),et[i]=q}Array.isArray(n?.clocks)&&n.clocks.length===S.length&&(n.clocks.forEach((i,$)=>{Number(y[$].dataset.minutes)&&Number.isFinite(i?.left)&&i.left>=0&&Number.isFinite(i.end)&&i.end>=0&&(S[$]=i)}),Number.isInteger(n.index)&&n.index>=0&&n.index<y.length&&(J=n.index))}catch{}let yt=0;const z=()=>{try{localStorage.setItem(k,JSON.stringify({clocks:S,index:J,choices:D,boards:V,stones:st,battles:et}))}catch{}};function ut(n){const i=R.find(v=>Number(v.dataset.runWorld)===n),$=W.get(n),e=V[n];if(!i||!$||!e)return;const q=Number($.maxPlaces)||3,O=Number($.maxActions)||1,B=$.groups.flatMap(v=>v.places||[]),p=new Map(B.map(v=>[v.id,v]));!p.has(e.selectedPlace)&&B[0]&&(e.selectedPlace=B[0].id);const L=e.activePlayer||"",G=Array.isArray(e.visits[L])?e.visits[L]:[],X=Number(e.actionsUsed[L])||0,P=B.filter(v=>Array.isArray(e.changes[v.id])&&e.changes[v.id].length>0),F=i.querySelector("[data-world-summary]");F&&(F.textContent=P.length?`已变动 ${P.length} 处`:"尚无世界变动",F.classList.toggle("is-dirty",P.length>0));const I=i.querySelector("[data-world-players]");I&&Array.isArray($.players)&&(I.innerHTML=$.players.map(v=>{const x=Array.isArray(e.visits[v])?e.visits[v].length:0,H=Number(e.actionsUsed[v])||0,_=x>=q,Y=v===L;return`<button type="button" role="tab" aria-selected="${Y}" class="md-run-world-player${Y?" is-active":""}${_?" is-done":""}" data-world-player="${s(v)}">
          <strong>${s(v)}</strong>
          <span>${x}/${q}地 · ${H}/${O}点</span>
        </button>`}).join(""));const T=i.querySelector("[data-world-banner]");if(T){const v=B.filter(x=>x.exclusive?.player===L);v.length?(T.hidden=!1,T.innerHTML=v.map(x=>{const H=!!e.exclusives[x.id];return`<div class="md-run-world-exclusive-tip${H?" is-given":""}">
            <span>${H?"✓ 已发":"🔴 必给专属"}：<strong>${s(x.exclusive.label)}</strong>（地点：${s(x.name)}）— ${s(x.exclusive.note||"")}</span>
            <button type="button" data-world-jump="${s(x.id)}">查看地点</button>
          </div>`}).join("")):(T.hidden=!0,T.innerHTML="")}const U=i.querySelector("[data-world-groups]");U&&(U.innerHTML=$.groups.map(v=>`<div class="md-run-world-group">
        <h6>${s(v.name)}${v.note?` <small>${s(v.note)}</small>`:""}</h6>
        <div class="md-run-world-grid">${(v.places||[]).map(x=>{const H=G.includes(x.id),_=Object.values(e.visits).filter(E=>Array.isArray(E)&&E.includes(x.id)).length,Y=Array.isArray(e.changes[x.id])?e.changes[x.id].length:0,at=x.id===e.selectedPlace,Z=x.exclusive?.player===L&&!e.exclusives[x.id],bt=[Y?`<em class="is-changed">改${Y}</em>`:"",x.action?'<em class="is-action" title="含耗行动点暗格">⚡</em>':"",x.exclusive?`<em class="is-exclusive${Z?" is-pulse":""}" title="角色专属">★</em>`:"",_?`<em class="is-visited">${_}</em>`:""].join("");return`<button type="button" class="md-run-world-place${at?" is-selected":""}${H?" is-mine":""}${Y?" has-change":""}" data-world-place="${s(x.id)}">
            <span>${s(x.name)}</span>${bt?`<span class="md-run-world-badges">${bt}</span>`:""}
          </button>`}).join("")}</div>
      </div>`).join(""));const g=i.querySelector("[data-world-card]"),h=p.get(e.selectedPlace);if(g&&h){const v=G.includes(h.id),x=Object.entries(e.visits).filter(([,Z])=>Array.isArray(Z)&&Z.includes(h.id)).map(([Z])=>Z),H=Array.isArray(e.changes[h.id])?e.changes[h.id]:[],_=h.exclusive,Y=!!e.exclusives[h.id],at=Array.isArray(h.quick)?h.quick:["现场被清理/破坏","伪造并放置了新物品"];g.innerHTML=`<header class="md-run-world-card-head">
          <div>
            <h6>${s(h.name)}</h6>
            <small>${x.length?`已来过：${s(x.join("、"))}`:"尚无玩家搜查过此地"}</small>
          </div>
          ${L?`<button type="button" class="md-run-world-visit-btn${v?" is-active":""}" data-world-toggle-visit="${s(h.id)}">${v?`✓ ${s(L)}已搜（点此撤回）`:`＋ 记${s(L)}搜此地（${G.length}/${q}）`}</button>`:""}
        </header>
        <div class="md-run-world-tell">
          <strong>原状口述（照念给玩家）</strong>
          <p>${lt(h.text||"")}</p>
        </div>
        ${h.action?`<div class="md-run-world-secret">
          <div class="md-run-world-secret-head">
            <strong>⚡ 暗格 / 深入调查（需消耗 1 行动点）</strong>
            ${L?`<button type="button" data-world-use-action="${s(h.id)}">${X>=O?`${s(L)}行动点已用（${X}/${O}）`:`记${s(L)}耗 1 点开暗格`}</button>`:""}
          </div>
          <p>${lt(h.action)}</p>
        </div>`:""}
        ${_?`<div class="md-run-world-exclusive${_.player===L?" is-match":""}">
          <div>
            <strong>★ 专属线索（仅 ${s(_.player)} 可拿 · 不耗行动点）</strong>
            <p>【${s(_.label)}】${s(_.note||"")}</p>
          </div>
          <button type="button" data-world-toggle-exclusive="${s(h.id)}">${Y?"✓ 已发放（点此撤回）":`标记已发给${s(_.player)}`}</button>
        </div>`:""}
        <div class="md-run-world-changes">
          <strong>🔴 本场世界变动（后来者必读）</strong>
          ${H.length?`<ol>${H.map((Z,bt)=>`<li>
            <span><strong>${s(Z.by||"玩家")}</strong>${Z.cost?"（耗点）":""}：${s(Z.note)}</span>
            <button type="button" aria-label="删除此条变动" data-world-del-change="${s(h.id)}:${bt}">删</button>
          </li>`).join("")}</ol>`:'<p class="md-run-world-empty">目前保持原状，尚无玩家改动此地。</p>'}
          <div class="md-run-world-quick">${at.map(Z=>`<button type="button" data-world-quick="${s(Z)}">＋ ${s(Z)}</button>`).join("")}</div>
          <div class="md-run-world-form">
            <input type="text" data-world-input placeholder="输入${s(L||"玩家")}对此地的更改/毁坏/移尸/伪造内容…" />
            <div class="md-run-world-form-actions">
              <label><input type="checkbox" data-world-cost ${X<O?"checked":""} /> 记消耗 1 行动点</label>
              <button type="button" data-world-add-change="${s(h.id)}">记录变动</button>
            </div>
          </div>
        </div>`}const m=i.querySelector("[data-world-log-count]"),C=i.querySelector("[data-world-log-body]");if(m&&C){const v=P.reduce((x,H)=>x+e.changes[H.id].length,0);m.textContent=`(${v})`,v?C.innerHTML=`<ul class="md-run-world-log-list">${P.flatMap(x=>e.changes[x.id].map(H=>`<li>
          <button type="button" data-world-jump="${s(x.id)}">${s(x.name)}</button>
          <span><strong>${s(H.by||"玩家")}</strong>：${s(H.note)}</span>
        </li>`)).join("")}</ul>`:C.innerHTML='<p class="md-run-world-empty">全城尚无玩家制造世界变动。</p>'}}function Et(){for(const n of W.keys())ut(n)}function St(n,i){const $=new Map(n.players.map(L=>[L.name,L])),e=i.map(L=>$.get(L)).filter(Boolean),q=e.filter(L=>L.role==="good").length,O=e.length-q,B=q>O,p=B?n.goodResult||{color:"green",title:"🟢 青绿光",desc:"好人多于凶手"}:n.badResult||{color:"red",title:"🔴 血红光",desc:"凶手多于好人"};return{detail:e,goodCount:q,badCount:O,isGood:B,res:p}}function gt(n){const i=$t.find(g=>Number(g.dataset.runStone)===n),$=rt.get(n),e=st[n];if(!i||!$||!e)return;const q=Number($.groupSize)||3,O=e.rounds.length,B=e.rounds.filter(g=>g.locked).length,p=i.querySelector("[data-stone-progress]");p&&(p.textContent=`${B} / ${O} 轮已完成`);const L=e.rounds[0]?.members||[],G=L.length===q?$.players.map(g=>g.name).filter(g=>!L.includes(g)):[],X=new Set(e.rounds.slice(1).map(g=>g.picker).filter(Boolean)),P=i.querySelector("[data-stone-rounds]");P&&(P.innerHTML=e.rounds.map((g,h)=>{const m=h===e.activeRound;let C="待选",v="";if(g.members.length===q){const H=St($,g.members);C=g.locked?H.isGood?"🟢绿":"🔴红":H.isGood?"绿?":"红?",v=H.isGood?" is-green":" is-red"}const x=h===0?"统票3人":g.picker?`${g.picker}选`:"待定发起";return`<button type="button" role="tab" aria-selected="${m}" class="md-run-stone-tab${m?" is-active":""}${g.locked?" is-locked":""}${v}" data-stone-round="${h}">
          <strong>第${h+1}轮</strong>
          <span>${s(x)} · ${C}</span>
        </button>`}).join(""));const F=e.activeRound,I=e.rounds[F],T=i.querySelector("[data-stone-stage]");if(T&&I){const g=F>0,h=I.members.length===q?St($,I.members):null,m=g?`<div class="md-run-stone-pickers">
        <strong>① 本轮发起人（从非首轮的 4 人中选 1 人，自动入组）</strong>
        ${G.length?`<div class="md-run-stone-chips">${G.map(x=>{const H=I.picker===x,_=!H&&X.has(x);return`<button type="button" class="md-run-stone-chip${H?" is-selected":""}${_?" is-used":""}" data-stone-picker="${s(x)}">${s(x)}${_?"（已选过）":""}</button>`}).join("")}</div>`:'<p class="md-run-stone-hint">请先在第 1 轮选出统票最多的 3 人，系统会自动列出剩余 4 位可选人者。</p>'}
      </div>`:"",C=F===0?`点选投凶票数最多的 ${q} 人（已选 ${I.members.length}/${q}）`:I.picker?`② ${I.picker} 挑选 2 名同伴同摸（已选 ${I.members.length}/${q}）`:`② 点选本轮参与摸石的 ${q} 人（已选 ${I.members.length}/${q}）`,v=h?`<div class="md-run-stone-result is-${s(h.res.color)}">
        <div class="md-run-stone-signal">
          <strong>${s(h.res.title)}</strong>
          <span>${s(h.res.desc)}（好人 ${h.goodCount} · 凶手 ${h.badCount}）</span>
        </div>
        <ul class="md-run-stone-breakdown">${h.detail.map(x=>`<li class="is-${s(x.role)}"><strong>${s(x.name)}</strong><span>${s(x.tag||(x.role==="good"?"好人":"凶手"))}</span></li>`).join("")}</ul>
        <div class="md-run-stone-actions">
          <button type="button" class="md-run-stone-lock" data-stone-lock>${I.locked?"✓ 本轮已锁定（点此解锁重选）":`锁定第 ${F+1} 轮${F+1<O?"并进入下一轮 →":"（完成全部验身）"}`}</button>
          <button type="button" data-stone-clear>清空本轮</button>
        </div>
      </div>`:`<div class="md-run-stone-result is-pending">
        <span>还差 <strong>${Math.max(0,q-I.members.length)}</strong> 人即可自动判定光色（严禁让玩家看到手机屏幕）</span>
        ${I.members.length?'<button type="button" data-stone-clear>清空本轮</button>':""}
      </div>`;T.innerHTML=`${m}
        <div class="md-run-stone-members">
          <strong>${s(C)}</strong>
          <div class="md-run-stone-grid">${$.players.map(x=>{const H=I.members.includes(x.name),_=g&&I.picker===x.name,Y=!H&&I.members.length>=q;return`<button type="button" class="md-run-stone-person is-${s(x.role)}${H?" is-selected":""}" data-stone-member="${s(x.name)}"${Y?" disabled":""}>
              <strong>${s(x.name)}${_?" · 发起":""}</strong>
              <span>${s(x.tag||(x.role==="good"?"好人":"凶手"))}</span>
            </button>`}).join("")}</div>
        </div>
        ${v}`}const U=i.querySelector("[data-stone-history]");if(U){const g=e.rounds.map((h,m)=>({r:h,i:m})).filter(({r:h})=>h.members.length===q);g.length?U.innerHTML=`<div class="md-run-stone-log">
          <strong>五轮验身记录</strong>
          <ol>${g.map(({r:h,i:m})=>{const C=St($,h.members),v=m===0?"统票3人":h.picker?`${h.picker}发起`:`第${m+1}轮`;return`<li class="is-${s(C.res.color)}">
              <button type="button" data-stone-round="${m}">第${m+1}轮</button>
              <span>${s(v)}：${s(h.members.join("、"))}</span>
              <strong>${C.isGood?"🟢 青绿":"🔴 血红"}（${C.goodCount}好${C.badCount}凶）</strong>
            </li>`}).join("")}</ol>
        </div>`:U.innerHTML=""}}function Lt(){for(const n of rt.keys())gt(n)}function ot(n){const i=kt.find(m=>Number(m.dataset.runBattle)===n),$=pt.get(n),e=et[n];if(!i||!$||!e)return;const q=$.players.filter(m=>!e.dead[m.name]),O=$.players.find(m=>m.name===e.activePlayer)||$.players[0],B=!!O?.halfPrice,p=$.cells.flatMap(m=>[{key:`${m.id}:top`,loc:m.name,layer:"上层",...m.top},{key:`${m.id}:bot`,loc:m.name,layer:"下层",...m.bot}]),L=p.filter(m=>m.kind==="item"),G=L.filter(m=>!e.searched[m.key]).length,X=p.filter(m=>e.searched[m.key]).length,P=i.querySelector("[data-battle-sub]");P&&(P.textContent=q.length<=2?`⚠️ 存活仅剩 ${q.length} 人，已达终局条件，可结束本轮进入灵石结局！`:G===0?"⚠️ 宝箱物品已全部搜空！即日起停止搜宝，仅进行报杀结算。":`固定顺序不可倒序 · 当前第 ${e.round} 时辰`);const F=i.querySelector("[data-battle-pills]");F&&(F.innerHTML=`<span class="md-run-battle-pill${q.length<=2?" is-warn":""}">存活 ${q.length}/${$.players.length}</span>
        <span class="md-run-battle-pill${G===0?" is-warn":""}">剩宝 ${G}/${L.length}</span>
        <span class="md-run-battle-pill">已搜 ${X}/${p.length}</span>`);const I=i.querySelector("[data-battle-flags]");if(I){const m=Array.isArray($.flags)?$.flags:[];I.innerHTML=m.map(C=>{const v=!!e.flags[C.id];return`<button type="button" class="md-run-battle-flag${v?" is-done":""}" data-battle-flag="${s(C.id)}">${v?"✓ ":"☐ "}${s(C.label)}</button>`}).join("")}const T=i.querySelector("[data-battle-roster]");T&&(T.innerHTML=$.players.map((m,C)=>{const v=!!e.dead[m.name];return`<div class="md-run-battle-player${m.name===e.activePlayer?" is-active":""}${v?" is-dead":""}">
          <button type="button" class="md-run-battle-pselect" data-battle-player="${s(m.name)}">
            <strong>${C+1}. ${s(m.name)}${v?" ☠":""}</strong>
            <span>${s(m.skill||"无技能")}</span>
          </button>
          <button type="button" class="md-run-battle-pdead" data-battle-dead="${s(m.name)}" title="切换存活/阵亡">${v?"复活":"阵亡"}</button>
        </div>`}).join(""));for(const m of i.querySelectorAll("[data-battle-tab]")){const C=m.dataset.battleTab===e.tab;m.setAttribute("aria-selected",String(C)),m.classList.toggle("is-active",C)}const U=i.querySelector("[data-battle-panel]");if(U)if(e.tab==="map"){const m=(C,v,x,H)=>{const _=`${C}:${v}`,Y=e.searched[_],at=Number(H.price)||0,Z=at?B?`${Math.round(at/2)}两(半价)`:`${at}两`:"";return`<button type="button" class="md-run-battle-slot is-${s(H.kind||"coin")}${Y?" is-taken":""}" data-battle-slot="${s(_)}">
            <span class="md-run-battle-slot-top"><em>${x}</em><strong>${s(H.name)}</strong></span>
            <span class="md-run-battle-slot-sub">${Y?`✓ ${s(Y)}已搜`:Z||"直接领银"}</span>
          </button>`};U.innerHTML=`<div class="md-run-battle-map-bar">
            <span>当前接待：<strong>${s(O?.name||"")}</strong>${B?' <mark class="md-run-highlight is-gate">开箱半价已自动折算</mark>':""}${O?.searches===2?' <mark class="md-run-highlight is-number">每轮可搜 2 地</mark>':""}</span>
          </div>
          <div class="md-run-battle-grid">${$.cells.map(C=>`<div class="md-run-battle-cell">
            <h6>${s(C.name)}</h6>
            <div class="md-run-battle-layers">
              ${m(C.id,"top","上",C.top)}
              ${m(C.id,"bot","下",C.bot)}
            </div>
          </div>`).join("")}</div>`}else{const m=String(e.round),C=Array.isArray(e.kills[m])?e.kills[m]:[],v=Array.isArray($.weapons)?$.weapons:[],x=new Map(v.map(E=>[E.name,E])),H=[],_=new Map,Y=new Map,at=new Map;for(const E of C){_.has(E.weapon)&&_.get(E.weapon)!==E.killer?H.push(`⚠️ 【${E.weapon}】在本时辰被 ${_.get(E.weapon)} 与 ${E.killer} 重复使用（严禁同轮传用）！`):_.set(E.weapon,E.killer),Y.set(E.killer,(Y.get(E.killer)||0)+1);const nt=`${E.killer}->${E.target}`;at.set(nt,(at.get(nt)||0)+1)}for(const[E,nt]of Y){const it=$.players.find(jt=>jt.name===E),ct=Number(it?.maxKills)||1;nt>ct&&H.push(`⚠️ ${E} 本时辰已报杀 ${nt} 次（上限 ${ct} 次）！`)}for(const[E,nt]of at)if(nt>1){const[it,ct]=E.split("->");H.push(`⚠️ ${it} 同轮重复击杀 ${ct}（不可同杀 1 人）！`)}const Z=new Map;for(const E of C){const it=x.get(E.weapon)?.severity||"致伤";Z.has(E.target)||Z.set(E.target,[]),Z.get(E.target).push(it)}const bt=Z.size?`<ul class="md-run-battle-announce-list">${[...Z.entries()].map(([E,nt])=>{const it=`${m}:${E}`,ct=e.resolved[it]||"",jt=nt.map(zt=>zt==="致命"?"【致命】需免死防具":"【致伤】需防伤防具").join(" ＋ ");return`<li class="${ct?`is-${ct}`:""}">
                <div>
                  <strong>${s(E)}</strong> 受到 <em>${s(jt)}</em>
                  ${ct==="blocked"?" <small>（已验防具并收回）</small>":ct==="killed"?" <small>（无防具已阵亡 · 收全卡）</small>":""}
                </div>
                <div class="md-run-battle-resolve-btns">
                  <button type="button" data-battle-resolve="${s(E)}:blocked">✓ 防具抵挡</button>
                  <button type="button" data-battle-resolve="${s(E)}:killed">☠ 标记阵亡</button>
                </div>
              </li>`}).join("")}</ul>`:'<p class="md-run-world-empty">本时辰暂无报杀记录。</p>';U.innerHTML=`<div class="md-run-battle-round-bar">
            <strong>第 ${e.round} 时辰 · 杀人报备（仅 DM 可见）</strong>
            <div>
              ${e.round>1?'<button type="button" data-battle-round-step="-1">← 上一时辰</button>':""}
              <button type="button" data-battle-round-step="1">进入第 ${e.round+1} 时辰 →</button>
            </div>
          </div>
          <div class="md-run-battle-form">
            <label>报杀人<select data-battle-killer>${$.players.map(E=>`<option value="${s(E.name)}"${E.name===e.activePlayer?" selected":""}>${s(E.name)}${e.dead[E.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <label>使用武器<select data-battle-weapon>${v.map(E=>`<option value="${s(E.name)}">${s(E.name)}（${s(E.severity)}）</option>`).join("")}</select></label>
            <label>被杀目标<select data-battle-target>${$.players.map(E=>`<option value="${s(E.name)}"${E.name!==e.activePlayer&&!e.dead[E.name],""}>${s(E.name)}${e.dead[E.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <button type="button" class="md-run-battle-add-kill" data-battle-add-kill>＋ 记录报杀</button>
          </div>
          ${H.length?`<div class="md-run-battle-warnings">${H.map(E=>`<p>${s(E)}</p>`).join("")}</div>`:""}
          <div class="md-run-battle-kill-list">
            <strong>秘密报备明细（含武器名 · 严禁朗读武器名）</strong>
            ${C.length?`<ol>${C.map((E,nt)=>{const it=x.get(E.weapon)?.severity||"";return`<li><span><strong>${s(E.killer)}</strong> 用 <em>${s(E.weapon)}</em>（${s(it)}）杀 <strong>${s(E.target)}</strong></span><button type="button" data-battle-del-kill="${nt}">删</button></li>`}).join("")}</ol>`:'<p class="md-run-world-empty">尚未录入本时辰报杀。</p>'}
          </div>
          <div class="md-run-battle-announce">
            <strong>📢 公开宣读稿（已隐藏武器名 · 宣读前禁临时交易）</strong>
            ${bt}
          </div>`}const g=i.querySelector("[data-battle-history-count]"),h=i.querySelector("[data-battle-history-body]");if(g&&h){const m=Object.entries(e.kills).filter(([,v])=>Array.isArray(v)&&v.length>0).sort((v,x)=>Number(v[0])-Number(x[0])),C=m.reduce((v,[,x])=>v+x.length,0);g.textContent=`(${C})`,h.innerHTML=m.length?`<ul class="md-run-world-log-list">${m.map(([v,x])=>`<li>
            <strong>第${s(v)}时辰</strong>
            <span>${s(x.map(H=>`${H.killer}→${H.target}(${H.weapon})`).join("；"))}</span>
          </li>`).join("")}</ul>`:'<p class="md-run-world-empty">尚无报杀记录。</p>'}}function Nt(){for(const n of pt.keys())ot(n)}function At(){for(const n of M)n.value=D[n.dataset.runChoice];for(const n of Q)n.hidden=!n.dataset.runBranch.split(" ").every(i=>{const[$,e]=i.split("=");return D[$]===e})}function ht(){for(const[n,i]of S.entries()){const $=y[n].querySelector(".md-run-timer");if(!$)continue;i.end&&(i.left=Math.max(0,i.end-Date.now()),i.left||(i.end=0,i.announced=!0,z()));const e=Math.ceil(i.left/1e3);$.querySelector("output").textContent=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`;const q=$.querySelector('[role="status"]'),O=i.announced?"时间到，可结束公聊或加时。":"";q.textContent!==O&&(q.textContent=O);const B=$.querySelector('[data-run-clock="toggle"]');B.textContent=i.end?"暂停":"开始",B.disabled=!i.left&&!i.end}}function vt(n){if(!Number.isInteger(n)||n<0||n>=y.length)return;const i=S[J];n!==J&&i.end&&(i.left=Math.max(0,i.end-Date.now()),i.end=0,i.announced=i.left===0),y.forEach(($,e)=>{$.hidden=e!==n}),J=n,A.value=String(J),c.value=J+1,u.textContent=`${J+1} / ${y.length}`,w.disabled=J===0,j.disabled=J===y.length-1,d.querySelector(".md-run-body").scrollTop=0,z(),ht()}const Mt=()=>{d.open||(d.showModal(),ht(),yt=setInterval(()=>{if(!d.isConnected){clearInterval(yt);return}ht()},250))};f.addEventListener("click",Mt),d.querySelector("[data-run-close]").addEventListener("click",()=>d.close()),d.querySelector("[data-run-new]").addEventListener("click",()=>{if(window.confirm("新开一场会重置本场步骤、计时和已选选项。继续吗？")){for(const n of Object.keys(D))D[n]="";for(const n of d.querySelectorAll("audio"))n.pause(),n.readyState&&(n.currentTime=0);y.forEach((n,i)=>{S[i]={left:Number(n.dataset.minutes)*6e4,end:0,announced:!1}});for(const[n,i]of W)V[n]=tt(i);for(const[n,i]of rt)st[n]=mt(i);for(const[n,i]of pt)et[n]=dt(i);At(),Et(),Lt(),Nt(),vt(0)}}),d.addEventListener("close",()=>{clearInterval(yt),f.focus({preventScroll:!0})}),w.addEventListener("click",()=>vt(J-1)),j.addEventListener("click",()=>vt(J+1)),A.addEventListener("change",()=>vt(Number(A.value)));for(const n of M)n.addEventListener("change",()=>{D[n.dataset.runChoice]=n.value,At(),z()});d.addEventListener("click",n=>{const i=n.target.closest("[data-run-battle]");if(i){const B=Number(i.dataset.runBattle),p=et[B];if(p){const L=n.target.closest("[data-battle-flag]");if(L){const g=L.dataset.battleFlag;p.flags[g]=!p.flags[g],z(),ot(B);return}const G=n.target.closest("[data-battle-player]");if(G){p.activePlayer=G.dataset.battlePlayer,z(),ot(B);return}const X=n.target.closest("[data-battle-dead]");if(X){const g=X.dataset.battleDead;p.dead[g]=!p.dead[g],z(),ot(B);return}const P=n.target.closest("[data-battle-tab]");if(P){p.tab=P.dataset.battleTab,z(),ot(B);return}const F=n.target.closest("[data-battle-slot]");if(F){const g=F.dataset.battleSlot;p.searched[g]?delete p.searched[g]:p.searched[g]=p.activePlayer||"已搜",z(),ot(B);return}const I=n.target.closest("[data-battle-round-step]");if(I){const g=Number(I.dataset.battleRoundStep);p.round=Math.max(1,p.round+g),z(),ot(B);return}if(n.target.closest("[data-battle-add-kill]")){const g=i.querySelector("[data-battle-killer]")?.value,h=i.querySelector("[data-battle-weapon]")?.value,m=i.querySelector("[data-battle-target]")?.value;if(g&&h&&m){const C=String(p.round),v=Array.isArray(p.kills[C])?[...p.kills[C]]:[];v.push({killer:g,weapon:h,target:m}),p.kills[C]=v,z(),ot(B)}return}const T=n.target.closest("[data-battle-del-kill]");if(T){const g=Number(T.dataset.battleDelKill),h=String(p.round),m=Array.isArray(p.kills[h])?[...p.kills[h]]:[];Number.isInteger(g)&&g>=0&&g<m.length&&(m.splice(g,1),p.kills[h]=m,z(),ot(B));return}const U=n.target.closest("[data-battle-resolve]");if(U){const[g,h]=U.dataset.battleResolve.split(":"),m=`${p.round}:${g}`;p.resolved[m]===h?(delete p.resolved[m],h==="killed"&&(p.dead[g]=!1)):(p.resolved[m]=h,h==="killed"&&(p.dead[g]=!0)),z(),ot(B);return}}}const $=n.target.closest("[data-run-stone]");if($){const B=Number($.dataset.runStone),p=rt.get(B),L=st[B];if(p&&L){const G=Number(p.groupSize)||3,X=n.target.closest("[data-stone-round]");if(X){const T=Number(X.dataset.stoneRound);Number.isInteger(T)&&T>=0&&T<L.rounds.length&&(L.activeRound=T,z(),gt(B));return}const P=L.rounds[L.activeRound],F=n.target.closest("[data-stone-picker]");if(F&&P&&L.activeRound>0){const T=F.dataset.stonePicker;if(P.picker!==T){const U=P.picker;P.picker=T;const g=P.members.filter(h=>h!==U&&h!==T);P.members=[T,...g].slice(0,G),P.locked=!1,z(),gt(B)}return}const I=n.target.closest("[data-stone-member]");if(I&&P){const T=I.dataset.stoneMember,U=P.members.indexOf(T);if(U>=0){if(L.activeRound>0&&P.picker===T)return;P.members.splice(U,1),P.locked=!1}else P.members.length<G&&(P.members.push(T),P.locked=!1);z(),gt(B);return}if(n.target.closest("[data-stone-clear]")&&P){P.members=L.activeRound>0&&P.picker?[P.picker]:[],P.locked=!1,z(),gt(B);return}if(n.target.closest("[data-stone-lock]")&&P&&P.members.length===G){if(P.locked=!P.locked,P.locked&&L.activeRound+1<L.rounds.length){const T=L.activeRound+1,U=L.rounds[T];if(!U.picker){const g=L.rounds[0]?.members||[],h=new Set(L.rounds.slice(1).map(C=>C.picker).filter(Boolean)),m=p.players.map(C=>C.name).find(C=>!g.includes(C)&&!h.has(C));m&&(U.picker=m,U.members.includes(m)||(U.members=[m]))}L.activeRound=T}z(),gt(B);return}}}const e=n.target.closest("[data-run-world]");if(e){const B=Number(e.dataset.runWorld),p=V[B];if(p){const L=n.target.closest("[data-world-player]");if(L){p.activePlayer=L.dataset.worldPlayer,z(),ut(B);return}const G=n.target.closest("[data-world-place], [data-world-jump]");if(G){p.selectedPlace=G.dataset.worldPlace||G.dataset.worldJump,z(),ut(B),e.querySelector("[data-world-card]")?.scrollIntoView({behavior:"smooth",block:"nearest"});return}const X=n.target.closest("[data-world-toggle-visit]");if(X&&p.activePlayer){const g=X.dataset.worldToggleVisit,h=Array.isArray(p.visits[p.activePlayer])?[...p.visits[p.activePlayer]]:[],m=h.indexOf(g);m>=0?h.splice(m,1):h.push(g),p.visits[p.activePlayer]=h,z(),ut(B);return}if(n.target.closest("[data-world-use-action]")&&p.activePlayer){const g=Number(p.actionsUsed[p.activePlayer])||0;p.actionsUsed[p.activePlayer]=g?0:1,z(),ut(B);return}const F=n.target.closest("[data-world-toggle-exclusive]");if(F){const g=F.dataset.worldToggleExclusive;p.exclusives[g]=!p.exclusives[g],z(),ut(B);return}const I=n.target.closest("[data-world-quick]");if(I){const g=e.querySelector("[data-world-input]");g&&(g.value=g.value?`${g.value}；${I.dataset.worldQuick}`:I.dataset.worldQuick,g.focus());return}const T=n.target.closest("[data-world-add-change]");if(T){const g=T.dataset.worldAddChange,h=e.querySelector("[data-world-input]"),m=e.querySelector("[data-world-cost]"),C=h?.value.trim();if(!C){h?.focus();return}const v=!!m?.checked,x=Array.isArray(p.changes[g])?[...p.changes[g]]:[];x.push({by:p.activePlayer||"玩家",note:C,cost:v}),p.changes[g]=x,v&&p.activePlayer&&(p.actionsUsed[p.activePlayer]=(Number(p.actionsUsed[p.activePlayer])||0)+1),z(),ut(B);return}const U=n.target.closest("[data-world-del-change]");if(U){const[g,h]=U.dataset.worldDelChange.split(":"),m=Number(h),C=Array.isArray(p.changes[g])?[...p.changes[g]]:[];if(Number.isInteger(m)&&m>=0&&m<C.length){const[v]=C.splice(m,1);p.changes[g]=C,v?.cost&&v.by&&Number(p.actionsUsed[v.by])>0&&(p.actionsUsed[v.by]-=1),z(),ut(B)}return}}}const q=n.target.closest("[data-run-clock]")?.dataset.runClock;if(!q)return;ht();const O=S[J];q==="toggle"&&(O.end=O.end?0:O.left?Date.now()+O.left:0),q==="add"&&(O.end?O.end+=3e5:O.left+=3e5,O.announced=!1),q==="reset"&&(O.left=Number(y[J].dataset.minutes)*6e4,O.end=0,O.announced=!1),z(),ht()}),d.addEventListener("keydown",n=>{if(n.key!=="Enter")return;const i=n.target.closest("[data-world-input]");i&&(n.preventDefault(),i.closest(".md-run-world-changes")?.querySelector("[data-world-add-change]")?.click())}),At(),Et(),Lt(),Nt(),vt(J),o&&Mt()}function ye(a,o,{includeLive:t=!0}={}){const r=a.querySelectorAll("[data-run-step]"),l=o.find(({deck:c})=>c.classList.contains("md-case-workspace"))?.slides,d=o.find(({deck:c})=>!c.classList.contains("md-case-workspace"))?.slides;if(!r.length)return;const b=a.ownerDocument;function y(c,u,w){const j=b.createElement("details");j.className="md-run-reference";const f=b.createElement("summary");f.textContent=u,j.append(f),j.addEventListener("toggle",()=>{j.open&&j.children.length===1&&w(j)}),(c.querySelector(".md-run-resources")||c).append(j)}function A(c,u){const w=c.querySelector("img")?.cloneNode();w&&u.append(w)}for(const c of r){if(!c.dataset.runReference)continue;let u;try{u=JSON.parse(c.dataset.runReference)}catch{continue}if(!u||typeof u!="object")continue;const{live:w,layout:j,boardStep:f,caseIndices:S}=u;if(t&&Array.isArray(w)&&w.length===2&&w.every(k=>typeof k=="string")){const[k,M]=w,N=b.createElement("aside");N.className="md-run-live";const D=b.createElement("h5");D.textContent="现场整理与更新白板";const Q=b.createElement("strong");Q.textContent=k;const R=b.createElement("p");if(R.textContent=M,N.append(D,Q,R),Array.isArray(j)){const W=b.createElement("ul");W.className="md-run-layout";for(const V of j){const tt=b.createElement("li");tt.textContent=V,W.append(tt)}N.append(W)}(c.querySelector(".md-run-resources")||c.querySelector("dl")).before(N)}Number.isInteger(f)&&d?.[f-1]&&y(c,`本步白板 · 第 ${f} 笔`,k=>{const M=d[f-1];A(M,k);const N=b.createElement("p");N.textContent=M.querySelectorAll("dd")[1].textContent,k.append(N)}),!(!Array.isArray(S)||!S.length||!S.every(k=>Number.isInteger(k)&&l?.[k]))&&y(c,`本重案件卡 · ${S.length} 张`,k=>{const M=b.createElement("select");M.setAttribute("aria-label","选择本重案件");const N=b.createElement("div");for(const Q of S){const R=b.createElement("option");R.value=String(Q),R.textContent=l[Q].querySelector("h4").textContent,M.append(R)}const D=()=>{const Q=l[Number(M.value)];N.replaceChildren(),A(Q,N);const R=Q.querySelector(".md-trace-notes").cloneNode(!0);R.className="md-run-case-notes",R.removeAttribute("tabindex"),R.removeAttribute("aria-label"),R.querySelector(".md-linked-board")?.remove(),N.append(R)};M.addEventListener("change",D),k.append(M,N),D()})}}const te=[{id:"A",x:24,y:80,w:700,h:430,title:"A · 林家主干与旧案人",note:"血缘、婚姻、恋人三条支线，先画这一块"},{id:"B",x:744,y:80,w:632,h:430,title:"B · 制药、江家、温家、于家",note:"外姓姻亲与共事关系，第二轮补"},{id:"C",x:24,y:530,w:700,h:236,title:"C · 2015.08.15 七名死者",note:"按现场与死亡时间分三组，别按亲疏分组"},{id:"D",x:744,y:530,w:632,h:236,title:"D · 2020 六席与四重改写",note:"席位只有六个，徐光由 DM 扮演"}],Rt={kin:{cls:"rg-l-kin",dash:"",note:"亲缘（实线）"},marriage:{cls:"rg-l-marriage",dash:"",note:"婚姻（双线）"},lover:{cls:"rg-l-lover",dash:"6 5",note:"恋人（细虚线）"},affair:{cls:"rg-l-affair",dash:"4 4",note:"秘密关系（赤虚线）"},work:{cls:"rg-l-work",dash:"1 4",note:"从属 / 共事（点线）"},kill:{cls:"rg-l-kill",dash:"",note:"杀害（红箭头）"}},ee=[{value:0,label:"开场"},{value:1,label:"第一重"},{value:2,label:"第二重"},{value:3,label:"第三重"}];let Ht=0;function K(a){return s(String(a??""))}function se(a){return a.w??112}function ne(a,o,t=0){if(!t)return`M ${a.x} ${a.y} L ${o.x} ${o.y}`;const r=o.x-a.x,l=o.y-a.y,d=Math.hypot(r,l)||1,b=(a.x+o.x)/2,y=(a.y+o.y)/2,A=-l/d,c=r/d;return`M ${a.x} ${a.y} Q ${b+A*t} ${y+c*t} ${o.x} ${o.y}`}function ae(a,o,t=0){if(!t)return{x:(a.x+o.x)/2,y:(a.y+o.y)/2};const r=o.x-a.x,l=o.y-a.y,d=Math.hypot(r,l)||1;return{x:(a.x+o.x)/2+-l/d*t*.5,y:(a.y+o.y)/2+r/d*t*.5}}function re(a,o){return a.map(t=>{const r=se(t),l=46,d=t.x-r/2,b=t.y-l/2,y=[];t.seat&&y.push(`<circle class="rg-seat" cx="${d+r-9}" cy="${b+9}" r="4.2" />`),t.dead&&y.push(`<text class="rg-cross" x="${d+10}" y="${b+14}">†</text>`);const A=t.sub?`<text class="rg-sub" x="${t.x}" y="${t.y+13}">${K(t.sub)}</text>`:"";return`<g class="rg-node${t.dead?" is-dead":""}${t.seat?" is-seat":""}" data-id="${K(t.id)}" data-group="${K(t.group||"lin")}" data-rg-layer="${t.layer??0}" tabindex="0" role="button" aria-label="${K(t.name)}${t.sub?"，"+K(t.sub):""}">
      <rect x="${d}" y="${b}" width="${r}" height="${l}" rx="7" />
      <text class="rg-name" x="${t.x}" y="${t.y-1}">${K(t.name)}</text>
      ${A}
      ${y.join("")}
    </g>`}).join(`
`)}function oe(a,o){return a.map((t,r)=>{const l=o.get(t.from),d=o.get(t.to);if(!l||!d)return"";const b=Rt[t.kind]||Rt.kin,y=t.bend??0,A=ne(l,d,y),c=t.dash??b.dash,u=t.kind==="kill"?' marker-end="url(#rg-arrow)"':"",w=t.kind==="marriage"?`<path class="rg-edge rg-l-marriage rg-double" d="${A}" transform="translate(0 3)" />`:"",j=t.label?(()=>{const f=ae(l,d,y),S=t.label.length*9.5+8;return`<g class="rg-edge-label" data-rg-layer="${t.layer??0}" data-edge="${r}">
            <rect x="${f.x-S/2}" y="${f.y-8}" width="${S}" height="16" rx="3" />
            <text x="${f.x}" y="${f.y}" >${K(t.label)}</text>
          </g>`})():"";return`<g class="rg-edge-group" data-edge="${r}" data-from="${K(t.from)}" data-to="${K(t.to)}" data-rg-layer="${t.layer??0}">
      <path class="rg-edge ${b.cls}" d="${A}"${c?` stroke-dasharray="${c}"`:""}${u} />
      ${w}
    </g>${j}`}).join(`
`)}function le(){return`<div class="rg-legend">
    <span><i class="rg-swatch rg-swatch-kin"></i>亲缘</span>
    <span><i class="rg-swatch rg-swatch-marriage"></i>婚姻</span>
    <span><i class="rg-swatch rg-swatch-lover"></i>恋人</span>
    <span><i class="rg-swatch rg-swatch-affair"></i>秘密</span>
    <span><i class="rg-swatch rg-swatch-work"></i>从属</span>
    <span><i class="rg-swatch rg-swatch-kill"></i>杀害</span>
    <span><b class="rg-dot"></b>玩家席</span>
    <span class="rg-dagger">† 死者</span>
    <span class="rg-legend-hint">手绘时按这六种线型区分，别另造符号</span>
  </div>`}function ie(){return te.map(a=>`<g class="rg-zone">
    <rect x="${a.x}" y="${a.y}" width="${a.w}" height="${a.h}" rx="10" />
    <text class="rg-zone-title" x="${a.x+18}" y="${a.y+26}">${K(a.title)}</text>
    <text class="rg-zone-note" x="${a.x+18}" y="${a.y+44}">${K(a.note)}</text>
  </g>`).join(`
`)}function Tt(a,o,t,{cols:r=2,gapX:l=150,gapY:d=34}={}){return a.map((b,y)=>{const A=y%r,c=Math.floor(y/r);return`<g class="rg-chip"><rect x="${o+A*l}" y="${t+c*d}" width="132" height="26" rx="5" />
      <text x="${o+A*l+10}" y="${t+c*d+17}">${K(b)}</text></g>`}).join(`
`)}function ce(a){const o=a.join(`
`).trim();let t;try{t=JSON.parse(o)}catch{return'<p class="md-relation-fallback">关系图数据无法解析，请参考下方关系清单。</p>'}const r=Array.isArray(t.nodes)?t.nodes.filter(u=>u&&u.id&&Number.isFinite(u.x)):[];if(!r.length)return'<p class="md-relation-fallback">关系图数据为空。</p>';const l=Array.isArray(t.edges)?t.edges:[],d=new Map(r.map(u=>[u.id,u]));Ht+=1;const b=`rg${Ht}`,y=t.title||"人物关系图",A=t.subtitle||"";return`<figure class="md-relation-graph" data-rg="${b}" data-rg-layer="3">
  <figcaption>
    <p class="rg-title">${K(y)}</p>
    ${A?`<p class="rg-subtitle">${K(A)}</p>`:""}
  </figcaption>
  <div class="rg-toolbar" role="group" aria-label="按真相层查看">
    <span class="rg-toolbar-label">看哪一层</span>
    ${ee.map(u=>`<button type="button" class="rg-layer-btn${u.value===3?" is-active":""}" data-rg-set-layer="${u.value}" aria-pressed="${u.value===3}">${u.label}</button>`).join("")}
    <span class="rg-toolbar-tip">默认全开；点「第一重」起可照着逐层补线</span>
  </div>
  <div class="rg-canvas">
    <svg viewBox="0 0 1400 790" role="img" aria-label="${K(y)}">
      <defs><marker id="rg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" class="rg-arrow-head" />
    </marker></defs>
      ${ie()}
      <g class="rg-edges">${oe(l,d)}</g>
      <g class="rg-nodes">${re(r)}</g>
      ${t.dead?Tt(t.dead,44,598,{cols:4,gapX:170,gapY:34}):""}
      ${t.seats?Tt(t.seats,764,598,{cols:3,gapX:170,gapY:34}):""}
      ${t.groups?`<g class="rg-conclusion">${t.groups.map((u,w)=>`<text x="44" y="${686+w*19}">${K(u)}</text>`).join("")}</g>`:""}
      ${t.conclusion?`<g class="rg-conclusion">${t.conclusion.map((u,w)=>`<text x="764" y="${686+w*19}">${K(u)}</text>`).join("")}</g>`:""}
    </svg>
  </div>
  ${le()}
  <div class="rg-inspector" hidden><p class="rg-inspector-empty">点任意人物，看他在这张网里的所有连线。</p></div>
  <script type="application/json" class="rg-spec">${o.replace(/</g,"\\u003c")}<\/script>
</figure>`}function he(a){a.querySelectorAll("[data-rg]").forEach(t=>{if(t.dataset.rgBound)return;t.dataset.rgBound="1";let r=null;try{r=JSON.parse(t.querySelector(".rg-spec")?.textContent||"{}")}catch{r=null}const l=t.querySelector(".rg-inspector"),d=l?.innerHTML||"",b=c=>{t.dataset.rgLayer=String(c),t.querySelectorAll("[data-rg-layer]").forEach(u=>{const w=Number(u.getAttribute("data-rg-layer")||0);u.classList.toggle("is-off",w>c)}),t.querySelectorAll("[data-rg-set-layer]").forEach(u=>{const w=Number(u.dataset.rgSetLayer)===c;u.classList.toggle("is-active",w),u.setAttribute("aria-pressed",String(w))}),y()},y=()=>{t.querySelectorAll(".rg-node.is-active, .rg-edge-group.is-active, .rg-edge-label.is-active").forEach(c=>{c.classList.remove("is-active"),c.classList.remove("is-dim")}),l&&(l.hidden=!0,l.innerHTML=d)},A=c=>{const u=r?.nodes?.find(j=>j.id===c);if(!u)return;y(),t.querySelectorAll(".rg-node").forEach(j=>{j.classList.toggle("is-active",j.dataset.id===c),j.classList.toggle("is-dim",j.dataset.id!==c)});const w=[];t.querySelectorAll(".rg-edge-group").forEach(j=>{const f=j.dataset.from===c||j.dataset.to===c;if(j.classList.toggle("is-active",f),j.classList.toggle("is-dim",!f),!f)return;const S=r.edges[Number(j.dataset.edge)],k=S.from===c?S.to:S.from,M=r.nodes.find(N=>N.id===k);w.push(`<li><b>${K(M?.name||k)}</b><span>${K(S.label||"")}</span></li>`)}),t.querySelectorAll(".rg-edge-label").forEach(j=>{const f=r.edges[Number(j.dataset.edge)];j.classList.toggle("is-dim",!(f&&(f.from===c||f.to===c)))}),l&&(l.hidden=!1,l.innerHTML=`<div class="rg-inspector-head">
            <p class="rg-inspector-name">${K(u.name)}</p>
            <p class="rg-inspector-sub">${K(u.sub||"")}</p>
          </div>
          ${u.note?`<p class="rg-inspector-note">${K(u.note)}</p>`:""}
          ${w.length?`<ul class="rg-inspector-list">${w.join("")}</ul>`:'<p class="rg-inspector-empty">这个人暂时没有连线。</p>'}`)};t.querySelectorAll("[data-rg-set-layer]").forEach(c=>{c.addEventListener("click",()=>b(Number(c.dataset.rgSetLayer)))}),t.querySelectorAll(".rg-node").forEach(c=>{c.addEventListener("click",()=>A(c.dataset.id)),c.addEventListener("keydown",u=>{(u.key==="Enter"||u.key===" ")&&(u.preventDefault(),A(c.dataset.id))})}),t.querySelector(".rg-canvas")?.addEventListener("click",c=>{c.target.closest(".rg-node")||y()}),b(3)})}const de=/^[a-z][a-z0-9+.-]*:/i,ue=/^(https?|mailto):/i,Ot=a=>!de.test(a)||ue.test(a),xt="\0";function wt(a){const o=[];let t=String(a).replace(/`([^`]+)`/g,(r,l)=>(o.push(l),`${xt}${o.length-1}${xt}`));return t=s(t),t=t.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(r,l,d)=>Ot(d)?`<img src="${d}" alt="${l}" loading="lazy" />`:r),t=t.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(r,l,d)=>{if(!Ot(d))return r;const b=/^https?:/i.test(d)?' target="_blank" rel="noopener"':"";return`<a href="${d}"${b}>${l}</a>`}),t=t.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),t=t.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),t.replace(new RegExp(`${xt}(\\d+)${xt}`,"g"),(r,l)=>`<code>${s(o[Number(l)])}</code>`)}const pe=/^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/,It=/^\s*\|/;function qt(a){let o=a.trim();return o.startsWith("|")&&(o=o.slice(1)),o.endsWith("|")&&!o.endsWith("\\|")&&(o=o.slice(0,-1)),o.split(/(?<!\\)\|/).map(t=>t.trim().replace(/\\\|/g,"|"))}function me(a){const o=a.startsWith(":"),t=a.endsWith(":");return o&&t?"center":t?"right":o?"left":""}function ge(a){return a.reduce((o,t)=>{if(!o)return t;const r=/[A-Za-z0-9)\]"'`]$/.test(o)&&/^[A-Za-z0-9([<"'`]/.test(t)?" ":"";return o+r+t},"")}function ve(a,{whiteboardImages:o=!1,runbookCase:t}={}){const r=String(a??"").replace(/\r\n?/g,`
`).split(`
`);if(/^---\s*$/.test(r[0]??"")){const k=r.findIndex((M,N)=>N>0&&/^---\s*$/.test(M));k>0&&k<=40&&r.splice(0,k+1)}const l=[];let d=[],b=null,y=[],A=null,c="";const u=()=>{d.length&&l.push(`<p>${wt(ge(d))}</p>`),d=[]},w=()=>{b&&l.push(`<${b.tag}>${b.items.map(k=>`<li>${wt(k)}</li>`).join("")}</${b.tag}>`),b=null},j=()=>{y.length&&l.push(`<blockquote>${y.map(k=>`<p>${wt(k)}</p>`).join("")}</blockquote>`),y=[]},f=()=>{u(),w(),j()},S=()=>{if(o&&c==="dm-runbook")l.push(Yt(A,t));else if(o&&c==="relation-graph")l.push(ce(A));else if(o&&["whiteboard-cards","whiteboard-trace","case-cards","case-workspace"].includes(c)){const k={"case-cards":"case","whiteboard-trace":"trace","case-workspace":"case-workspace"}[c]??"board";l.push(_t(A,k))}else if(o&&c==="whiteboard-images"){const k=A.map(M=>M.match(/^([^|]+)\|([A-Za-z0-9+/]+={0,2})$/));if(k.length&&k.every(M=>M&&M[2].length%4===0)){const M=k.map(([,N,D])=>`<img src="data:image/svg+xml;base64,${D}" alt="${s(N)}" decoding="async" />`);l.push(`<div class="md-whiteboard-images">${M.join("")}</div>`)}else l.push("<p>白板图暂时无法显示，请参考下方的连线清单和分笔脚本。</p>")}else{const k=c==="whiteboard"?' class="md-whiteboard"':"";l.push(`<pre${k}><code>${s(A.join(`
`))}</code></pre>`)}A=null,c=""};for(let k=0;k<r.length;k+=1){const M=r[k],N=M.replace(/\s+$/,"");if(A){/^\s*```/.test(N)?S():A.push(M);continue}const D=N.match(/^\s*```\s*([A-Za-z][\w-]*)?\s*$/);if(D){f(),A=[],c=D[1]||"";continue}if(!N.trim()){f();continue}const Q=N.match(/^(#{1,4})\s+(.*)$/);if(Q){f();const tt=Math.min(Math.max(Q[1].length,2),4);l.push(`<h${tt}>${wt(Q[2])}</h${tt}>`);continue}if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(N)){f(),l.push("<hr />");continue}if(It.test(N)&&r[k+1]&&pe.test(r[k+1])){f();const tt=qt(N),$t=qt(r[k+1]).map(me),rt=[];let st=k+2;for(;st<r.length&&It.test(r[st]);)rt.push(qt(r[st])),st+=1;k=st-1;const mt=(et,dt,J)=>{const yt=$t[J]?` style="text-align:${$t[J]}"`:"";return`<${et}${yt}>${wt(dt)}</${et}>`},kt=`<thead><tr>${tt.map((et,dt)=>mt("th",et,dt)).join("")}</tr></thead>`,pt=rt.length?`<tbody>${rt.map(et=>`<tr>${tt.map((dt,J)=>mt("td",et[J]??"",J)).join("")}</tr>`).join("")}</tbody>`:"";l.push(`<div class="md-table"><table>${kt}${pt}</table></div>`);continue}const R=N.match(/^>\s?(.*)$/);if(R){u(),w(),y.push(R[1]);continue}j();const W=N.match(/^\s*[-*+]\s+(.*)$/),V=N.match(/^\s*\d+[.)]\s+(.*)$/);if(W||V){u();const tt=W?"ul":"ol";(!b||b.tag!==tt)&&w(),b||(b={tag:tt,items:[]}),b.items.push((W||V)[1]);continue}w(),d.push(N.trim())}return A&&S(),f(),l.join(`
`)}export{fe as a,he as b,ye as c,$e as m,ve as r};
