import{e as s}from"./account-core.FyJ8aHrj.js";function $e(o,l="board"){const a=l==="case",c=l==="case-workspace",u=l==="trace"||c,d=o.map(S=>S.split("|"));if(!d.length||d.some(([S,m,b,L,E,A,R,k,N,P])=>!S||!m||!b||!L||!E||P!==void 0||(c?!A||R!==void 0&&(!R||!k||!N):A!==void 0)||!a&&(E.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(E))))return"<p>卡片暂时无法显示，请参考下方正文。</p>";const j=(S,m,b=!1)=>{const L=b?"ol":"ul";return`<details class="md-case-detail"><summary>${S}</summary><${L}>${m.split("；").map(E=>`<li>${s(E)}</li>`).join("")}</${L}></details>`},C=d.map(([S,m,b,L,E,A,R,k,N],P)=>u?`
    <section class="md-trace-slide" data-whiteboard-slide${P?" hidden":""}>
      <div class="md-whiteboard-pan" tabindex="0" aria-label="当前白板图，放大后可滚动">
        <img src="data:image/svg+xml;base64,${E}" alt="${c?s(A):`第 ${P+1} 步的完整白板，本步新增或改写处为紫色`}" decoding="async" />
      </div>
      <div class="md-trace-notes" tabindex="0" aria-label="本步说明">
        <h4>${s(S)}</h4>
        <dl>
          <div><dt>${c?"先问玩家":"动笔时机"}</dt><dd>${s(m)}</dd></div>
          <div><dt>${c?"核对证据":"照着画"}</dt><dd>${s(c?L:b)}</dd></div>
          <div><dt>${c?"本轮结论":"更新依据"}</dt><dd>${s(c?b:L)}</dd></div>
        </dl>
        ${c&&R?[j("事件还原",R,!0),j("逐条核对物证",k),j("DM 提示与揭晓顺序",N,!0)].join(""):""}
      </div>
    </section>`:`
    <section data-whiteboard-slide${P?" hidden":""}>
      <h4>${s(S)}</h4>
      <p><strong>${a?"先问玩家":"动笔时机"}</strong>　${s(m)}</p>
      ${a?`<ol class="md-case-chain" aria-label="证据链">${E.split("→").map(X=>`<li>${s(X.trim())}</li>`).join("")}</ol>`:`<img src="data:image/svg+xml;base64,${E}" alt="" decoding="async" />`}
      <p><strong>${a?"本轮结论":"本阶段更新"}</strong>　${s(b)}</p>
      <p><strong>${a?"核对依据":"更新依据"}</strong>　${s(L)}</p>
    </section>`).join("");if(u){const S=c?"案件复盘工作区":"逐笔白板跟画",m=d.map(([b],L)=>`<option value="${L}">${L+1}. ${s(b)}</option>`).join("");return`<div class="md-trace-entry">
      <button type="button" data-whiteboard-open>打开${c?"案件复盘":"逐笔白板"} · ${d.length} ${c?"张":"步"}</button>
      <dialog class="md-whiteboard-cards md-trace-workspace${c?" md-case-workspace":""}" data-whiteboard-deck aria-label="${S}">
        <header class="md-trace-heading">
          <div><h3>${S}</h3><p>${c?"沿箭头复盘证据，图中人物与物品为示意":"紫色是本步新增或改写的内容"}</p></div>
          <button type="button" data-whiteboard-close>返回档案</button>
        </header>
        <nav class="md-trace-nav" aria-label="${c?"案件卡片":"白板步骤"}">
          <button type="button" data-whiteboard-prev disabled>${c?"上一张":"上一步"}</button>
          <select data-whiteboard-select aria-label="${c?"跳到案件":"跳到步骤"}">${m}</select>
          <span data-whiteboard-count aria-live="polite">1 / ${d.length}</span>
          <button type="button" data-whiteboard-next${d.length===1?" disabled":""}>${c?"下一张":"下一步"}</button>
          ${c?"":'<button type="button" data-whiteboard-zoom aria-pressed="false">放大白板</button>'}
        </nav>
        <div class="md-trace-stage">${C}</div>
      </dialog>
    </div>`}return`<div class="md-whiteboard-cards" data-whiteboard-deck>
    <nav aria-label="${a?"案件推理卡":"白板阶段卡"}">
      <button type="button" data-whiteboard-prev disabled>${a?"上一张":"上一阶段"}</button>
      <span data-whiteboard-count aria-live="polite">1 / ${d.length}</span>
      <button type="button" data-whiteboard-next${d.length===1?" disabled":""}>${a?"下一张":"下一阶段"}</button>
    </nav>
    ${C}
  </div>`}function Qe(o,{openTrace:l=!1,openCases:a=!1}={}){const c=[];for(const u of o.querySelectorAll("[data-whiteboard-deck]")){let R=function(k,N=!0){if(k<0||k>=d.length)return;d[A].hidden=!0,A=k,d[A].hidden=!1,S.textContent=`${A+1} / ${d.length}`,m&&(m.value=String(A),d[A].querySelector(".md-trace-notes").scrollTop=0,d[A].querySelectorAll(".md-case-detail").forEach(X=>{X.open=!1}));const P=u.ownerDocument.activeElement;j.disabled=A===0,C.disabled=A===d.length-1,P===C&&C.disabled&&j.focus(),P===j&&j.disabled&&C.focus(),N&&u.dispatchEvent(new CustomEvent("juben-workspace-step",{detail:A}))};const d=[...u.querySelectorAll("[data-whiteboard-slide]")],j=u.querySelector("[data-whiteboard-prev]"),C=u.querySelector("[data-whiteboard-next]"),S=u.querySelector("[data-whiteboard-count]"),m=u.querySelector("[data-whiteboard-select]");let b;if(m){const k=u.parentElement.querySelector("[data-whiteboard-open]");b=()=>{u.open||u.showModal()},k.addEventListener("click",b),u.querySelector("[data-whiteboard-close]").addEventListener("click",()=>u.close()),u.addEventListener("close",()=>{k.isConnected&&k.focus({preventScroll:!0})}),(u.classList.contains("md-case-workspace")?a:l)&&b()}const L=u.querySelector("[data-whiteboard-zoom]"),E=L?.textContent;L&&L.addEventListener("click",()=>{const k=u.classList.toggle("is-enlarged");L.setAttribute("aria-pressed",String(k)),L.textContent=k?"缩回全图":E});let A=0;j.addEventListener("click",()=>R(A-1)),C.addEventListener("click",()=>R(A+1)),m?.addEventListener("change",()=>R(Number(m.value))),m&&c.push({deck:u,slides:d,goTo:R,open:b})}return c}const ye=/(?<gate>不要翻开下一页|不可翻开下一页|重投仍平|强制公开不能藏|经典版(?:跳过走向说明|跳过|省略)|只拿出符合条件的一个剧场)|(?<material>虚拟轨\s*\d+(?:[–—／/、-]\d+)*|现实轨\s*\d+(?:[–—／/、-]\d+)*|《Remember Me》|《Hello Zepp》|「名侦探的分析思路」[\d–—\s]*|编号\s*46|剧场\s*[12])|(?<number>每地最多(?:搜)?两条|每人最多藏一张|五人留在现实搜证，一人进虚拟|\d{1,2}:\d{2}|\d+\s*(?:AP|分钟|点))/g;function ot(o){let l=0,a="";for(const c of o.matchAll(ye)){const u=c.groups.gate?"gate":c.groups.material?"material":"number";a+=s(o.slice(l,c.index)),a+=`<mark class="md-run-highlight is-${u}">${s(c[0])}</mark>`,l=c.index+c[0].length}return a+s(o.slice(l))}function ve(o){const l=o.match(/^【([^】]+)】(.*)$/);if(!l)return`<li>${ot(o)}</li>`;const[,a,c]=l;return`<li class="md-run-scene-${a.includes("DM 念")?"speak":a.includes("玩家接话")?"player":"cue"}"><strong>${s(a)}</strong><div>${ot(c)}</div></li>`}function we(o,l){let a;if(o.startsWith("["))try{a=JSON.parse(o)}catch{}return Array.isArray(a)&&a.every(c=>Array.isArray(c)&&typeof c[0]=="string"&&Array.isArray(c[1])&&c[1].every(u=>Array.isArray(u)&&typeof u[0]=="string"&&typeof u[1]=="string"))?a.map(([c,u],d)=>`<details class="md-run-reference md-run-scene"${l?.[d]?` data-run-branch="${s(l[d])}" hidden`:""}>
      <summary>${s(c)}</summary><ol>${u.map(([j,C])=>`<li class="md-run-scene-${j.startsWith("DM 念")?"speak":j.startsWith("DM ")?"cue":"player"}"><strong>${s(j)}</strong><div>${ot(C)}</div></li>`).join("")}</ol></details>`).join(""):`<details class="md-run-reference md-run-scene"><summary>小剧场 · 台词与走位</summary><ol>${o.split("；").map(ve).join("")}</ol></details>`}function ne(o){const[l,a,c]=o.split("~"),u=a&&/^[A-Za-z0-9+/]+={0,2}$/.test(a),d=a?.match(/^@([a-f0-9]{40}|[a-f0-9]{64})$/)?.[1],j=c&&/^https:\/\//.test(c)?`<a href="${s(c)}" target="_blank" rel="noopener noreferrer">官方试听与下载页</a>`:"",C=d?`<button type="button" data-run-audio-load="${d}">播放音频</button>`:"",S=Lt(l)?'<button type="button" data-run-audio-loop aria-pressed="false" aria-label="单曲循环">单曲循环 · 关</button>':"";return`<div class="md-run-audio-track"><strong>${s(l)}</strong>${j}${C}${S}<label>${u||d?"替换本机音源":"选择音频"} <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" data-run-audio="${s(l)}"></label><audio controls preload="none"${u?` src="data:audio/mpeg;base64,${a}"`:" hidden"}></audio><small role="status"></small></div>`}const Lt=o=>o.startsWith("BGM · "),Zt={edition:["本场开法",{standard:"普通版（首次带本建议）",classic:"经典版"}],verdict:["首轮处决名单是否包含简清",{yes:"包含简清",no:"不包含简清"}],ending:["玩家最终向警方汇报了什么",{reveal:"说出徐光骗保或多层虚拟",conceal:"只汇报两人已死，隐去骗保和多层虚拟"}]};function Ht(o){if(!o)return null;try{const l=JSON.parse(o);return l&&typeof l=="object"?l:null}catch{return null}}function re(o){return Ht(o)?.decision||null}function ke(o){const l=Ht(o)?.cheatSheet;return l&&typeof l=="object"&&Array.isArray(l.items)&&l.items.length?l:null}function xe(o){const l=Ht(o)?.cheatIds;return Array.isArray(l)?l.filter(a=>typeof a=="string"&&a):[]}function Se(o){for(const l of o){const a=ke(l[7]);if(a)return a}return null}function Ae(o,l,a){if(!a||!o.length)return"";const c=o.filter(u=>a.items.some(d=>d.id===u));return c.length?`<aside class="md-run-cheat-links" data-run-cheat-links="${l}" aria-label="本步开本小抄">
    <div class="md-run-cheat-links-head">
      <strong>📋 本步开本小抄（点击直达）</strong>
      <button type="button" data-cheat-open-step="${l}">展开本步全部 (${c.length})</button>
    </div>
    <div class="md-run-cheat-chips" data-cheat-step-chips></div>
  </aside>`:""}function qe(o){if(!o)return"";const l=o.title||"开本小抄 · 推理引导",a=o.subtitle||"随时切出查持卡点名与逐级扶车，不打断当前步骤与计时";return`<section class="md-run-cheat" data-run-cheat hidden aria-label="${s(l)}">
    <header class="md-run-cheat-head">
      <div>
        <h4>${s(l)}</h4>
        <p>${s(a)}</p>
      </div>
      <div class="md-run-cheat-head-actions">
        <span class="md-run-cheat-progress" data-cheat-progress></span>
        <button type="button" data-cheat-collapse-all>全部收起</button>
      </div>
    </header>
    <div class="md-run-cheat-search">
      <input type="search" data-cheat-search placeholder="搜真相、持卡人、卡名、误区词（如 回水弯、隐形眼镜、埋卡）…" aria-label="搜索开本小抄" />
      <button type="button" data-cheat-clear-search hidden aria-label="清空搜索">清空</button>
    </div>
    <div class="md-run-cheat-tabs" role="tablist" aria-label="小抄分组" data-cheat-tabs></div>
    <div class="md-run-cheat-roles" aria-label="按角色点名筛选" data-cheat-roles></div>
    <div class="md-run-cheat-list" data-cheat-list></div>
  </section>`}function ue(o){const l=Ht(o)?.clueBoard;return l&&typeof l=="object"&&Array.isArray(l.groups)&&l.groups.length?l:null}function je(o,l){if(!o)return"";const a=o.title||"本轮线索发卡记录板",c=o.groups.reduce((u,d)=>u+(Array.isArray(d.cards)?d.cards.length:0),0);return c?`<section class="md-run-clue" data-run-clue="${l}" aria-label="${s(a)}">
    <header class="md-run-clue-head">
      <div>
        <h5>🃏 ${s(a)}</h5>
        ${o.subtitle?`<p>${s(o.subtitle)}</p>`:""}
      </div>
      <div class="md-run-clue-head-meta">
        <span class="md-run-clue-progress" data-clue-progress></span>
        ${c>=4?'<button type="button" class="md-run-clue-filter" data-clue-pending-toggle aria-pressed="false">只看未发</button>':""}
      </div>
    </header>
    ${c>=10?`<div class="md-run-clue-search">
      <input type="search" data-clue-search placeholder="搜卡名、编号、地点或转告人（跨角色速查）…" aria-label="搜索本轮线索卡" />
      <button type="button" data-clue-clear-search hidden aria-label="清空搜索">清空</button>
    </div>`:""}
    ${o.groups.length>1?'<div class="md-run-clue-tabs" role="tablist" aria-label="按角色或批次切换" data-clue-tabs></div>':""}
    <div class="md-run-clue-bar" data-clue-bar hidden></div>
    <div class="md-run-clue-list" data-clue-list></div>
    ${o.groups.length>1?`<details class="md-run-reference md-run-clue-audit" data-clue-audit>
      <summary>本轮查漏 · 待发清单 <span data-clue-audit-count></span></summary>
      <div data-clue-audit-body></div>
    </details>`:""}
  </section>`:""}function pe(o){try{const l=JSON.parse(o)?.worldBoard;return l&&typeof l=="object"&&Array.isArray(l.groups)&&l.groups.length?l:null}catch{return null}}function ge(o){try{const l=JSON.parse(o)?.stoneCheck;return l&&typeof l=="object"&&Array.isArray(l.players)&&l.players.length>=3?l:null}catch{return null}}function me(o){try{const l=JSON.parse(o)?.battleBoard;return l&&typeof l=="object"&&Array.isArray(l.players)&&Array.isArray(l.cells)?l:null}catch{return null}}function Ce(o,l){if(!o)return"";const a=o.title||"搜宝与轮次结算板";return`<section class="md-run-battle" data-run-battle="${l}" aria-label="${s(a)}">
    <header class="md-run-battle-head">
      <div>
        <h5>${s(a)}</h5>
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
  </section>`}function Le(o,l){if(!o)return"";const a=o.title||"多人验身 · 自动判光卡",c=Number(o.totalRounds)||5,u=Number(o.groupSize)||3;return`<section class="md-run-stone" data-run-stone="${l}" aria-label="${s(a)}">
    <header class="md-run-stone-head">
      <div>
        <h5>${s(a)}</h5>
        <p>每轮 <strong>${u}</strong> 人同按，共 <strong>${c}</strong> 轮（第 1 轮为票数最多 3 人，其余人各选 2 人）</p>
      </div>
      <span class="md-run-stone-progress" data-stone-progress>0 / ${c} 轮</span>
    </header>
    <div class="md-run-stone-rounds" role="tablist" aria-label="验身轮次" data-stone-rounds></div>
    <div class="md-run-stone-stage" data-stone-stage></div>
    <div class="md-run-stone-history" data-stone-history></div>
  </section>`}function Be(o,l){if(!o)return"";const a=o.title||"动态搜证与世界变动记录板",c=Number(o.maxPlaces)||3,u=Number(o.maxActions)||1,d=Array.isArray(o.players)?o.players:[];return`<section class="md-run-world" data-run-world="${l}" aria-label="${s(a)}">
    <header class="md-run-world-head">
      <div>
        <h5>${s(a)}</h5>
        <p>每人限搜 <strong>${c}</strong> 地 · <strong>${u}</strong> 行动点（变动会自动同步给后续搜查者）</p>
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
  </section>`}function Ee(o){if(!o)return"";const l={...Zt,...o.choices&&typeof o.choices=="object"?o.choices:{}},a=(o.inputs||[]).filter(u=>Object.hasOwn(l,u)).map(u=>{const[d,j]=l[u];return`<label>${s(d)}<select data-run-choice="${s(u)}"><option value="">请选择</option>${Object.entries(j).map(([C,S])=>`<option value="${s(C)}">${s(S)}</option>`).join("")}</select></label>`}),c=(o.notes||[]).map(([u,d])=>`<p data-run-branch="${s(u)}" hidden>${ot(d)}</p>`);return a.length||c.length?`<aside class="md-run-decision" aria-label="本场判定">${a.join("")}<div aria-live="polite">${c.join("")}</div></aside>`:""}function Me(o,{id:l="virtual-game",title:a="虚拟游戏"}={}){const c=o.map(S=>S.split("|"));if(!c.length||c.some(S=>S.length<6||S.length>9||S.slice(0,6).some(m=>!m)||!/^\d{1,2}$/.test(S[1])))return"<p>现场流程暂时无法显示。</p>";const u=[...new Set(c.flatMap(S=>(S[8]||"").split("；").filter(Lt)))],d=Se(c),j=d?d.items.filter(S=>S.kind!=="qa").length:0,C=`《${s(a)}》现场带本`;return`<div class="md-runbook-entry" data-run-case="${s(l)}"><div class="md-runbook-entry-actions"><button type="button" data-run-open>打开现场带本 · ${c.length} 步</button>${d?`<button type="button" class="md-run-open-cheat" data-run-open-cheat>打开开本小抄${j?` · ${j} 真相`:""}</button>`:""}</div>
    <dialog class="md-whiteboard-cards md-trace-workspace md-runbook" aria-label="${C}">
      <header class="md-trace-heading md-run-header"><h3>${C}</h3><div>${d?`<button type="button" class="md-run-cheat-btn" data-run-cheat-toggle aria-pressed="false">开本小抄${j?` · 0/${j}`:""}</button>`:""}<button type="button" data-run-new>新开一场</button><button type="button" data-run-close>返回档案</button></div></header>
      <div class="md-run-position">
        <select aria-label="跳到步骤" data-run-select>${c.map(([S],m)=>`<option value="${m}">${m+1}. ${s(S)}</option>`).join("")}</select>
        <progress aria-label="带本进度" value="1" max="${c.length}"></progress>
      </div>
      ${u.length?`<details class="md-run-bgm"><summary>背景音乐 · 独立播放</summary><div class="md-run-bgm-tracks">${u.map(ne).join("")}</div></details>`:""}
      <div class="md-run-body">
        ${c.map(([S,m,b,L,E,A,R,k,N],P)=>`<section data-run-step data-minutes="${m}"${k?` data-run-reference="${s(k)}"`:""}${P?" hidden":""}>
          <h4>${s(S)}</h4>
          ${Number(m)?`<div class="md-run-timer"><output>${m}:00</output><span role="status"></span>
            <button type="button" data-run-clock="toggle">开始</button><button type="button" data-run-clock="add">＋5 分钟</button><button type="button" data-run-clock="reset">重置</button></div>`:""}
          <dl><div class="md-run-say"><dt>对玩家说</dt><dd>${ot(b)}</dd></div></dl>
          ${Ee(re(k))}
          ${Ae(xe(k),P,d)}
          ${je(ue(k),P)}
          ${Be(pe(k),P)}
          ${Le(ge(k),P)}
          ${Ce(me(k),P)}
          ${R?we(R,re(k)?.scenes):""}
          <dl class="md-run-actions"><div><dt>DM 操作</dt><dd><ol>${L.split("；").map(X=>`<li>${ot(X)}</li>`).join("")}</ol></dd></div></dl>
          <div class="md-run-resources">
            <details class="md-run-reference md-run-material"><summary>物料与判定 <small>仅 DM 查看</small></summary><ul>${E.split("↵").map(X=>`<li>${ot(X)}</li>`).join("")}</ul></details>
            ${N&&!N.split("；").every(Lt)?`<details class="md-run-reference md-run-audio"><summary>现场音频</summary>${N.split("；").filter(X=>!Lt(X)).map(ne).join("")}</details>`:""}
          </div>
          <dl class="md-run-check"><div><dt>进入下一步前</dt><dd>${ot(A)}</dd></div></dl>
        </section>`).join("")}
        ${qe(d)}
      </div>
      <nav class="md-run-footer" aria-label="现场步骤">
        <button type="button" data-run-prev disabled>← 上一步</button>
        <span data-run-count aria-live="polite"></span>
        <button type="button" data-run-next>下一步 →</button>
        ${d?'<div class="md-run-cheat-footer" data-run-cheat-footer hidden><span data-cheat-return-label></span><button type="button" data-cheat-return>← 返回当前步骤</button></div>':""}
      </nav>
    </dialog></div>`}function Ne(o,l,a){const c=new Map(o.map(m=>[m,m.closest(".md-run-audio-track").querySelector("audio")])),u=new Promise((m,b)=>{const L=globalThis.indexedDB.open("atw-juben-runbook-audio",1);L.onupgradeneeded=()=>L.result.createObjectStore("tracks"),L.onsuccess=()=>m(L.result),L.onerror=()=>b(L.error),L.onblocked=()=>b(new Error("Audio storage is blocked"))}),d=async m=>{const b=await u;return new Promise((L,E)=>{const A=b.transaction("tracks").objectStore("tracks").get(m);A.onsuccess=()=>L(A.result),A.onerror=()=>E(A.error)})},j=async(m,b)=>{const L=await u;return new Promise((E,A)=>{const R=L.transaction("tracks","readwrite");R.oncomplete=E,R.onerror=()=>A(R.error),R.onabort=()=>A(R.error),R.objectStore("tracks").put(b,m)})},C=new Map,S=new MutationObserver(()=>{if(!o[0].isConnected){for(const m of c.values())m.pause(),C.has(m)&&URL.revokeObjectURL(C.get(m));u.then(m=>m.close(),()=>{}),S.disconnect()}});S.observe(o[0].ownerDocument.body,{childList:!0,subtree:!0});for(const[m,b]of c){let et=function(T,V=T.name){if(!m.isConnected)return;b.pause(),C.has(b)&&URL.revokeObjectURL(C.get(b));const lt=URL.createObjectURL(T);C.set(b,lt),b.src=lt,b.hidden=!1,R&&(R.hidden=!0),A.textContent=V};const L=m.dataset.runAudio,E=m.closest(".md-run-audio-track"),A=E.querySelector('[role="status"]'),R=E.querySelector("[data-run-audio-load]"),k=E.querySelector("[data-run-audio-loop]");k?.addEventListener("click",()=>{b.loop=!b.loop,k.setAttribute("aria-pressed",String(b.loop)),k.textContent=`单曲循环 · ${b.loop?"开":"关"}`});let N=0,P=!!a;async function X(T){try{await b.play(),T===N&&(A.textContent="")}catch(V){if(T!==N||V.name==="AbortError")return;V.name==="NotAllowedError"?A.textContent="音频已就绪，请点播放器里的播放键。":P&&(P=!1,R.hidden=!1,R.textContent="重试播放",A.textContent="播放未开始，请重试。")}}R&&l&&R.addEventListener("click",async()=>{const T=++N,V=R.dataset.runAudioLoad;if(P){b.src=a(V),b.hidden=!1,R.hidden=!0,A.textContent="正在连接音源…",X(T);return}R.disabled=!0,A.textContent="正在加载音频…";try{const lt=await l(V);if(T!==N)return;if(lt.type!=="audio/mpeg"||!lt.size)throw new Error("Invalid audio");et(lt,"已加载"),m.isConnected&&X(T)}catch{T===N&&(A.textContent="音频加载失败，请重试或选择本机音源。")}finally{R.disabled=!1}}),d(L).then(T=>{T&&N===0&&et(T)},()=>{}),m.addEventListener("change",async()=>{const T=m.files[0];if(!T)return;const V=++N;et(T);try{await j(L,T)}catch{V===N&&(A.textContent=`${T.name}（本次可播，刷新后需重新选择）`)}}),b.addEventListener("play",()=>{A.textContent="";for(const[T,V]of c)V!==b&&Lt(T.dataset.runAudio)===Lt(L)&&V.pause()}),b.addEventListener("error",()=>{R&&b.currentSrc.startsWith("http")?(P=!1,R.hidden=!1,R.textContent="重试播放",A.textContent="音源连接失败，请重试。"):A.textContent="无法播放，请换用 MP3 或 M4A 文件。"})}}function Ve(o,l=!1,a,c){const u=o.querySelector(".md-runbook-entry");if(!u)return;const d=u.querySelector("dialog"),j=[...d.querySelectorAll("[data-run-audio]")];j.length&&Ne(j,a,c);const C=[...d.querySelectorAll("[data-run-step]")],S=d.querySelector("[data-run-select]"),m=d.querySelector("progress"),b=d.querySelector("[data-run-count]"),L=d.querySelector("[data-run-prev]"),E=d.querySelector("[data-run-next]"),A=u.querySelector("[data-run-open]"),R=u.querySelector("[data-run-open-cheat]"),k=d.querySelector("[data-run-cheat-toggle]"),N=d.querySelector("[data-run-cheat]"),P=d.querySelector("[data-run-cheat-footer]"),X=d.querySelector(".md-run-position"),et=d.querySelector(".md-run-body");let T=null;const V=C.map(t=>{const n=Ht(t.dataset.runReference||"");return!T&&n?.cheatSheet&&Array.isArray(n.cheatSheet.items)&&n.cheatSheet.items.length&&(T=n.cheatSheet),Array.isArray(n?.cheatIds)?n.cheatIds.filter(i=>typeof i=="string"&&i):[]}),lt=()=>({group:"__all__",role:"",query:"",solved:{},revealed:{},answers:{},expanded:{}});let q=lt(),st=!1,vt=0;const ut=C.map(t=>({left:Number(t.dataset.minutes)*6e4,end:0,announced:!1})),Bt=`atw-juben-${u.dataset.runCase}-run-v1`,Et=[...d.querySelectorAll("[data-run-choice]")],$t=new Map;for(const t of Et){const n=t.dataset.runChoice;$t.has(n)||$t.set(n,new Set([...t.options].map(i=>i.value).filter(Boolean)))}const ct=Object.fromEntries([...Object.keys(Zt),...$t.keys()].map(t=>[t,""])),wt=[...d.querySelectorAll("[data-run-branch]")],mt=[...d.querySelectorAll("[data-run-world]")],yt=new Map,kt={},Tt=t=>({activePlayer:t.players?.[0]||"",selectedPlace:t.groups?.[0]?.places?.[0]?.id||"",visits:{},actionsUsed:{},exclusives:{},changes:{}});for(const t of mt){const n=Number(t.dataset.runWorld),i=pe(C[n]?.dataset.runReference||"");i&&(yt.set(n,i),kt[n]=Tt(i))}const Qt=[...d.querySelectorAll("[data-run-stone]")],xt=new Map,St={},It=t=>{const n=Number(t.totalRounds)||5;return{activeRound:0,rounds:Array.from({length:n},()=>({picker:"",members:[],locked:!1}))}};for(const t of Qt){const n=Number(t.dataset.runStone),i=ge(C[n]?.dataset.runReference||"");i&&(xt.set(n,i),St[n]=It(i))}const Vt=[...d.querySelectorAll("[data-run-battle]")],Mt=new Map,At={},Ot=t=>({tab:"map",round:1,activePlayer:t.players?.[0]?.name||"",dead:{},flags:{},searched:{},kills:{},resolved:{}});for(const t of Vt){const n=Number(t.dataset.runBattle),i=me(C[n]?.dataset.runReference||"");i&&(Mt.set(n,i),At[n]=Ot(i))}const Yt=[...d.querySelectorAll("[data-run-clue]")],qt=new Map,ht={},Dt=t=>({group:t.groups?.[0]?.id||"",onlyPending:!1,query:"",items:{}});for(const t of Yt){const n=Number(t.dataset.runClue),i=ue(C[n]?.dataset.runReference||"");i&&(qt.set(n,i),ht[n]=Dt(i))}let tt=0;try{const t=JSON.parse(localStorage.getItem(Bt));for(const n of Object.keys(ct)){const i=t?.choices?.[n];($t.has(n)?$t.get(n).has(i):Object.hasOwn(Zt[n]?.[1]||{},i))&&(ct[n]=i)}if(t?.boards&&typeof t.boards=="object")for(const[n,i]of yt){const e=t.boards[n];if(!e||typeof e!="object")continue;const $=Tt(i);typeof e.activePlayer=="string"&&(!i.players?.length||i.players.includes(e.activePlayer))&&($.activePlayer=e.activePlayer),typeof e.selectedPlace=="string"&&($.selectedPlace=e.selectedPlace),e.visits&&typeof e.visits=="object"&&($.visits=e.visits),e.actionsUsed&&typeof e.actionsUsed=="object"&&($.actionsUsed=e.actionsUsed),e.exclusives&&typeof e.exclusives=="object"&&($.exclusives=e.exclusives),e.changes&&typeof e.changes=="object"&&($.changes=e.changes),kt[n]=$}if(t?.stones&&typeof t.stones=="object")for(const[n,i]of xt){const e=t.stones[n];if(!e||!Array.isArray(e.rounds))continue;const $=It(i);Number.isInteger(e.activeRound)&&e.activeRound>=0&&e.activeRound<$.rounds.length&&($.activeRound=e.activeRound),$.rounds=$.rounds.map((O,D)=>{const x=e.rounds[D];return!x||typeof x!="object"?O:{picker:typeof x.picker=="string"?x.picker:"",members:Array.isArray(x.members)?x.members.filter(p=>typeof p=="string"):[],locked:!!x.locked}}),St[n]=$}if(t?.battles&&typeof t.battles=="object")for(const[n,i]of Mt){const e=t.battles[n];if(!e||typeof e!="object")continue;const $=Ot(i);(e.tab==="map"||e.tab==="combat")&&($.tab=e.tab),Number.isInteger(e.round)&&e.round>=1&&($.round=e.round),typeof e.activePlayer=="string"&&i.players.some(O=>O.name===e.activePlayer)&&($.activePlayer=e.activePlayer),e.dead&&typeof e.dead=="object"&&($.dead=e.dead),e.flags&&typeof e.flags=="object"&&($.flags=e.flags),e.searched&&typeof e.searched=="object"&&($.searched=e.searched),e.kills&&typeof e.kills=="object"&&($.kills=e.kills),e.resolved&&typeof e.resolved=="object"&&($.resolved=e.resolved),At[n]=$}if(t?.clues&&typeof t.clues=="object")for(const[n,i]of qt){const e=t.clues[n];if(!e||typeof e!="object")continue;const $=Dt(i);if(typeof e.group=="string"&&i.groups.some(O=>O.id===e.group)&&($.group=e.group),$.onlyPending=!!e.onlyPending,e.items&&typeof e.items=="object")for(const[O,D]of Object.entries(e.items))(D==="sent"||D==="buried"||D==="missed")&&($.items[O]=D);ht[n]=$}if(t?.cheat&&typeof t.cheat=="object"&&T){const n=lt();typeof t.cheat.group=="string"&&(n.group=t.cheat.group),typeof t.cheat.role=="string"&&(n.role=t.cheat.role),t.cheat.solved&&typeof t.cheat.solved=="object"&&(n.solved=t.cheat.solved),t.cheat.revealed&&typeof t.cheat.revealed=="object"&&(n.revealed=t.cheat.revealed),t.cheat.answers&&typeof t.cheat.answers=="object"&&(n.answers=t.cheat.answers),t.cheat.expanded&&typeof t.cheat.expanded=="object"&&(n.expanded=t.cheat.expanded),q=n}Array.isArray(t?.clocks)&&t.clocks.length===ut.length&&(t.clocks.forEach((n,i)=>{Number(C[i].dataset.minutes)&&Number.isFinite(n?.left)&&n.left>=0&&Number.isFinite(n.end)&&n.end>=0&&(ut[i]=n)}),Number.isInteger(t.index)&&t.index>=0&&t.index<C.length&&(tt=t.index))}catch{}let Wt=0;const z=()=>{const t=Object.fromEntries(Object.entries(ht).map(([n,i])=>[n,{group:i.group,onlyPending:i.onlyPending,items:i.items}]));try{localStorage.setItem(Bt,JSON.stringify({clocks:ut,index:tt,choices:ct,boards:kt,stones:St,battles:At,clues:t,cheat:q}))}catch{}};function ft(t){const n=mt.find(f=>Number(f.dataset.runWorld)===t),i=yt.get(t),e=kt[t];if(!n||!i||!e)return;const $=Number(i.maxPlaces)||3,O=Number(i.maxActions)||1,D=i.groups.flatMap(f=>f.places||[]),x=new Map(D.map(f=>[f.id,f]));!x.has(e.selectedPlace)&&D[0]&&(e.selectedPlace=D[0].id);const p=e.activePlayer||"",B=Array.isArray(e.visits[p])?e.visits[p]:[],Z=Number(e.actionsUsed[p])||0,F=D.filter(f=>Array.isArray(e.changes[f.id])&&e.changes[f.id].length>0),I=n.querySelector("[data-world-summary]");I&&(I.textContent=F.length?`已变动 ${F.length} 处`:"尚无世界变动",I.classList.toggle("is-dirty",F.length>0));const W=n.querySelector("[data-world-players]");W&&Array.isArray(i.players)&&(W.innerHTML=i.players.map(f=>{const w=Array.isArray(e.visits[f])?e.visits[f].length:0,H=Number(e.actionsUsed[f])||0,K=w>=$,Y=f===p;return`<button type="button" role="tab" aria-selected="${Y}" class="md-run-world-player${Y?" is-active":""}${K?" is-done":""}" data-world-player="${s(f)}">
          <strong>${s(f)}</strong>
          <span>${w}/${$}地 · ${H}/${O}点</span>
        </button>`}).join(""));const G=n.querySelector("[data-world-banner]");if(G){const f=D.filter(w=>w.exclusive?.player===p);f.length?(G.hidden=!1,G.innerHTML=f.map(w=>{const H=!!e.exclusives[w.id];return`<div class="md-run-world-exclusive-tip${H?" is-given":""}">
            <span>${H?"✓ 已发":"🔴 必给专属"}：<strong>${s(w.exclusive.label)}</strong>（地点：${s(w.name)}）— ${s(w.exclusive.note||"")}</span>
            <button type="button" data-world-jump="${s(w.id)}">查看地点</button>
          </div>`}).join("")):(G.hidden=!0,G.innerHTML="")}const _=n.querySelector("[data-world-groups]");_&&(_.innerHTML=i.groups.map(f=>`<div class="md-run-world-group">
        <h6>${s(f.name)}${f.note?` <small>${s(f.note)}</small>`:""}</h6>
        <div class="md-run-world-grid">${(f.places||[]).map(w=>{const H=B.includes(w.id),K=Object.values(e.visits).filter(h=>Array.isArray(h)&&h.includes(w.id)).length,Y=Array.isArray(e.changes[w.id])?e.changes[w.id].length:0,rt=w.id===e.selectedPlace,M=w.exclusive?.player===p&&!e.exclusives[w.id],Q=[Y?`<em class="is-changed">改${Y}</em>`:"",w.action?'<em class="is-action" title="含耗行动点暗格">⚡</em>':"",w.exclusive?`<em class="is-exclusive${M?" is-pulse":""}" title="角色专属">★</em>`:"",K?`<em class="is-visited">${K}</em>`:""].join("");return`<button type="button" class="md-run-world-place${rt?" is-selected":""}${H?" is-mine":""}${Y?" has-change":""}" data-world-place="${s(w.id)}">
            <span>${s(w.name)}</span>${Q?`<span class="md-run-world-badges">${Q}</span>`:""}
          </button>`}).join("")}</div>
      </div>`).join(""));const v=n.querySelector("[data-world-card]"),g=x.get(e.selectedPlace);if(v&&g){const f=B.includes(g.id),w=Object.entries(e.visits).filter(([,M])=>Array.isArray(M)&&M.includes(g.id)).map(([M])=>M),H=Array.isArray(e.changes[g.id])?e.changes[g.id]:[],K=g.exclusive,Y=!!e.exclusives[g.id],rt=Array.isArray(g.quick)?g.quick:["现场被清理/破坏","伪造并放置了新物品"];v.innerHTML=`<header class="md-run-world-card-head">
          <div>
            <h6>${s(g.name)}</h6>
            <small>${w.length?`已来过：${s(w.join("、"))}`:"尚无玩家搜查过此地"}</small>
          </div>
          ${p?`<button type="button" class="md-run-world-visit-btn${f?" is-active":""}" data-world-toggle-visit="${s(g.id)}">${f?`✓ ${s(p)}已搜（点此撤回）`:`＋ 记${s(p)}搜此地（${B.length}/${$}）`}</button>`:""}
        </header>
        <div class="md-run-world-tell">
          <strong>原状口述（照念给玩家）</strong>
          <p>${ot(g.text||"")}</p>
        </div>
        ${g.action?`<div class="md-run-world-secret">
          <div class="md-run-world-secret-head">
            <strong>⚡ 暗格 / 深入调查（需消耗 1 行动点）</strong>
            ${p?`<button type="button" data-world-use-action="${s(g.id)}">${Z>=O?`${s(p)}行动点已用（${Z}/${O}）`:`记${s(p)}耗 1 点开暗格`}</button>`:""}
          </div>
          <p>${ot(g.action)}</p>
        </div>`:""}
        ${K?`<div class="md-run-world-exclusive${K.player===p?" is-match":""}">
          <div>
            <strong>★ 专属线索（仅 ${s(K.player)} 可拿 · 不耗行动点）</strong>
            <p>【${s(K.label)}】${s(K.note||"")}</p>
          </div>
          <button type="button" data-world-toggle-exclusive="${s(g.id)}">${Y?"✓ 已发放（点此撤回）":`标记已发给${s(K.player)}`}</button>
        </div>`:""}
        <div class="md-run-world-changes">
          <strong>🔴 本场世界变动（后来者必读）</strong>
          ${H.length?`<ol>${H.map((M,Q)=>`<li>
            <span><strong>${s(M.by||"玩家")}</strong>${M.cost?"（耗点）":""}：${s(M.note)}</span>
            <button type="button" aria-label="删除此条变动" data-world-del-change="${s(g.id)}:${Q}">删</button>
          </li>`).join("")}</ol>`:'<p class="md-run-world-empty">目前保持原状，尚无玩家改动此地。</p>'}
          <div class="md-run-world-quick">${rt.map(M=>`<button type="button" data-world-quick="${s(M)}">＋ ${s(M)}</button>`).join("")}</div>
          <div class="md-run-world-form">
            <input type="text" data-world-input placeholder="输入${s(p||"玩家")}对此地的更改/毁坏/移尸/伪造内容…" />
            <div class="md-run-world-form-actions">
              <label><input type="checkbox" data-world-cost ${Z<O?"checked":""} /> 记消耗 1 行动点</label>
              <button type="button" data-world-add-change="${s(g.id)}">记录变动</button>
            </div>
          </div>
        </div>`}const r=n.querySelector("[data-world-log-count]"),y=n.querySelector("[data-world-log-body]");if(r&&y){const f=F.reduce((w,H)=>w+e.changes[H.id].length,0);r.textContent=`(${f})`,f?y.innerHTML=`<ul class="md-run-world-log-list">${F.flatMap(w=>e.changes[w.id].map(H=>`<li>
          <button type="button" data-world-jump="${s(w.id)}">${s(w.name)}</button>
          <span><strong>${s(H.by||"玩家")}</strong>：${s(H.note)}</span>
        </li>`)).join("")}</ul>`:y.innerHTML='<p class="md-run-world-empty">全城尚无玩家制造世界变动。</p>'}}function Xt(){for(const t of yt.keys())ft(t)}function zt(t,n){const i=new Map(t.players.map(p=>[p.name,p])),e=n.map(p=>i.get(p)).filter(Boolean),$=e.filter(p=>p.role==="good").length,O=e.length-$,D=$>O,x=D?t.goodResult||{color:"green",title:"🟢 青绿光",desc:"好人多于凶手"}:t.badResult||{color:"red",title:"🔴 血红光",desc:"凶手多于好人"};return{detail:e,goodCount:$,badCount:O,isGood:D,res:x}}function jt(t){const n=Qt.find(v=>Number(v.dataset.runStone)===t),i=xt.get(t),e=St[t];if(!n||!i||!e)return;const $=Number(i.groupSize)||3,O=e.rounds.length,D=e.rounds.filter(v=>v.locked).length,x=n.querySelector("[data-stone-progress]");x&&(x.textContent=`${D} / ${O} 轮已完成`);const p=e.rounds[0]?.members||[],B=p.length===$?i.players.map(v=>v.name).filter(v=>!p.includes(v)):[],Z=new Set(e.rounds.slice(1).map(v=>v.picker).filter(Boolean)),F=n.querySelector("[data-stone-rounds]");F&&(F.innerHTML=e.rounds.map((v,g)=>{const r=g===e.activeRound;let y="待选",f="";if(v.members.length===$){const H=zt(i,v.members);y=v.locked?H.isGood?"🟢绿":"🔴红":H.isGood?"绿?":"红?",f=H.isGood?" is-green":" is-red"}const w=g===0?"统票3人":v.picker?`${v.picker}选`:"待定发起";return`<button type="button" role="tab" aria-selected="${r}" class="md-run-stone-tab${r?" is-active":""}${v.locked?" is-locked":""}${f}" data-stone-round="${g}">
          <strong>第${g+1}轮</strong>
          <span>${s(w)} · ${y}</span>
        </button>`}).join(""));const I=e.activeRound,W=e.rounds[I],G=n.querySelector("[data-stone-stage]");if(G&&W){const v=I>0,g=W.members.length===$?zt(i,W.members):null,r=v?`<div class="md-run-stone-pickers">
        <strong>① 本轮发起人（从非首轮的 4 人中选 1 人，自动入组）</strong>
        ${B.length?`<div class="md-run-stone-chips">${B.map(w=>{const H=W.picker===w,K=!H&&Z.has(w);return`<button type="button" class="md-run-stone-chip${H?" is-selected":""}${K?" is-used":""}" data-stone-picker="${s(w)}">${s(w)}${K?"（已选过）":""}</button>`}).join("")}</div>`:'<p class="md-run-stone-hint">请先在第 1 轮选出统票最多的 3 人，系统会自动列出剩余 4 位可选人者。</p>'}
      </div>`:"",y=I===0?`点选投凶票数最多的 ${$} 人（已选 ${W.members.length}/${$}）`:W.picker?`② ${W.picker} 挑选 2 名同伴同摸（已选 ${W.members.length}/${$}）`:`② 点选本轮参与摸石的 ${$} 人（已选 ${W.members.length}/${$}）`,f=g?`<div class="md-run-stone-result is-${s(g.res.color)}">
        <div class="md-run-stone-signal">
          <strong>${s(g.res.title)}</strong>
          <span>${s(g.res.desc)}（好人 ${g.goodCount} · 凶手 ${g.badCount}）</span>
        </div>
        <ul class="md-run-stone-breakdown">${g.detail.map(w=>`<li class="is-${s(w.role)}"><strong>${s(w.name)}</strong><span>${s(w.tag||(w.role==="good"?"好人":"凶手"))}</span></li>`).join("")}</ul>
        <div class="md-run-stone-actions">
          <button type="button" class="md-run-stone-lock" data-stone-lock>${W.locked?"✓ 本轮已锁定（点此解锁重选）":`锁定第 ${I+1} 轮${I+1<O?"并进入下一轮 →":"（完成全部验身）"}`}</button>
          <button type="button" data-stone-clear>清空本轮</button>
        </div>
      </div>`:`<div class="md-run-stone-result is-pending">
        <span>还差 <strong>${Math.max(0,$-W.members.length)}</strong> 人即可自动判定光色（严禁让玩家看到手机屏幕）</span>
        ${W.members.length?'<button type="button" data-stone-clear>清空本轮</button>':""}
      </div>`;G.innerHTML=`${r}
        <div class="md-run-stone-members">
          <strong>${s(y)}</strong>
          <div class="md-run-stone-grid">${i.players.map(w=>{const H=W.members.includes(w.name),K=v&&W.picker===w.name,Y=!H&&W.members.length>=$;return`<button type="button" class="md-run-stone-person is-${s(w.role)}${H?" is-selected":""}" data-stone-member="${s(w.name)}"${Y?" disabled":""}>
              <strong>${s(w.name)}${K?" · 发起":""}</strong>
              <span>${s(w.tag||(w.role==="good"?"好人":"凶手"))}</span>
            </button>`}).join("")}</div>
        </div>
        ${f}`}const _=n.querySelector("[data-stone-history]");if(_){const v=e.rounds.map((g,r)=>({r:g,i:r})).filter(({r:g})=>g.members.length===$);v.length?_.innerHTML=`<div class="md-run-stone-log">
          <strong>五轮验身记录</strong>
          <ol>${v.map(({r:g,i:r})=>{const y=zt(i,g.members),f=r===0?"统票3人":g.picker?`${g.picker}发起`:`第${r+1}轮`;return`<li class="is-${s(y.res.color)}">
              <button type="button" data-stone-round="${r}">第${r+1}轮</button>
              <span>${s(f)}：${s(g.members.join("、"))}</span>
              <strong>${y.isGood?"🟢 青绿":"🔴 血红"}（${y.goodCount}好${y.badCount}凶）</strong>
            </li>`}).join("")}</ol>
        </div>`:_.innerHTML=""}}function te(){for(const t of xt.keys())jt(t)}function pt(t){const n=Vt.find(r=>Number(r.dataset.runBattle)===t),i=Mt.get(t),e=At[t];if(!n||!i||!e)return;const $=i.players.filter(r=>!e.dead[r.name]),O=i.players.find(r=>r.name===e.activePlayer)||i.players[0],D=!!O?.halfPrice,x=i.cells.flatMap(r=>[{key:`${r.id}:top`,loc:r.name,layer:"上层",...r.top},{key:`${r.id}:bot`,loc:r.name,layer:"下层",...r.bot}]),p=x.filter(r=>r.kind==="item"),B=p.filter(r=>!e.searched[r.key]).length,Z=x.filter(r=>e.searched[r.key]).length,F=n.querySelector("[data-battle-sub]");F&&(F.textContent=$.length<=2?`⚠️ 存活仅剩 ${$.length} 人，已达终局条件，可结束本轮进入灵石结局！`:B===0?"⚠️ 宝箱物品已全部搜空！即日起停止搜宝，仅进行报杀结算。":`固定顺序不可倒序 · 当前第 ${e.round} 时辰`);const I=n.querySelector("[data-battle-pills]");I&&(I.innerHTML=`<span class="md-run-battle-pill${$.length<=2?" is-warn":""}">存活 ${$.length}/${i.players.length}</span>
        <span class="md-run-battle-pill${B===0?" is-warn":""}">剩宝 ${B}/${p.length}</span>
        <span class="md-run-battle-pill">已搜 ${Z}/${x.length}</span>`);const W=n.querySelector("[data-battle-flags]");if(W){const r=Array.isArray(i.flags)?i.flags:[];W.innerHTML=r.map(y=>{const f=!!e.flags[y.id];return`<button type="button" class="md-run-battle-flag${f?" is-done":""}" data-battle-flag="${s(y.id)}">${f?"✓ ":"☐ "}${s(y.label)}</button>`}).join("")}const G=n.querySelector("[data-battle-roster]");G&&(G.innerHTML=i.players.map((r,y)=>{const f=!!e.dead[r.name];return`<div class="md-run-battle-player${r.name===e.activePlayer?" is-active":""}${f?" is-dead":""}">
          <button type="button" class="md-run-battle-pselect" data-battle-player="${s(r.name)}">
            <strong>${y+1}. ${s(r.name)}${f?" ☠":""}</strong>
            <span>${s(r.skill||"无技能")}</span>
          </button>
          <button type="button" class="md-run-battle-pdead" data-battle-dead="${s(r.name)}" title="切换存活/阵亡">${f?"复活":"阵亡"}</button>
        </div>`}).join(""));for(const r of n.querySelectorAll("[data-battle-tab]")){const y=r.dataset.battleTab===e.tab;r.setAttribute("aria-selected",String(y)),r.classList.toggle("is-active",y)}const _=n.querySelector("[data-battle-panel]");if(_)if(e.tab==="map"){const r=(y,f,w,H)=>{const K=`${y}:${f}`,Y=e.searched[K],rt=Number(H.price)||0,M=rt?D?`${Math.round(rt/2)}两(半价)`:`${rt}两`:"";return`<button type="button" class="md-run-battle-slot is-${s(H.kind||"coin")}${Y?" is-taken":""}" data-battle-slot="${s(K)}">
            <span class="md-run-battle-slot-top"><em>${w}</em><strong>${s(H.name)}</strong></span>
            <span class="md-run-battle-slot-sub">${Y?`✓ ${s(Y)}已搜`:M||"直接领银"}</span>
          </button>`};_.innerHTML=`<div class="md-run-battle-map-bar">
            <span>当前接待：<strong>${s(O?.name||"")}</strong>${D?' <mark class="md-run-highlight is-gate">开箱半价已自动折算</mark>':""}${O?.searches===2?' <mark class="md-run-highlight is-number">每轮可搜 2 地</mark>':""}</span>
          </div>
          <div class="md-run-battle-grid">${i.cells.map(y=>`<div class="md-run-battle-cell">
            <h6>${s(y.name)}</h6>
            <div class="md-run-battle-layers">
              ${r(y.id,"top","上",y.top)}
              ${r(y.id,"bot","下",y.bot)}
            </div>
          </div>`).join("")}</div>`}else{const r=String(e.round),y=Array.isArray(e.kills[r])?e.kills[r]:[],f=Array.isArray(i.weapons)?i.weapons:[],w=new Map(f.map(h=>[h.name,h])),H=[],K=new Map,Y=new Map,rt=new Map;for(const h of y){K.has(h.weapon)&&K.get(h.weapon)!==h.killer?H.push(`⚠️ 【${h.weapon}】在本时辰被 ${K.get(h.weapon)} 与 ${h.killer} 重复使用（严禁同轮传用）！`):K.set(h.weapon,h.killer),Y.set(h.killer,(Y.get(h.killer)||0)+1);const U=`${h.killer}->${h.target}`;rt.set(U,(rt.get(U)||0)+1)}for(const[h,U]of Y){const nt=i.players.find(dt=>dt.name===h),J=Number(nt?.maxKills)||1;U>J&&H.push(`⚠️ ${h} 本时辰已报杀 ${U} 次（上限 ${J} 次）！`)}for(const[h,U]of rt)if(U>1){const[nt,J]=h.split("->");H.push(`⚠️ ${nt} 同轮重复击杀 ${J}（不可同杀 1 人）！`)}const M=new Map;for(const h of y){const nt=w.get(h.weapon)?.severity||"致伤";M.has(h.target)||M.set(h.target,[]),M.get(h.target).push(nt)}const Q=M.size?`<ul class="md-run-battle-announce-list">${[...M.entries()].map(([h,U])=>{const nt=`${r}:${h}`,J=e.resolved[nt]||"",dt=U.map(Ct=>Ct==="致命"?"【致命】需免死防具":"【致伤】需防伤防具").join(" ＋ ");return`<li class="${J?`is-${J}`:""}">
                <div>
                  <strong>${s(h)}</strong> 受到 <em>${s(dt)}</em>
                  ${J==="blocked"?" <small>（已验防具并收回）</small>":J==="killed"?" <small>（无防具已阵亡 · 收全卡）</small>":""}
                </div>
                <div class="md-run-battle-resolve-btns">
                  <button type="button" data-battle-resolve="${s(h)}:blocked">✓ 防具抵挡</button>
                  <button type="button" data-battle-resolve="${s(h)}:killed">☠ 标记阵亡</button>
                </div>
              </li>`}).join("")}</ul>`:'<p class="md-run-world-empty">本时辰暂无报杀记录。</p>';_.innerHTML=`<div class="md-run-battle-round-bar">
            <strong>第 ${e.round} 时辰 · 杀人报备（仅 DM 可见）</strong>
            <div>
              ${e.round>1?'<button type="button" data-battle-round-step="-1">← 上一时辰</button>':""}
              <button type="button" data-battle-round-step="1">进入第 ${e.round+1} 时辰 →</button>
            </div>
          </div>
          <div class="md-run-battle-form">
            <label>报杀人<select data-battle-killer>${i.players.map(h=>`<option value="${s(h.name)}"${h.name===e.activePlayer?" selected":""}>${s(h.name)}${e.dead[h.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <label>使用武器<select data-battle-weapon>${f.map(h=>`<option value="${s(h.name)}">${s(h.name)}（${s(h.severity)}）</option>`).join("")}</select></label>
            <label>被杀目标<select data-battle-target>${i.players.map(h=>`<option value="${s(h.name)}"${h.name!==e.activePlayer&&!e.dead[h.name],""}>${s(h.name)}${e.dead[h.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <button type="button" class="md-run-battle-add-kill" data-battle-add-kill>＋ 记录报杀</button>
          </div>
          ${H.length?`<div class="md-run-battle-warnings">${H.map(h=>`<p>${s(h)}</p>`).join("")}</div>`:""}
          <div class="md-run-battle-kill-list">
            <strong>秘密报备明细（含武器名 · 严禁朗读武器名）</strong>
            ${y.length?`<ol>${y.map((h,U)=>{const nt=w.get(h.weapon)?.severity||"";return`<li><span><strong>${s(h.killer)}</strong> 用 <em>${s(h.weapon)}</em>（${s(nt)}）杀 <strong>${s(h.target)}</strong></span><button type="button" data-battle-del-kill="${U}">删</button></li>`}).join("")}</ol>`:'<p class="md-run-world-empty">尚未录入本时辰报杀。</p>'}
          </div>
          <div class="md-run-battle-announce">
            <strong>📢 公开宣读稿（已隐藏武器名 · 宣读前禁临时交易）</strong>
            ${Q}
          </div>`}const v=n.querySelector("[data-battle-history-count]"),g=n.querySelector("[data-battle-history-body]");if(v&&g){const r=Object.entries(e.kills).filter(([,f])=>Array.isArray(f)&&f.length>0).sort((f,w)=>Number(f[0])-Number(w[0])),y=r.reduce((f,[,w])=>f+w.length,0);v.textContent=`(${y})`,g.innerHTML=r.length?`<ul class="md-run-world-log-list">${r.map(([f,w])=>`<li>
            <strong>第${s(f)}时辰</strong>
            <span>${s(w.map(H=>`${H.killer}→${H.target}(${H.weapon})`).join("；"))}</span>
          </li>`).join("")}</ul>`:'<p class="md-run-world-empty">尚无报杀记录。</p>'}}function ee(){for(const t of Mt.keys())pt(t)}function Ut(t){return String(t||"").split(" ").filter(Boolean).every(n=>{const[i,e]=n.split("=");return ct[i]===e})}function he(){if(!T)return;const t=new Map(T.items.map(n=>[n.id,n]));for(const n of d.querySelectorAll("[data-run-cheat-links]")){const i=Number(n.dataset.runCheatLinks),e=n.querySelector("[data-cheat-step-chips]");if(!e)continue;const $=V[i]||[];e.innerHTML=$.map(O=>{const D=t.get(O);if(!D)return"";const x=D.kind==="qa",p=!x&&!!q.solved[O],B=x?"🛡":p?"✓":"○";return`<button type="button" class="md-run-cheat-chip${x?" is-qa":""}${p?" is-solved":""}" data-cheat-jump="${s(O)}"><span>${B}</span>${s(D.title)}</button>`}).join("")}}function it(t=""){if(!T||!N)return;const n=T.items,i=n.filter(r=>r.kind!=="qa"),e=i.filter(r=>!!q.solved[r.id]).length,$=V[tt]||[],O=new Set($);q.group==="__step__"&&!$.length&&(q.group="__all__"),k&&(k.setAttribute("aria-pressed",String(st)),k.classList.toggle("is-active",st),k.textContent=st?"← 返回流程":`开本小抄${i.length?` · ${e}/${i.length}`:""}`);const D=N.querySelector("[data-cheat-progress]");D&&(D.textContent=i.length?`真相已破 ${e} / ${i.length}`:`共 ${n.length} 条`,D.classList.toggle("is-complete",i.length>0&&e===i.length));const x=N.querySelector("[data-cheat-search]"),p=N.querySelector("[data-cheat-clear-search]");x&&x.value!==q.query&&(x.value=q.query),p&&(p.hidden=!q.query);const B=Array.isArray(T.groups)?T.groups:[],Z=[...$.length?[{id:"__step__",label:"本步相关",count:$.filter(r=>n.some(y=>y.id===r)).length}]:[],{id:"__all__",label:"全部",count:n.length},...B.map(r=>({id:r.id,label:r.label,count:n.filter(y=>y.group===r.id).length}))],F=N.querySelector("[data-cheat-tabs]");F&&(F.innerHTML=Z.map(r=>{const y=q.group===r.id;return`<button type="button" role="tab" aria-selected="${y}" class="md-run-cheat-tab${y?" is-active":""}${r.id==="__step__"?" is-step":""}" data-cheat-group="${s(r.id)}">${s(r.label)} <small>${r.count}</small></button>`}).join(""));const I=Array.isArray(T.roles)?T.roles:[],W=N.querySelector("[data-cheat-roles]");W&&(I.length?(W.hidden=!1,W.innerHTML=`<span class="md-run-cheat-roles-label">按持卡角色：</span>
          <button type="button" class="md-run-cheat-role${q.role?"":" is-active"}" data-cheat-role="">全部</button>
          ${I.map(r=>`<button type="button" class="md-run-cheat-role${q.role===r?" is-active":""}" data-cheat-role="${s(r)}">${s(r)}</button>`).join("")}`):W.hidden=!0);const G=q.query.trim().toLowerCase(),_=n.filter(r=>!(q.group==="__step__"&&!O.has(r.id)||q.group!=="__all__"&&q.group!=="__step__"&&r.group!==q.group||q.role&&!(Array.isArray(r.roles)&&r.roles.includes(q.role))||G&&![r.title,r.tag,...r.roles||[],...r.holders||[],...r.steps||[],...r.traps||[],r.answer,...(r.branchNotes||[]).map(([,f])=>f)].filter(Boolean).join(" ").toLowerCase().includes(G))),v=N.querySelector("[data-cheat-list]");v&&(_.length?v.innerHTML=_.map(r=>{const y=r.kind==="qa",f=!y&&!!q.solved[r.id],w=O.has(r.id),H=!!q.expanded[r.id]||!!G,K=Array.isArray(r.steps)?r.steps:[],Y=y?K.length:Math.min(K.length,Math.max(1,Number(q.revealed[r.id])||1)),rt=!!q.answers[r.id],M=(Array.isArray(r.branchNotes)?r.branchNotes:[]).filter(([J])=>Ut(J)),Q=Array.isArray(r.holders)?r.holders:[],h=Array.isArray(r.traps)?r.traps:[],U=Array.isArray(r.roles)?r.roles:[],nt=H?`<div class="md-run-cheat-card-body">
            ${M.length?`<div class="md-run-cheat-branches">${M.map(([,J])=>`<p>⚡ <strong>本场分支口径：</strong>${ot(J)}</p>`).join("")}</div>`:""}
            ${Q.length?`<div class="md-run-cheat-holders">
              <strong>📌 持卡点名</strong>
              <ul>${Q.map(J=>`<li>${ot(J)}</li>`).join("")}</ul>
            </div>`:""}
            ${K.length?`<div class="md-run-cheat-steps">
              <div class="md-run-cheat-steps-head">
                <strong>${y?"🛡 推土机防杠 / 标准口径":`🪜 递进引导（当前第 ${Y} / ${K.length} 级 · 防剧透）`}</strong>
                ${!y&&Y>1?`<button type="button" data-cheat-reset-hint="${s(r.id)}">收回到第 1 级</button>`:""}
              </div>
              <ol>${K.slice(0,Y).map((J,dt)=>`<li class="is-level-${Math.min(4,dt+1)}"><em>${y?`要点 ${dt+1}`:`第 ${dt+1} 级`}</em><div>${ot(J)}</div></li>`).join("")}</ol>
              ${y?"":`<div class="md-run-cheat-step-actions">
                ${Y<K.length?`<button type="button" class="md-run-cheat-more" data-cheat-more="${s(r.id)}">＋ 推进一步提示 (${Y}/${K.length})</button>`:'<span class="md-run-cheat-maxed">已展开全部阶梯提示</span>'}
                ${r.answer?`<button type="button" class="md-run-cheat-ans-btn${rt?" is-open":""}" data-cheat-answer="${s(r.id)}">${rt?"🙈 隐藏底牌":"👁 查看完整底牌"}</button>`:""}
              </div>`}
            </div>`:""}
            ${r.answer&&(rt||y)?`<div class="md-run-cheat-answer"><strong>🎯 ${y?"一句话收口":"真相底牌（仅 DM 核对）"}</strong><p>${ot(r.answer)}</p></div>`:""}
            ${h.length?`<div class="md-run-cheat-traps">
              <strong>⚠️ 红鲱鱼 / 误区防堵</strong>
              <ul>${h.map(J=>`<li>${ot(J)}</li>`).join("")}</ul>
            </div>`:""}
          </div>`:"";return`<article class="md-run-cheat-card${y?" is-qa":""}${f?" is-solved":""}${H?" is-expanded":""}" data-cheat-card="${s(r.id)}">
            <header class="md-run-cheat-card-head">
              <button type="button" class="md-run-cheat-card-toggle" data-cheat-expand="${s(r.id)}" aria-expanded="${H}">
                <span class="md-run-cheat-caret">${H?"▾":"▸"}</span>
                <span class="md-run-cheat-title-wrap">
                  <strong>${s(r.title)}</strong>
                  <span class="md-run-cheat-meta">
                    ${w?'<em class="is-step">本步</em>':""}
                    ${r.tag?`<em>${s(r.tag)}</em>`:""}
                    ${U.map(J=>`<em class="is-role">${s(J)}</em>`).join("")}
                  </span>
                </span>
              </button>
              ${y?'<span class="md-run-cheat-qa-pill">防杠</span>':`<button type="button" class="md-run-cheat-solve${f?" is-solved":""}" data-cheat-solve="${s(r.id)}">${f?"✓ 已破":"☐ 未破"}</button>`}
            </header>
            ${nt}
          </article>`}).join(""):v.innerHTML='<p class="md-run-cheat-empty">没有匹配的小抄条目，换个关键词或点「全部」查看。</p>');const g=P?.querySelector("[data-cheat-return-label]");if(g){const r=C[tt]?.querySelector("h4")?.textContent||`第 ${tt+1} 步`;g.textContent=`停在 ${tt+1}/${C.length} · ${r}`}if(he(),t){const r=globalThis.CSS?.escape?CSS.escape(t):String(t).replace(/["\\]/g,"\\$&");N.querySelector(`[data-cheat-card="${r}"]`)?.scrollIntoView({block:"nearest"})}}function bt(t,{focusId:n="",group:i=""}={}){if(!(!T||!N)){if(t&&!st&&et&&(vt=et.scrollTop),st=!!t,i&&(q.group=i,i==="__step__"&&!n))for(const e of V[tt]||[])q.expanded[e]===void 0&&(q.expanded[e]=!0);if(n){q.expanded={...q.expanded};for(const e of V[tt]||[])q.expanded[e]=e===n;q.expanded[n]=!0,q.role="",q.query=""}d.classList.toggle("is-cheat-open",st),X&&(X.hidden=st),N.hidden=!st,C.forEach((e,$)=>{e.hidden=st||$!==tt}),L.hidden=st,E.hidden=st,b.hidden=st,P&&(P.hidden=!st),it(n),et&&(st&&!n?et.scrollTop=0:st||(et.scrollTop=vt)),z()}}function fe(t){return t?t==="直发"||t==="附发"||t==="联动"||t==="联动直发"||t==="私发"?"direct":t==="报点"||t==="索要"?"ask":t==="可埋"||t==="搜到才给"?"special":t==="卷宗"||t==="列表"||t==="道具"?"public":"neutral":"neutral"}function gt(t){const n=Yt.find(M=>Number(M.dataset.runClue)===t),i=qt.get(t),e=ht[t];if(!n||!i||!e)return;const $=i.unit||"张",O=Array.isArray(i.groups)?i.groups:[];!O.some(M=>M.id===e.group)&&O[0]&&(e.group=O[0].id);const D=M=>Math.max(1,Number(M?.count)||1);let x=0,p=0,B=0,Z=0;const F=[];for(const M of O){const Q=Array.isArray(M.cards)?M.cards:[],h=[];for(const U of Q){const nt=D(U);x+=nt;const J=e.items[U.id]||"";J==="sent"?p+=nt:J==="buried"||J==="missed"?B+=nt:(Z+=1,h.push(U))}h.length&&F.push({group:M,cards:h})}const I=p+B,W=Math.max(0,x-I),G=n.querySelector("[data-clue-progress]");G&&(W===0?G.textContent=B?`✓ 本轮已齐 · 已发 ${p}/${x}${$}（${B}${$} 埋/未搜）`:`✓ 本轮已齐 · ${p}/${x}${$}`:G.textContent=B?`已发 ${p}/${x}${$} · 埋/未搜 ${B} · 待发 ${W}${$}`:`已发 ${p}/${x}${$} · 待发 ${W}${$}`,G.classList.toggle("is-complete",W===0));const _=n.querySelector("[data-clue-pending-toggle]");_&&(_.setAttribute("aria-pressed",String(e.onlyPending)),_.classList.toggle("is-active",e.onlyPending),_.textContent=e.onlyPending?`显示全部 (待发 ${Z})`:`只看未发 (${Z})`);const v=n.querySelector("[data-clue-search]"),g=n.querySelector("[data-clue-clear-search]");v&&v.value!==e.query&&(v.value=e.query),g&&(g.hidden=!e.query);const r=n.querySelector("[data-clue-tabs]");r&&(r.innerHTML=O.map(M=>{const Q=Array.isArray(M.cards)?M.cards:[];let h=0,U=0;for(const dt of Q){const Ct=D(dt);h+=Ct,e.items[dt.id]&&(U+=Ct)}const nt=h>0&&U===h,J=!e.query.trim()&&M.id===e.group;return`<button type="button" role="tab" aria-selected="${J}" class="md-run-clue-tab${J?" is-active":""}${nt?" is-done":""}" data-clue-group="${s(M.id)}">
          <strong>${s(M.label)}</strong>
          <span>${nt?`✓ ${U}/${h}${s($)}`:`${U}/${h}${s($)}`}</span>
        </button>`}).join(""));const y=e.query.trim().toLowerCase(),f=O.find(M=>M.id===e.group)||O[0];let w=[];if(y)for(const M of O)for(const Q of Array.isArray(M.cards)?M.cards:[])[M.label,Q.code,Q.name,Q.mode,Q.trigger,Q.next,...Array.isArray(Q.branchHints)?Q.branchHints.map(([,U])=>U):[]].filter(Boolean).join(" ").toLowerCase().includes(y)&&w.push({group:M,card:Q});else f&&(w=(Array.isArray(f.cards)?f.cards:[]).map(M=>({group:f,card:M})));e.onlyPending&&(w=w.filter(({card:M})=>!e.items[M.id]));const H=n.querySelector("[data-clue-bar]");if(H){if(y)H.hidden=!1,H.innerHTML=`<span class="md-run-clue-note">跨角色搜索命中 <strong>${w.length}</strong> 条线索卡${e.onlyPending?"（仅未发）":""}</span>`;else if(f){const Q=(Array.isArray(f.cards)?f.cards:[]).filter(U=>U.starter),h=Q.filter(U=>!e.items[U.id]);f.note||Q.length?(H.hidden=!1,H.innerHTML=`${f.note?`<span class="md-run-clue-note">${ot(f.note)}</span>`:"<span></span>"}
            ${h.length?`<button type="button" class="md-run-clue-batch" data-clue-batch-starter="${s(f.id)}">⚡ 一键发齐本角色起手卡 (${h.length})</button>`:Q.length?'<span class="md-run-clue-batch-done">✓ 起手卡已发齐</span>':""}`):(H.hidden=!0,H.innerHTML="")}}const K=n.querySelector("[data-clue-list]");if(K)if(!w.length)K.innerHTML=`<p class="md-run-clue-empty">${y?"没有匹配的线索卡，换个关键词或点「清空」查看。":"当前视图下没有待发线索卡 ✓"}</p>`;else{const M=!!y;K.innerHTML=w.map(({group:Q,card:h})=>{const U=e.items[h.id]||"",nt=D(h),J=h.exception==="buried"||h.exception==="missed"?h.exception:"",dt=!!(J&&U===J),Ct=J==="buried"?dt?"✓ 已埋掉":"标记埋掉":dt?"✓ 没搜到":"标记没搜到",ae=(Array.isArray(h.branchHints)?h.branchHints:[]).filter(([Jt])=>Ut(Jt)),be=U==="sent"?"✓":U==="buried"?"埋":U==="missed"?"×":"";return`<article class="md-run-clue-item${U?` is-${U}`:""}${h.alert?" is-alert":""}${h.court?" is-court":""}" data-clue-item="${s(h.id)}">
            <button type="button" class="md-run-clue-main" data-clue-toggle="${s(h.id)}" aria-pressed="${U==="sent"}">
              <span class="md-run-clue-box" aria-hidden="true">${be}</span>
              <span class="md-run-clue-info">
                <span class="md-run-clue-title-row">
                  ${M?`<em class="md-run-clue-role">${s(Q.label)}</em>`:""}
                  ${h.code?`<code class="md-run-clue-code">${s(h.code)}</code>`:""}
                  <strong>${s(h.name)}</strong>
                  ${nt>1?`<em class="md-run-clue-count">×${nt}${s($)}</em>`:""}
                  ${h.mode?`<em class="md-run-clue-mode is-${fe(h.mode)}">${s(h.mode)}</em>`:""}
                  ${h.court?'<em class="md-run-clue-court">可呈堂</em>':""}
                </span>
                ${h.trigger?`<span class="md-run-clue-meta"><b>怎么发：</b>${ot(h.trigger)}</span>`:""}
                ${h.next?`<span class="md-run-clue-next"><b>发完做：</b>${ot(h.next)}</span>`:""}
                ${ae.length?ae.map(([,Jt])=>`<span class="md-run-clue-branch">⚡ ${ot(Jt)}</span>`).join(""):""}
              </span>
            </button>
            ${J?`<button type="button" class="md-run-clue-exc${dt?" is-active":""}" data-clue-exc="${s(h.id)}:${J}" aria-pressed="${dt}">${Ct}</button>`:""}
          </article>`}).join("")}const Y=n.querySelector("[data-clue-audit-count]"),rt=n.querySelector("[data-clue-audit-body]");Y&&rt&&(Y.textContent=Z?`(还差 ${W}${$} · ${Z} 项)`:"(✓ 全部已处理)",F.length?rt.innerHTML=`<div class="md-run-clue-audit-groups">${F.map(({group:M,cards:Q})=>`<div class="md-run-clue-audit-group">
          <div class="md-run-clue-audit-head">
            <strong>${s(M.label)}（待发 ${Q.reduce((h,U)=>h+D(U),0)}${s($)}）</strong>
            <button type="button" data-clue-jump="${s(M.id)}">切到此人</button>
          </div>
          <ul>${Q.map(h=>`<li>
            <span class="md-run-clue-audit-text">${h.code?`<code>${s(h.code)}</code> `:""}<strong>${s(h.name)}</strong>${h.mode?`<em>${s(h.mode)}</em>`:""}${h.trigger?`<small> — ${s(h.trigger)}</small>`:""}</span>
            <button type="button" data-clue-toggle="${s(h.id)}">标记已发</button>
          </li>`).join("")}</ul>
        </div>`).join("")}</div>`:rt.innerHTML='<p class="md-run-clue-empty">本轮所有线索卡均已发放或记录完结，可以推进下一步。</p>')}function se(){for(const t of qt.keys())gt(t)}function Gt(){for(const t of Et)t.value=ct[t.dataset.runChoice];for(const t of wt)t.hidden=!Ut(t.dataset.runBranch);se(),it()}function Nt(){for(const[t,n]of ut.entries()){const i=C[t].querySelector(".md-run-timer");if(!i)continue;n.end&&(n.left=Math.max(0,n.end-Date.now()),n.left||(n.end=0,n.announced=!0,z()));const e=Math.ceil(n.left/1e3);i.querySelector("output").textContent=`${Math.floor(e/60)}:${String(e%60).padStart(2,"0")}`;const $=i.querySelector('[role="status"]'),O=n.announced?"时间到，可结束公聊或加时。":"";$.textContent!==O&&($.textContent=O);const D=i.querySelector('[data-run-clock="toggle"]');D.textContent=n.end?"暂停":"开始",D.disabled=!n.left&&!n.end}}function Pt(t){if(!Number.isInteger(t)||t<0||t>=C.length)return;const n=ut[tt];t!==tt&&n.end&&(n.left=Math.max(0,n.end-Date.now()),n.end=0,n.announced=n.left===0),C.forEach((i,e)=>{i.hidden=st||e!==t}),tt=t,S.value=String(tt),m.value=tt+1,b.textContent=`${tt+1} / ${C.length}`,L.disabled=tt===0,E.disabled=tt===C.length-1,!st&&et&&(et.scrollTop=0),it(),z(),Nt()}const Kt=(t=!1)=>{d.open||(d.showModal(),Nt(),Wt=setInterval(()=>{if(!d.isConnected){clearInterval(Wt);return}Nt()},250)),t&&T&&bt(!0)};A.addEventListener("click",()=>Kt(!1)),R?.addEventListener("click",()=>Kt(!0)),k?.addEventListener("click",()=>{!st&&(V[tt]||[]).length&&q.group==="__all__"?bt(!0,{group:"__step__"}):bt(!st)}),d.addEventListener("cancel",t=>{st&&(t.preventDefault(),bt(!1))}),d.querySelector("[data-run-close]").addEventListener("click",()=>d.close()),d.querySelector("[data-run-new]").addEventListener("click",()=>{if(window.confirm("新开一场会重置本场步骤、计时、发卡记录、小抄进度和已选选项。继续吗？")){for(const t of Object.keys(ct))ct[t]="";for(const t of d.querySelectorAll("audio"))t.pause(),t.readyState&&(t.currentTime=0);C.forEach((t,n)=>{ut[n]={left:Number(t.dataset.minutes)*6e4,end:0,announced:!1}});for(const[t,n]of yt)kt[t]=Tt(n);for(const[t,n]of xt)St[t]=It(n);for(const[t,n]of Mt)At[t]=Ot(n);for(const[t,n]of qt)ht[t]=Dt(n);q=lt(),st&&bt(!1),Gt(),Xt(),te(),ee(),se(),Pt(0)}}),d.addEventListener("close",()=>{clearInterval(Wt),A.focus({preventScroll:!0})}),L.addEventListener("click",()=>Pt(tt-1)),E.addEventListener("click",()=>Pt(tt+1)),S.addEventListener("change",()=>Pt(Number(S.value)));for(const t of Et)t.addEventListener("change",()=>{ct[t.dataset.runChoice]=t.value,Gt(),z()});d.addEventListener("click",t=>{if(T){if(t.target.closest("[data-cheat-return]")){bt(!1);return}if(t.target.closest("[data-cheat-open-step]")){for(const v of V[tt]||[])q.expanded[v]=!0;bt(!0,{group:"__step__"});return}const p=t.target.closest("[data-cheat-jump]");if(p){const v=p.dataset.cheatJump;bt(!0,{focusId:v,group:"__step__"});return}if(t.target.closest("[data-cheat-clear-search]")){q.query="",it(),N?.querySelector("[data-cheat-search]")?.focus();return}if(t.target.closest("[data-cheat-collapse-all]")){q.expanded={},q.query="",z(),it();return}const B=t.target.closest("[data-cheat-group]");if(B){if(q.group=B.dataset.cheatGroup,q.group==="__step__"){const v=V[tt]||[];if(v.every(g=>!q.expanded[g]))for(const g of v)q.expanded[g]=!0}z(),it();return}const Z=t.target.closest("[data-cheat-role]");if(Z){const v=Z.dataset.cheatRole;q.role=q.role===v?"":v,z(),it();return}const F=t.target.closest("[data-cheat-expand]");if(F){const v=F.dataset.cheatExpand;q.expanded[v]=!q.expanded[v],z(),it();return}const I=t.target.closest("[data-cheat-solve]");if(I){const v=I.dataset.cheatSolve;q.solved[v]=!q.solved[v],z(),it();return}const W=t.target.closest("[data-cheat-more]");if(W){const v=W.dataset.cheatMore,g=T.items.find(f=>f.id===v),r=Array.isArray(g?.steps)?g.steps.length:1,y=Math.max(1,Number(q.revealed[v])||1);q.revealed[v]=Math.min(r,y+1),q.expanded[v]=!0,z(),it();return}const G=t.target.closest("[data-cheat-reset-hint]");if(G){const v=G.dataset.cheatResetHint;q.revealed[v]=1,z(),it();return}const _=t.target.closest("[data-cheat-answer]");if(_){const v=_.dataset.cheatAnswer;q.answers[v]=!q.answers[v],q.expanded[v]=!0,z(),it();return}}const n=t.target.closest("[data-run-clue]");if(n){const x=Number(n.dataset.runClue),p=qt.get(x),B=ht[x];if(p&&B){const Z=t.target.closest("[data-clue-group]");if(Z){B.group=Z.dataset.clueGroup,B.query="",z(),gt(x);return}const F=t.target.closest("[data-clue-jump]");if(F){B.group=F.dataset.clueJump,B.query="",z(),gt(x),n.querySelector("[data-clue-tabs]")?.scrollIntoView({block:"nearest"});return}if(t.target.closest("[data-clue-pending-toggle]")){B.onlyPending=!B.onlyPending,z(),gt(x);return}if(t.target.closest("[data-clue-clear-search]")){B.query="",gt(x),n.querySelector("[data-clue-search]")?.focus();return}const I=t.target.closest("[data-clue-batch-starter]");if(I){const _=I.dataset.clueBatchStarter,v=(p.groups||[]).find(g=>g.id===_);if(v&&Array.isArray(v.cards)){for(const g of v.cards)g.starter&&!B.items[g.id]&&(B.items[g.id]="sent");z(),gt(x)}return}const W=t.target.closest("[data-clue-toggle]");if(W){const _=W.dataset.clueToggle;B.items[_]==="sent"?delete B.items[_]:B.items[_]="sent",z(),gt(x);return}const G=t.target.closest("[data-clue-exc]");if(G){const[_,v]=G.dataset.clueExc.split(":");_&&(v==="buried"||v==="missed")&&(B.items[_]===v?delete B.items[_]:B.items[_]=v,z(),gt(x));return}}}const i=t.target.closest("[data-run-battle]");if(i){const x=Number(i.dataset.runBattle),p=At[x];if(p){const B=t.target.closest("[data-battle-flag]");if(B){const g=B.dataset.battleFlag;p.flags[g]=!p.flags[g],z(),pt(x);return}const Z=t.target.closest("[data-battle-player]");if(Z){p.activePlayer=Z.dataset.battlePlayer,z(),pt(x);return}const F=t.target.closest("[data-battle-dead]");if(F){const g=F.dataset.battleDead;p.dead[g]=!p.dead[g],z(),pt(x);return}const I=t.target.closest("[data-battle-tab]");if(I){p.tab=I.dataset.battleTab,z(),pt(x);return}const W=t.target.closest("[data-battle-slot]");if(W){const g=W.dataset.battleSlot;p.searched[g]?delete p.searched[g]:p.searched[g]=p.activePlayer||"已搜",z(),pt(x);return}const G=t.target.closest("[data-battle-round-step]");if(G){const g=Number(G.dataset.battleRoundStep);p.round=Math.max(1,p.round+g),z(),pt(x);return}if(t.target.closest("[data-battle-add-kill]")){const g=i.querySelector("[data-battle-killer]")?.value,r=i.querySelector("[data-battle-weapon]")?.value,y=i.querySelector("[data-battle-target]")?.value;if(g&&r&&y){const f=String(p.round),w=Array.isArray(p.kills[f])?[...p.kills[f]]:[];w.push({killer:g,weapon:r,target:y}),p.kills[f]=w,z(),pt(x)}return}const _=t.target.closest("[data-battle-del-kill]");if(_){const g=Number(_.dataset.battleDelKill),r=String(p.round),y=Array.isArray(p.kills[r])?[...p.kills[r]]:[];Number.isInteger(g)&&g>=0&&g<y.length&&(y.splice(g,1),p.kills[r]=y,z(),pt(x));return}const v=t.target.closest("[data-battle-resolve]");if(v){const[g,r]=v.dataset.battleResolve.split(":"),y=`${p.round}:${g}`;p.resolved[y]===r?(delete p.resolved[y],r==="killed"&&(p.dead[g]=!1)):(p.resolved[y]=r,r==="killed"&&(p.dead[g]=!0)),z(),pt(x);return}}}const e=t.target.closest("[data-run-stone]");if(e){const x=Number(e.dataset.runStone),p=xt.get(x),B=St[x];if(p&&B){const Z=Number(p.groupSize)||3,F=t.target.closest("[data-stone-round]");if(F){const _=Number(F.dataset.stoneRound);Number.isInteger(_)&&_>=0&&_<B.rounds.length&&(B.activeRound=_,z(),jt(x));return}const I=B.rounds[B.activeRound],W=t.target.closest("[data-stone-picker]");if(W&&I&&B.activeRound>0){const _=W.dataset.stonePicker;if(I.picker!==_){const v=I.picker;I.picker=_;const g=I.members.filter(r=>r!==v&&r!==_);I.members=[_,...g].slice(0,Z),I.locked=!1,z(),jt(x)}return}const G=t.target.closest("[data-stone-member]");if(G&&I){const _=G.dataset.stoneMember,v=I.members.indexOf(_);if(v>=0){if(B.activeRound>0&&I.picker===_)return;I.members.splice(v,1),I.locked=!1}else I.members.length<Z&&(I.members.push(_),I.locked=!1);z(),jt(x);return}if(t.target.closest("[data-stone-clear]")&&I){I.members=B.activeRound>0&&I.picker?[I.picker]:[],I.locked=!1,z(),jt(x);return}if(t.target.closest("[data-stone-lock]")&&I&&I.members.length===Z){if(I.locked=!I.locked,I.locked&&B.activeRound+1<B.rounds.length){const _=B.activeRound+1,v=B.rounds[_];if(!v.picker){const g=B.rounds[0]?.members||[],r=new Set(B.rounds.slice(1).map(f=>f.picker).filter(Boolean)),y=p.players.map(f=>f.name).find(f=>!g.includes(f)&&!r.has(f));y&&(v.picker=y,v.members.includes(y)||(v.members=[y]))}B.activeRound=_}z(),jt(x);return}}}const $=t.target.closest("[data-run-world]");if($){const x=Number($.dataset.runWorld),p=kt[x];if(p){const B=t.target.closest("[data-world-player]");if(B){p.activePlayer=B.dataset.worldPlayer,z(),ft(x);return}const Z=t.target.closest("[data-world-place], [data-world-jump]");if(Z){p.selectedPlace=Z.dataset.worldPlace||Z.dataset.worldJump,z(),ft(x),$.querySelector("[data-world-card]")?.scrollIntoView({behavior:"smooth",block:"nearest"});return}const F=t.target.closest("[data-world-toggle-visit]");if(F&&p.activePlayer){const g=F.dataset.worldToggleVisit,r=Array.isArray(p.visits[p.activePlayer])?[...p.visits[p.activePlayer]]:[],y=r.indexOf(g);y>=0?r.splice(y,1):r.push(g),p.visits[p.activePlayer]=r,z(),ft(x);return}if(t.target.closest("[data-world-use-action]")&&p.activePlayer){const g=Number(p.actionsUsed[p.activePlayer])||0;p.actionsUsed[p.activePlayer]=g?0:1,z(),ft(x);return}const W=t.target.closest("[data-world-toggle-exclusive]");if(W){const g=W.dataset.worldToggleExclusive;p.exclusives[g]=!p.exclusives[g],z(),ft(x);return}const G=t.target.closest("[data-world-quick]");if(G){const g=$.querySelector("[data-world-input]");g&&(g.value=g.value?`${g.value}；${G.dataset.worldQuick}`:G.dataset.worldQuick,g.focus());return}const _=t.target.closest("[data-world-add-change]");if(_){const g=_.dataset.worldAddChange,r=$.querySelector("[data-world-input]"),y=$.querySelector("[data-world-cost]"),f=r?.value.trim();if(!f){r?.focus();return}const w=!!y?.checked,H=Array.isArray(p.changes[g])?[...p.changes[g]]:[];H.push({by:p.activePlayer||"玩家",note:f,cost:w}),p.changes[g]=H,w&&p.activePlayer&&(p.actionsUsed[p.activePlayer]=(Number(p.actionsUsed[p.activePlayer])||0)+1),z(),ft(x);return}const v=t.target.closest("[data-world-del-change]");if(v){const[g,r]=v.dataset.worldDelChange.split(":"),y=Number(r),f=Array.isArray(p.changes[g])?[...p.changes[g]]:[];if(Number.isInteger(y)&&y>=0&&y<f.length){const[w]=f.splice(y,1);p.changes[g]=f,w?.cost&&w.by&&Number(p.actionsUsed[w.by])>0&&(p.actionsUsed[w.by]-=1),z(),ft(x)}return}}}const O=t.target.closest("[data-run-clock]")?.dataset.runClock;if(!O)return;Nt();const D=ut[tt];O==="toggle"&&(D.end=D.end?0:D.left?Date.now()+D.left:0),O==="add"&&(D.end?D.end+=3e5:D.left+=3e5,D.announced=!1),O==="reset"&&(D.left=Number(C[tt].dataset.minutes)*6e4,D.end=0,D.announced=!1),z(),Nt()}),d.addEventListener("input",t=>{const n=t.target.closest("[data-clue-search]");if(n){const e=n.closest("[data-run-clue]");if(e){const $=Number(e.dataset.runClue),O=ht[$];O&&(O.query=n.value,gt($))}return}const i=t.target.closest("[data-cheat-search]");!i||!T||(q.query=i.value,it())}),d.addEventListener("keydown",t=>{if(t.key==="Escape"&&t.target.closest("[data-clue-search]")){const i=t.target.closest("[data-run-clue]"),e=i?Number(i.dataset.runClue):-1,$=ht[e];if($?.query){t.preventDefault(),t.stopPropagation(),$.query="",gt(e);return}}if(t.key==="Escape"&&t.target.closest("[data-cheat-search]")&&q.query){t.preventDefault(),t.stopPropagation(),q.query="",it();return}if(t.key!=="Enter")return;const n=t.target.closest("[data-world-input]");n&&(t.preventDefault(),n.closest(".md-run-world-changes")?.querySelector("[data-world-add-change]")?.click())}),Gt(),Xt(),te(),ee(),it(),Pt(tt),l&&Kt()}function Ye(o,l,{includeLive:a=!0}={}){const c=o.querySelectorAll("[data-run-step]"),u=l.find(({deck:m})=>m.classList.contains("md-case-workspace"))?.slides,d=l.find(({deck:m})=>!m.classList.contains("md-case-workspace"))?.slides;if(!c.length)return;const j=o.ownerDocument;function C(m,b,L){const E=j.createElement("details");E.className="md-run-reference";const A=j.createElement("summary");A.textContent=b,E.append(A),E.addEventListener("toggle",()=>{E.open&&E.children.length===1&&L(E)}),(m.querySelector(".md-run-resources")||m).append(E)}function S(m,b){const L=m.querySelector("img")?.cloneNode();L&&b.append(L)}for(const m of c){if(!m.dataset.runReference)continue;let b;try{b=JSON.parse(m.dataset.runReference)}catch{continue}if(!b||typeof b!="object")continue;const{live:L,layout:E,boardStep:A,caseIndices:R}=b;if(a&&Array.isArray(L)&&L.length===2&&L.every(k=>typeof k=="string")){const[k,N]=L,P=j.createElement("aside");P.className="md-run-live";const X=j.createElement("h5");X.textContent="现场整理与更新白板";const et=j.createElement("strong");et.textContent=k;const T=j.createElement("p");if(T.textContent=N,P.append(X,et,T),Array.isArray(E)){const V=j.createElement("ul");V.className="md-run-layout";for(const lt of E){const q=j.createElement("li");q.textContent=lt,V.append(q)}P.append(V)}(m.querySelector(".md-run-resources")||m.querySelector("dl")).before(P)}Number.isInteger(A)&&d?.[A-1]&&C(m,`本步白板 · 第 ${A} 笔`,k=>{const N=d[A-1];S(N,k);const P=j.createElement("p");P.textContent=N.querySelectorAll("dd")[1].textContent,k.append(P)}),!(!Array.isArray(R)||!R.length||!R.every(k=>Number.isInteger(k)&&u?.[k]))&&C(m,`本重案件卡 · ${R.length} 张`,k=>{const N=j.createElement("select");N.setAttribute("aria-label","选择本重案件");const P=j.createElement("div");for(const et of R){const T=j.createElement("option");T.value=String(et),T.textContent=u[et].querySelector("h4").textContent,N.append(T)}const X=()=>{const et=u[Number(N.value)];P.replaceChildren(),S(et,P);const T=et.querySelector(".md-trace-notes").cloneNode(!0);T.className="md-run-case-notes",T.removeAttribute("tabindex"),T.removeAttribute("aria-label"),T.querySelector(".md-linked-board")?.remove(),P.append(T)};N.addEventListener("change",X),k.append(N,P),X()})}}const Pe=[{id:"A",x:24,y:80,w:700,h:430,title:"A · 林家主干与旧案人",note:"血缘、婚姻、恋人三条支线，先画这一块"},{id:"B",x:744,y:80,w:632,h:430,title:"B · 制药、江家、温家、于家",note:"外姓姻亲与共事关系，第二轮补"},{id:"C",x:24,y:530,w:700,h:236,title:"C · 2015.08.15 七名死者",note:"按现场与死亡时间分三组，别按亲疏分组"},{id:"D",x:744,y:530,w:632,h:236,title:"D · 2020 六席与四重改写",note:"席位只有六个，徐光由 DM 扮演"}],oe={kin:{cls:"rg-l-kin",dash:"",note:"亲缘（实线）"},marriage:{cls:"rg-l-marriage",dash:"",note:"婚姻（双线）"},lover:{cls:"rg-l-lover",dash:"6 5",note:"恋人（细虚线）"},affair:{cls:"rg-l-affair",dash:"4 4",note:"秘密关系（赤虚线）"},work:{cls:"rg-l-work",dash:"1 4",note:"从属 / 共事（点线）"},kill:{cls:"rg-l-kill",dash:"",note:"杀害（红箭头）"}},_e=[{value:0,label:"开场"},{value:1,label:"第一重"},{value:2,label:"第二重"},{value:3,label:"第三重"}];let le=0;function at(o){return s(String(o??""))}function He(o){return o.w??112}function Re(o,l,a=0){if(!a)return`M ${o.x} ${o.y} L ${l.x} ${l.y}`;const c=l.x-o.x,u=l.y-o.y,d=Math.hypot(c,u)||1,j=(o.x+l.x)/2,C=(o.y+l.y)/2,S=-u/d,m=c/d;return`M ${o.x} ${o.y} Q ${j+S*a} ${C+m*a} ${l.x} ${l.y}`}function Te(o,l,a=0){if(!a)return{x:(o.x+l.x)/2,y:(o.y+l.y)/2};const c=l.x-o.x,u=l.y-o.y,d=Math.hypot(c,u)||1;return{x:(o.x+l.x)/2+-u/d*a*.5,y:(o.y+l.y)/2+c/d*a*.5}}function Ie(o,l){return o.map(a=>{const c=He(a),u=46,d=a.x-c/2,j=a.y-u/2,C=[];a.seat&&C.push(`<circle class="rg-seat" cx="${d+c-9}" cy="${j+9}" r="4.2" />`),a.dead&&C.push(`<text class="rg-cross" x="${d+10}" y="${j+14}">†</text>`);const S=a.sub?`<text class="rg-sub" x="${a.x}" y="${a.y+13}">${at(a.sub)}</text>`:"";return`<g class="rg-node${a.dead?" is-dead":""}${a.seat?" is-seat":""}" data-id="${at(a.id)}" data-group="${at(a.group||"lin")}" data-rg-layer="${a.layer??0}" tabindex="0" role="button" aria-label="${at(a.name)}${a.sub?"，"+at(a.sub):""}">
      <rect x="${d}" y="${j}" width="${c}" height="${u}" rx="7" />
      <text class="rg-name" x="${a.x}" y="${a.y-1}">${at(a.name)}</text>
      ${S}
      ${C.join("")}
    </g>`}).join(`
`)}function Oe(o,l){return o.map((a,c)=>{const u=l.get(a.from),d=l.get(a.to);if(!u||!d)return"";const j=oe[a.kind]||oe.kin,C=a.bend??0,S=Re(u,d,C),m=a.dash??j.dash,b=a.kind==="kill"?' marker-end="url(#rg-arrow)"':"",L=a.kind==="marriage"?`<path class="rg-edge rg-l-marriage rg-double" d="${S}" transform="translate(0 3)" />`:"",E=a.label?(()=>{const A=Te(u,d,C),R=a.label.length*9.5+8;return`<g class="rg-edge-label" data-rg-layer="${a.layer??0}" data-edge="${c}">
            <rect x="${A.x-R/2}" y="${A.y-8}" width="${R}" height="16" rx="3" />
            <text x="${A.x}" y="${A.y}" >${at(a.label)}</text>
          </g>`})():"";return`<g class="rg-edge-group" data-edge="${c}" data-from="${at(a.from)}" data-to="${at(a.to)}" data-rg-layer="${a.layer??0}">
      <path class="rg-edge ${j.cls}" d="${S}"${m?` stroke-dasharray="${m}"`:""}${b} />
      ${L}
    </g>${E}`}).join(`
`)}function De(){return`<div class="rg-legend">
    <span><i class="rg-swatch rg-swatch-kin"></i>亲缘</span>
    <span><i class="rg-swatch rg-swatch-marriage"></i>婚姻</span>
    <span><i class="rg-swatch rg-swatch-lover"></i>恋人</span>
    <span><i class="rg-swatch rg-swatch-affair"></i>秘密</span>
    <span><i class="rg-swatch rg-swatch-work"></i>从属</span>
    <span><i class="rg-swatch rg-swatch-kill"></i>杀害</span>
    <span><b class="rg-dot"></b>玩家席</span>
    <span class="rg-dagger">† 死者</span>
    <span class="rg-legend-hint">手绘时按这六种线型区分，别另造符号</span>
  </div>`}function We(){return Pe.map(o=>`<g class="rg-zone">
    <rect x="${o.x}" y="${o.y}" width="${o.w}" height="${o.h}" rx="10" />
    <text class="rg-zone-title" x="${o.x+18}" y="${o.y+26}">${at(o.title)}</text>
    <text class="rg-zone-note" x="${o.x+18}" y="${o.y+44}">${at(o.note)}</text>
  </g>`).join(`
`)}function ce(o,l,a,{cols:c=2,gapX:u=150,gapY:d=34}={}){return o.map((j,C)=>{const S=C%c,m=Math.floor(C/c);return`<g class="rg-chip"><rect x="${l+S*u}" y="${a+m*d}" width="132" height="26" rx="5" />
      <text x="${l+S*u+10}" y="${a+m*d+17}">${at(j)}</text></g>`}).join(`
`)}function ze(o){const l=o.join(`
`).trim();let a;try{a=JSON.parse(l)}catch{return'<p class="md-relation-fallback">关系图数据无法解析，请参考下方关系清单。</p>'}const c=Array.isArray(a.nodes)?a.nodes.filter(b=>b&&b.id&&Number.isFinite(b.x)):[];if(!c.length)return'<p class="md-relation-fallback">关系图数据为空。</p>';const u=Array.isArray(a.edges)?a.edges:[],d=new Map(c.map(b=>[b.id,b]));le+=1;const j=`rg${le}`,C=a.title||"人物关系图",S=a.subtitle||"";return`<figure class="md-relation-graph" data-rg="${j}" data-rg-layer="3">
  <figcaption>
    <p class="rg-title">${at(C)}</p>
    ${S?`<p class="rg-subtitle">${at(S)}</p>`:""}
  </figcaption>
  <div class="rg-toolbar" role="group" aria-label="按真相层查看">
    <span class="rg-toolbar-label">看哪一层</span>
    ${_e.map(b=>`<button type="button" class="rg-layer-btn${b.value===3?" is-active":""}" data-rg-set-layer="${b.value}" aria-pressed="${b.value===3}">${b.label}</button>`).join("")}
    <span class="rg-toolbar-tip">默认全开；点「第一重」起可照着逐层补线</span>
  </div>
  <div class="rg-canvas">
    <svg viewBox="0 0 1400 790" role="img" aria-label="${at(C)}">
      <defs><marker id="rg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" class="rg-arrow-head" />
    </marker></defs>
      ${We()}
      <g class="rg-edges">${Oe(u,d)}</g>
      <g class="rg-nodes">${Ie(c)}</g>
      ${a.dead?ce(a.dead,44,598,{cols:4,gapX:170,gapY:34}):""}
      ${a.seats?ce(a.seats,764,598,{cols:3,gapX:170,gapY:34}):""}
      ${a.groups?`<g class="rg-conclusion">${a.groups.map((b,L)=>`<text x="44" y="${686+L*19}">${at(b)}</text>`).join("")}</g>`:""}
      ${a.conclusion?`<g class="rg-conclusion">${a.conclusion.map((b,L)=>`<text x="764" y="${686+L*19}">${at(b)}</text>`).join("")}</g>`:""}
    </svg>
  </div>
  ${De()}
  <div class="rg-inspector" hidden><p class="rg-inspector-empty">点任意人物，看他在这张网里的所有连线。</p></div>
  <script type="application/json" class="rg-spec">${l.replace(/</g,"\\u003c")}<\/script>
</figure>`}function Xe(o){o.querySelectorAll("[data-rg]").forEach(a=>{if(a.dataset.rgBound)return;a.dataset.rgBound="1";let c=null;try{c=JSON.parse(a.querySelector(".rg-spec")?.textContent||"{}")}catch{c=null}const u=a.querySelector(".rg-inspector"),d=u?.innerHTML||"",j=m=>{a.dataset.rgLayer=String(m),a.querySelectorAll("[data-rg-layer]").forEach(b=>{const L=Number(b.getAttribute("data-rg-layer")||0);b.classList.toggle("is-off",L>m)}),a.querySelectorAll("[data-rg-set-layer]").forEach(b=>{const L=Number(b.dataset.rgSetLayer)===m;b.classList.toggle("is-active",L),b.setAttribute("aria-pressed",String(L))}),C()},C=()=>{a.querySelectorAll(".rg-node.is-active, .rg-edge-group.is-active, .rg-edge-label.is-active").forEach(m=>{m.classList.remove("is-active"),m.classList.remove("is-dim")}),u&&(u.hidden=!0,u.innerHTML=d)},S=m=>{const b=c?.nodes?.find(E=>E.id===m);if(!b)return;C(),a.querySelectorAll(".rg-node").forEach(E=>{E.classList.toggle("is-active",E.dataset.id===m),E.classList.toggle("is-dim",E.dataset.id!==m)});const L=[];a.querySelectorAll(".rg-edge-group").forEach(E=>{const A=E.dataset.from===m||E.dataset.to===m;if(E.classList.toggle("is-active",A),E.classList.toggle("is-dim",!A),!A)return;const R=c.edges[Number(E.dataset.edge)],k=R.from===m?R.to:R.from,N=c.nodes.find(P=>P.id===k);L.push(`<li><b>${at(N?.name||k)}</b><span>${at(R.label||"")}</span></li>`)}),a.querySelectorAll(".rg-edge-label").forEach(E=>{const A=c.edges[Number(E.dataset.edge)];E.classList.toggle("is-dim",!(A&&(A.from===m||A.to===m)))}),u&&(u.hidden=!1,u.innerHTML=`<div class="rg-inspector-head">
            <p class="rg-inspector-name">${at(b.name)}</p>
            <p class="rg-inspector-sub">${at(b.sub||"")}</p>
          </div>
          ${b.note?`<p class="rg-inspector-note">${at(b.note)}</p>`:""}
          ${L.length?`<ul class="rg-inspector-list">${L.join("")}</ul>`:'<p class="rg-inspector-empty">这个人暂时没有连线。</p>'}`)};a.querySelectorAll("[data-rg-set-layer]").forEach(m=>{m.addEventListener("click",()=>j(Number(m.dataset.rgSetLayer)))}),a.querySelectorAll(".rg-node").forEach(m=>{m.addEventListener("click",()=>S(m.dataset.id)),m.addEventListener("keydown",b=>{(b.key==="Enter"||b.key===" ")&&(b.preventDefault(),S(m.dataset.id))})}),a.querySelector(".rg-canvas")?.addEventListener("click",m=>{m.target.closest(".rg-node")||C()}),j(3)})}const Ue=/^[a-z][a-z0-9+.-]*:/i,Ge=/^(https?|mailto):/i,ie=o=>!Ue.test(o)||Ge.test(o),Rt="\0";function _t(o){const l=[];let a=String(o).replace(/`([^`]+)`/g,(c,u)=>(l.push(u),`${Rt}${l.length-1}${Rt}`));return a=s(a),a=a.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(c,u,d)=>ie(d)?`<img src="${d}" alt="${u}" loading="lazy" />`:c),a=a.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(c,u,d)=>{if(!ie(d))return c;const j=/^https?:/i.test(d)?' target="_blank" rel="noopener"':"";return`<a href="${d}"${j}>${u}</a>`}),a=a.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),a=a.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),a.replace(new RegExp(`${Rt}(\\d+)${Rt}`,"g"),(c,u)=>`<code>${s(l[Number(u)])}</code>`)}const Ke=/^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/,de=/^\s*\|/;function Ft(o){let l=o.trim();return l.startsWith("|")&&(l=l.slice(1)),l.endsWith("|")&&!l.endsWith("\\|")&&(l=l.slice(0,-1)),l.split(/(?<!\\)\|/).map(a=>a.trim().replace(/\\\|/g,"|"))}function Je(o){const l=o.startsWith(":"),a=o.endsWith(":");return l&&a?"center":a?"right":l?"left":""}function Fe(o){return o.reduce((l,a)=>{if(!l)return a;const c=/[A-Za-z0-9)\]"'`]$/.test(l)&&/^[A-Za-z0-9([<"'`]/.test(a)?" ":"";return l+c+a},"")}function ts(o,{whiteboardImages:l=!1,runbookCase:a}={}){const c=String(o??"").replace(/\r\n?/g,`
`).split(`
`);if(/^---\s*$/.test(c[0]??"")){const k=c.findIndex((N,P)=>P>0&&/^---\s*$/.test(N));k>0&&k<=40&&c.splice(0,k+1)}const u=[];let d=[],j=null,C=[],S=null,m="";const b=()=>{d.length&&u.push(`<p>${_t(Fe(d))}</p>`),d=[]},L=()=>{j&&u.push(`<${j.tag}>${j.items.map(k=>`<li>${_t(k)}</li>`).join("")}</${j.tag}>`),j=null},E=()=>{C.length&&u.push(`<blockquote>${C.map(k=>`<p>${_t(k)}</p>`).join("")}</blockquote>`),C=[]},A=()=>{b(),L(),E()},R=()=>{if(l&&m==="dm-runbook")u.push(Me(S,a));else if(l&&m==="relation-graph")u.push(ze(S));else if(l&&["whiteboard-cards","whiteboard-trace","case-cards","case-workspace"].includes(m)){const k={"case-cards":"case","whiteboard-trace":"trace","case-workspace":"case-workspace"}[m]??"board";u.push($e(S,k))}else if(l&&m==="whiteboard-images"){const k=S.map(N=>N.match(/^([^|]+)\|([A-Za-z0-9+/]+={0,2})$/));if(k.length&&k.every(N=>N&&N[2].length%4===0)){const N=k.map(([,P,X])=>`<img src="data:image/svg+xml;base64,${X}" alt="${s(P)}" decoding="async" />`);u.push(`<div class="md-whiteboard-images">${N.join("")}</div>`)}else u.push("<p>白板图暂时无法显示，请参考下方的连线清单和分笔脚本。</p>")}else{const k=m==="whiteboard"?' class="md-whiteboard"':"";u.push(`<pre${k}><code>${s(S.join(`
`))}</code></pre>`)}S=null,m=""};for(let k=0;k<c.length;k+=1){const N=c[k],P=N.replace(/\s+$/,"");if(S){/^\s*```/.test(P)?R():S.push(N);continue}const X=P.match(/^\s*```\s*([A-Za-z][\w-]*)?\s*$/);if(X){A(),S=[],m=X[1]||"";continue}if(!P.trim()){A();continue}const et=P.match(/^(#{1,4})\s+(.*)$/);if(et){A();const q=Math.min(Math.max(et[1].length,2),4);u.push(`<h${q}>${_t(et[2])}</h${q}>`);continue}if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(P)){A(),u.push("<hr />");continue}if(de.test(P)&&c[k+1]&&Ke.test(c[k+1])){A();const q=Ft(P),st=Ft(c[k+1]).map(Je),vt=[];let ut=k+2;for(;ut<c.length&&de.test(c[ut]);)vt.push(Ft(c[ut])),ut+=1;k=ut-1;const Bt=(ct,wt,mt)=>{const yt=st[mt]?` style="text-align:${st[mt]}"`:"";return`<${ct}${yt}>${_t(wt)}</${ct}>`},Et=`<thead><tr>${q.map((ct,wt)=>Bt("th",ct,wt)).join("")}</tr></thead>`,$t=vt.length?`<tbody>${vt.map(ct=>`<tr>${q.map((wt,mt)=>Bt("td",ct[mt]??"",mt)).join("")}</tr>`).join("")}</tbody>`:"";u.push(`<div class="md-table"><table>${Et}${$t}</table></div>`);continue}const T=P.match(/^>\s?(.*)$/);if(T){b(),L(),C.push(T[1]);continue}E();const V=P.match(/^\s*[-*+]\s+(.*)$/),lt=P.match(/^\s*\d+[.)]\s+(.*)$/);if(V||lt){b();const q=V?"ul":"ol";(!j||j.tag!==q)&&L(),j||(j={tag:q,items:[]}),j.items.push((V||lt)[1]);continue}L(),d.push(P.trim())}return S&&R(),A(),u.join(`
`)}export{Qe as a,Xe as b,Ye as c,Ve as m,ts as r};
