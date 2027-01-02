import{e as a}from"./account-core.FyJ8aHrj.js";function Se(l,r="board"){const e=r==="case",p=r==="case-workspace",d=r==="trace"||p,c=l.map(b=>b.split("|"));if(!c.length||c.some(([b,i,f,w,E,q,B,P,C,A])=>!b||!i||!f||!w||!E||A!==void 0||(p?!q||B!==void 0&&(!B||!P||!C):q!==void 0)||!e&&(E.length%4!==0||!/^[A-Za-z0-9+/]+={0,2}$/.test(E))))return"<p>卡片暂时无法显示，请参考下方正文。</p>";const L=(b,i,f=!1)=>{const w=f?"ol":"ul";return`<details class="md-case-detail"><summary>${b}</summary><${w}>${i.split("；").map(E=>`<li>${a(E)}</li>`).join("")}</${w}></details>`},S=c.map(([b,i,f,w,E,q,B,P,C],A)=>d?`
    <section class="md-trace-slide" data-whiteboard-slide${A?" hidden":""}>
      <div class="md-whiteboard-pan" tabindex="0" aria-label="当前白板图，放大后可滚动">
        <img src="data:image/svg+xml;base64,${E}" alt="${p?a(q):`第 ${A+1} 步的完整白板，本步新增或改写处为紫色`}" decoding="async" />
      </div>
      <div class="md-trace-notes" tabindex="0" aria-label="本步说明">
        <h4>${a(b)}</h4>
        <dl>
          <div><dt>${p?"先问玩家":"动笔时机"}</dt><dd>${a(i)}</dd></div>
          <div><dt>${p?"核对证据":"照着画"}</dt><dd>${a(p?w:f)}</dd></div>
          <div><dt>${p?"本轮结论":"更新依据"}</dt><dd>${a(p?f:w)}</dd></div>
        </dl>
        ${p&&B?[L("事件还原",B,!0),L("逐条核对物证",P),L("DM 提示与揭晓顺序",C,!0)].join(""):""}
      </div>
    </section>`:`
    <section data-whiteboard-slide${A?" hidden":""}>
      <h4>${a(b)}</h4>
      <p><strong>${e?"先问玩家":"动笔时机"}</strong>　${a(i)}</p>
      ${e?`<ol class="md-case-chain" aria-label="证据链">${E.split("→").map(G=>`<li>${a(G.trim())}</li>`).join("")}</ol>`:`<img src="data:image/svg+xml;base64,${E}" alt="" decoding="async" />`}
      <p><strong>${e?"本轮结论":"本阶段更新"}</strong>　${a(f)}</p>
      <p><strong>${e?"核对依据":"更新依据"}</strong>　${a(w)}</p>
    </section>`).join("");if(d){const b=p?"案件复盘工作区":"逐笔白板跟画",i=c.map(([f],w)=>`<option value="${w}">${w+1}. ${a(f)}</option>`).join("");return`<div class="md-trace-entry">
      <button type="button" data-whiteboard-open>打开${p?"案件复盘":"逐笔白板"} · ${c.length} ${p?"张":"步"}</button>
      <dialog class="md-whiteboard-cards md-trace-workspace${p?" md-case-workspace":""}" data-whiteboard-deck aria-label="${b}">
        <header class="md-trace-heading">
          <div><h3>${b}</h3><p>${p?"沿箭头复盘证据，图中人物与物品为示意":"紫色是本步新增或改写的内容"}</p></div>
          <button type="button" data-whiteboard-close>返回档案</button>
        </header>
        <nav class="md-trace-nav" aria-label="${p?"案件卡片":"白板步骤"}">
          <button type="button" data-whiteboard-prev disabled>${p?"上一张":"上一步"}</button>
          <select data-whiteboard-select aria-label="${p?"跳到案件":"跳到步骤"}">${i}</select>
          <span data-whiteboard-count aria-live="polite">1 / ${c.length}</span>
          <button type="button" data-whiteboard-next${c.length===1?" disabled":""}>${p?"下一张":"下一步"}</button>
          ${p?"":'<button type="button" data-whiteboard-zoom aria-pressed="false">放大白板</button>'}
        </nav>
        <div class="md-trace-stage">${S}</div>
      </dialog>
    </div>`}return`<div class="md-whiteboard-cards" data-whiteboard-deck>
    <nav aria-label="${e?"案件推理卡":"白板阶段卡"}">
      <button type="button" data-whiteboard-prev disabled>${e?"上一张":"上一阶段"}</button>
      <span data-whiteboard-count aria-live="polite">1 / ${c.length}</span>
      <button type="button" data-whiteboard-next${c.length===1?" disabled":""}>${e?"下一张":"下一阶段"}</button>
    </nav>
    ${S}
  </div>`}function ns(l,{openTrace:r=!1,openCases:e=!1}={}){const p=[];for(const d of l.querySelectorAll("[data-whiteboard-deck]")){let B=function(P,C=!0){if(P<0||P>=c.length)return;c[q].hidden=!0,q=P,c[q].hidden=!1,b.textContent=`${q+1} / ${c.length}`,i&&(i.value=String(q),c[q].querySelector(".md-trace-notes").scrollTop=0,c[q].querySelectorAll(".md-case-detail").forEach(G=>{G.open=!1}));const A=d.ownerDocument.activeElement;L.disabled=q===0,S.disabled=q===c.length-1,A===S&&S.disabled&&L.focus(),A===L&&L.disabled&&S.focus(),C&&d.dispatchEvent(new CustomEvent("juben-workspace-step",{detail:q}))};const c=[...d.querySelectorAll("[data-whiteboard-slide]")],L=d.querySelector("[data-whiteboard-prev]"),S=d.querySelector("[data-whiteboard-next]"),b=d.querySelector("[data-whiteboard-count]"),i=d.querySelector("[data-whiteboard-select]");let f;if(i){const P=d.parentElement.querySelector("[data-whiteboard-open]");f=()=>{d.open||d.showModal()},P.addEventListener("click",f),d.querySelector("[data-whiteboard-close]").addEventListener("click",()=>d.close()),d.addEventListener("close",()=>{P.isConnected&&P.focus({preventScroll:!0})}),(d.classList.contains("md-case-workspace")?e:r)&&f()}const w=d.querySelector("[data-whiteboard-zoom]"),E=w?.textContent;w&&w.addEventListener("click",()=>{const P=d.classList.toggle("is-enlarged");w.setAttribute("aria-pressed",String(P)),w.textContent=P?"缩回全图":E});let q=0;L.addEventListener("click",()=>B(q-1)),S.addEventListener("click",()=>B(q+1)),i?.addEventListener("change",()=>B(Number(i.value))),i&&p.push({deck:d,slides:c,goTo:B,open:f})}return p}const Ae=/(?<gate>不要翻开下一页|不可翻开下一页|重投仍平|强制公开不能藏|经典版(?:跳过走向说明|跳过|省略)|只拿出符合条件的一个剧场)|(?<material>虚拟轨\s*\d+(?:[–—／/、-]\d+)*|现实轨\s*\d+(?:[–—／/、-]\d+)*|《Remember Me》|《Hello Zepp》|「名侦探的分析思路」[\d–—\s]*|编号\s*46|剧场\s*[12])|(?<number>每地最多(?:搜)?两条|每人最多藏一张|五人留在现实搜证，一人进虚拟|\d{1,2}:\d{2}|\d+\s*(?:AP|分钟|点))/g;function ot(l){let r=0,e="";for(const p of l.matchAll(Ae)){const d=p.groups.gate?"gate":p.groups.material?"material":"number";e+=a(l.slice(r,p.index)),e+=`<mark class="md-run-highlight is-${d}">${a(p[0])}</mark>`,r=p.index+p[0].length}return e+a(l.slice(r))}function qe(l){const r=l.match(/^【([^】]+)】(.*)$/);if(!r)return`<li>${ot(l)}</li>`;const[,e,p]=r;return`<li class="md-run-scene-${e.includes("DM 念")?"speak":e.includes("玩家接话")?"player":"cue"}"><strong>${a(e)}</strong><div>${ot(p)}</div></li>`}function Ce(l,r){let e;if(l.startsWith("["))try{e=JSON.parse(l)}catch{}return Array.isArray(e)&&e.every(p=>Array.isArray(p)&&typeof p[0]=="string"&&Array.isArray(p[1])&&p[1].every(d=>Array.isArray(d)&&typeof d[0]=="string"&&typeof d[1]=="string"))?e.map(([p,d],c)=>`<details class="md-run-reference md-run-scene"${r?.[c]?` data-run-branch="${a(r[c])}" hidden`:""}>
      <summary>${a(p)}</summary><ol>${d.map(([L,S])=>`<li class="md-run-scene-${L.startsWith("DM 念")?"speak":L.startsWith("DM ")?"cue":"player"}"><strong>${a(L)}</strong><div>${ot(S)}</div></li>`).join("")}</ol></details>`).join(""):`<details class="md-run-reference md-run-scene"><summary>小剧场 · 台词与走位</summary><ol>${l.split("；").map(qe).join("")}</ol></details>`}function oe(l){const[r,e,p]=l.split("~"),d=e&&/^[A-Za-z0-9+/]+={0,2}$/.test(e),c=e?.match(/^@([a-f0-9]{40}|[a-f0-9]{64})$/)?.[1],L=p&&/^https:\/\//.test(p)?`<a href="${a(p)}" target="_blank" rel="noopener noreferrer">官方试听与下载页</a>`:"",S=c?`<button type="button" data-run-audio-load="${c}">播放音频</button>`:"",b=Et(r)?'<button type="button" data-run-audio-loop aria-pressed="false" aria-label="单曲循环">单曲循环 · 关</button>':"";return`<div class="md-run-audio-track"><strong>${a(r)}</strong>${L}${S}${b}<label>${d||c?"替换本机音源":"选择音频"} <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" data-run-audio="${a(r)}"></label><audio controls preload="none"${d?` src="data:audio/mpeg;base64,${e}"`:" hidden"}></audio><small role="status"></small></div>`}function je(l,r){const[e,p,d]=l.split("~"),c=r&&d?r(d):"";return`<div class="md-run-video-track"><div class="md-run-video-head"><strong>${a(e)}</strong>${p?`<small>${a(p)}</small>`:""}</div>
    <div class="md-run-video-actions"><button type="button" data-run-video-fullscreen>⛶ 全屏放映</button><label>${c?"替换本机视频（可选）":"选择本机视频"} <input type="file" accept="video/*,.mp4,.mov,.m4v,.webm" data-run-video="${a(e)}"></label></div>
    <video controls playsinline preload="${c?"metadata":"none"}"${c?` data-run-video-src="${a(c)}"`:" hidden"}></video><small role="status">${c?"官网片源可直接播放；也可换本机视频":"本机视频不入库、不上传，选一次自动记住"}</small></div>`}const Et=l=>l.startsWith("BGM · "),Zt={edition:["本场开法",{standard:"普通版（首次带本建议）",classic:"经典版"}],verdict:["首轮处决名单是否包含简清",{yes:"包含简清",no:"不包含简清"}],ending:["玩家最终向警方汇报了什么",{reveal:"说出徐光骗保或多层虚拟",conceal:"只汇报两人已死，隐去骗保和多层虚拟"}]};function Rt(l){if(!l)return null;try{const r=JSON.parse(l);return r&&typeof r=="object"?r:null}catch{return null}}function le(l){return Rt(l)?.decision||null}function Le(l){const r=Rt(l)?.cheatSheet;return r&&typeof r=="object"&&Array.isArray(r.items)&&r.items.length?r:null}function Ee(l){const r=Rt(l)?.cheatIds;return Array.isArray(r)?r.filter(e=>typeof e=="string"&&e):[]}function Be(l){for(const r of l){const e=Le(r[7]);if(e)return e}return null}function Ne(l,r,e){if(!e||!l.length)return"";const p=l.filter(d=>e.items.some(c=>c.id===d));return p.length?`<aside class="md-run-cheat-links" data-run-cheat-links="${r}" aria-label="本步开本小抄">
    <div class="md-run-cheat-links-head">
      <strong>📋 本步开本小抄（点击直达）</strong>
      <button type="button" data-cheat-open-step="${r}">展开本步全部 (${p.length})</button>
    </div>
    <div class="md-run-cheat-chips" data-cheat-step-chips></div>
  </aside>`:""}function Me(l){if(!l)return"";const r=l.title||"开本小抄 · 推理引导",e=l.subtitle||"随时切出查持卡点名与逐级扶车，不打断当前步骤与计时";return`<section class="md-run-cheat" data-run-cheat hidden aria-label="${a(r)}">
    <header class="md-run-cheat-head">
      <div>
        <h4>${a(r)}</h4>
        <p>${a(e)}</p>
      </div>
      <div class="md-run-cheat-head-actions">
        <span class="md-run-cheat-progress" data-cheat-progress></span>
        <button type="button" data-cheat-collapse-all>全部收起</button>
      </div>
    </header>
    <div class="md-run-cheat-search">
      <input type="search" data-cheat-search placeholder="${a(l.searchPlaceholder||"搜真相、持卡人、卡名、误区词（如 回水弯、隐形眼镜、埋卡）…")}" aria-label="搜索开本小抄" />
      <button type="button" data-cheat-clear-search hidden aria-label="清空搜索">清空</button>
    </div>
    <div class="md-run-cheat-tabs" role="tablist" aria-label="小抄分组" data-cheat-tabs></div>
    <div class="md-run-cheat-roles" aria-label="按角色点名筛选" data-cheat-roles></div>
    <div class="md-run-cheat-list" data-cheat-list></div>
  </section>`}function he(l){const r=Rt(l)?.clueBoard;return r&&typeof r=="object"&&Array.isArray(r.groups)&&r.groups.length?r:null}function Pe(l,r){if(!l)return"";const e=l.title||"本轮线索发卡记录板",p=l.groups.reduce((d,c)=>d+(Array.isArray(c.cards)?c.cards.length:0),0);return p?`<section class="md-run-clue" data-run-clue="${r}" aria-label="${a(e)}">
    <header class="md-run-clue-head">
      <div>
        <h5>🃏 ${a(e)}</h5>
        ${l.subtitle?`<p>${a(l.subtitle)}</p>`:""}
      </div>
      <div class="md-run-clue-head-meta">
        <span class="md-run-clue-progress" data-clue-progress></span>
        ${p>=4?'<button type="button" class="md-run-clue-filter" data-clue-pending-toggle aria-pressed="false">只看未发</button>':""}
      </div>
    </header>
    ${p>=10?`<div class="md-run-clue-search">
      <input type="search" data-clue-search placeholder="${a(l.searchPlaceholder||"搜卡名、编号、地点或转告人（跨角色速查）…")}" aria-label="搜索本轮线索卡" />
      <button type="button" data-clue-clear-search hidden aria-label="清空搜索">清空</button>
    </div>`:""}
    ${l.groups.length>1?'<div class="md-run-clue-tabs" role="tablist" aria-label="按角色或批次切换" data-clue-tabs></div>':""}
    <div class="md-run-clue-bar" data-clue-bar hidden></div>
    <div class="md-run-clue-list" data-clue-list></div>
    ${l.groups.length>1?`<details class="md-run-reference md-run-clue-audit" data-clue-audit>
      <summary>本轮查漏 · 待发清单 <span data-clue-audit-count></span></summary>
      <div data-clue-audit-body></div>
    </details>`:""}
  </section>`:""}function be(l){try{const r=JSON.parse(l)?.worldBoard;return r&&typeof r=="object"&&Array.isArray(r.groups)&&r.groups.length?r:null}catch{return null}}function fe(l){try{const r=JSON.parse(l)?.stoneCheck;return r&&typeof r=="object"&&Array.isArray(r.players)&&r.players.length>=3?r:null}catch{return null}}function $e(l){try{const r=JSON.parse(l)?.battleBoard;return r&&typeof r=="object"&&Array.isArray(r.players)&&Array.isArray(r.cells)?r:null}catch{return null}}function _e(l,r){if(!l)return"";const e=l.title||"搜宝与轮次结算板";return`<section class="md-run-battle" data-run-battle="${r}" aria-label="${a(e)}">
    <header class="md-run-battle-head">
      <div>
        <h5>${a(e)}</h5>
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
  </section>`}function He(l,r){if(!l)return"";const e=l.title||"多人验身 · 自动判光卡",p=Number(l.totalRounds)||5,d=Number(l.groupSize)||3;return`<section class="md-run-stone" data-run-stone="${r}" aria-label="${a(e)}">
    <header class="md-run-stone-head">
      <div>
        <h5>${a(e)}</h5>
        <p>每轮 <strong>${d}</strong> 人同按，共 <strong>${p}</strong> 轮（第 1 轮为票数最多 3 人，其余人各选 2 人）</p>
      </div>
      <span class="md-run-stone-progress" data-stone-progress>0 / ${p} 轮</span>
    </header>
    <div class="md-run-stone-rounds" role="tablist" aria-label="验身轮次" data-stone-rounds></div>
    <div class="md-run-stone-stage" data-stone-stage></div>
    <div class="md-run-stone-history" data-stone-history></div>
  </section>`}function Re(l,r){if(!l)return"";const e=l.title||"动态搜证与世界变动记录板",p=Number(l.maxPlaces)||3,d=Number(l.maxActions)||1,c=Array.isArray(l.players)?l.players:[];return`<section class="md-run-world" data-run-world="${r}" aria-label="${a(e)}">
    <header class="md-run-world-head">
      <div>
        <h5>${a(e)}</h5>
        <p>每人限搜 <strong>${p}</strong> 地 · <strong>${d}</strong> 行动点（变动会自动同步给后续搜查者）</p>
      </div>
      <span class="md-run-world-summary" data-world-summary>已变动 0 处</span>
    </header>
    ${c.length?'<div class="md-run-world-players" role="tablist" aria-label="当前接待玩家" data-world-players></div>':""}
    <div class="md-run-world-banner" data-world-banner hidden></div>
    <div class="md-run-world-groups" data-world-groups></div>
    <article class="md-run-world-card" data-world-card></article>
    <details class="md-run-reference md-run-world-log" data-world-log>
      <summary>本场全部世界变动 <span data-world-log-count>(0)</span></summary>
      <div data-world-log-body></div>
    </details>
  </section>`}function Te(l){if(!l)return"";const r={...Zt,...l.choices&&typeof l.choices=="object"?l.choices:{}},e=(l.inputs||[]).filter(d=>Object.hasOwn(r,d)).map(d=>{const[c,L]=r[d];return`<label>${a(c)}<select data-run-choice="${a(d)}"><option value="">请选择</option>${Object.entries(L).map(([S,b])=>`<option value="${a(S)}">${a(b)}</option>`).join("")}</select></label>`}),p=(l.notes||[]).map(([d,c])=>`<p data-run-branch="${a(d)}" hidden>${ot(c)}</p>`);return e.length||p.length?`<aside class="md-run-decision" aria-label="本场判定">${e.join("")}<div aria-live="polite">${p.join("")}</div></aside>`:""}function Oe(l,{id:r="virtual-game",title:e="虚拟游戏",videoUrl:p}={}){const d=l.map(i=>i.split("|"));if(!d.length||d.some(i=>i.length<6||i.length>11||i.slice(0,6).some(f=>!f)||!/^\d{1,2}$/.test(i[1])))return"<p>现场流程暂时无法显示。</p>";const c=[...new Set(d.flatMap(i=>(i[8]||"").split("；").filter(Et)))],L=Be(d),S=L?L.items.filter(i=>i.kind!=="qa").length:0,b=`《${a(e)}》现场带本`;return`<div class="md-runbook-entry" data-run-case="${a(r)}"><div class="md-runbook-entry-actions"><button type="button" data-run-open>打开现场带本 · ${d.length} 步</button>${L?`<button type="button" class="md-run-open-cheat" data-run-open-cheat>打开开本小抄${S?` · ${S} 真相`:""}</button>`:""}</div>
    <dialog class="md-whiteboard-cards md-trace-workspace md-runbook" aria-label="${b}">
      <header class="md-trace-heading md-run-header"><h3>${b}</h3><div>${L?`<button type="button" class="md-run-cheat-btn" data-run-cheat-toggle aria-pressed="false">开本小抄${S?` · 0/${S}`:""}</button>`:""}<button type="button" data-run-new>新开一场</button><button type="button" data-run-close>返回档案</button></div></header>
      <div class="md-run-position">
        <select aria-label="跳到步骤" data-run-select>${d.map(([i],f)=>`<option value="${f}">${f+1}. ${a(i)}</option>`).join("")}</select>
        <progress aria-label="带本进度" value="1" max="${d.length}"></progress>
      </div>
      ${c.length?`<details class="md-run-bgm"><summary>背景音乐 · 独立播放</summary><div class="md-run-bgm-tracks">${c.map(oe).join("")}</div></details>`:""}
      <div class="md-run-body">
        ${d.map(([i,f,w,E,q,B,P,C,A,G,at],R)=>`<section data-run-step data-minutes="${f}"${C?` data-run-reference="${a(C)}"`:""}${R?" hidden":""}>
          <h4>${a(i)}</h4>
          ${Number(f)?`<div class="md-run-timer"><output>${f}:00</output><span role="status"></span>
            <button type="button" data-run-clock="toggle">开始</button><button type="button" data-run-clock="add">＋5 分钟</button><button type="button" data-run-clock="reset">重置</button></div>`:""}
          <dl><div class="md-run-say"><dt>对玩家说</dt><dd>${ot(w)}</dd></div></dl>
          ${at?`<details class="md-run-reference md-run-bridge"><summary>🎙 承前启后 · 串场参考 <small>仅 DM 查看</small></summary><div>${at.split("↵").map(I=>`<p>${ot(I)}</p>`).join("")}</div></details>`:""}
          ${Te(le(C))}
          ${Ne(Ee(C),R,L)}
          ${Pe(he(C),R)}
          ${Re(be(C),R)}
          ${He(fe(C),R)}
          ${_e($e(C),R)}
          ${P?Ce(P,le(C)?.scenes):""}
          <dl class="md-run-actions"><div><dt>DM 操作</dt><dd><ol>${E.split("；").map(I=>`<li>${ot(I)}</li>`).join("")}</ol></dd></div></dl>
          <div class="md-run-resources">
            ${G?`<div class="md-run-reference md-run-video"><div class="md-run-video-title">📺 现场视频 · 全屏放映</div>${G.split("；").map(I=>je(I,p)).join("")}</div>`:""}
            <details class="md-run-reference md-run-material"><summary>物料与判定 <small>仅 DM 查看</small></summary><ul>${q.split("↵").map(I=>`<li>${ot(I)}</li>`).join("")}</ul></details>
            ${A&&!A.split("；").every(Et)?`<details class="md-run-reference md-run-audio"><summary>现场音频</summary>${A.split("；").filter(I=>!Et(I)).map(oe).join("")}</details>`:""}
          </div>
          <dl class="md-run-check"><div><dt>进入下一步前</dt><dd>${ot(B)}</dd></div></dl>
        </section>`).join("")}
        ${Me(L)}
      </div>
      <nav class="md-run-footer" aria-label="现场步骤">
        <button type="button" data-run-prev disabled>← 上一步</button>
        <span data-run-count aria-live="polite"></span>
        <button type="button" data-run-next>下一步 →</button>
        ${L?'<div class="md-run-cheat-footer" data-run-cheat-footer hidden><span data-cheat-return-label></span><button type="button" data-cheat-return>← 返回当前步骤</button></div>':""}
      </nav>
    </dialog></div>`}function Ie(l,r,e){const p=new Map(l.map(i=>[i,i.closest(".md-run-audio-track").querySelector("audio")])),d=new Promise((i,f)=>{const w=globalThis.indexedDB.open("atw-juben-runbook-audio",1);w.onupgradeneeded=()=>w.result.createObjectStore("tracks"),w.onsuccess=()=>i(w.result),w.onerror=()=>f(w.error),w.onblocked=()=>f(new Error("Audio storage is blocked"))}),c=async i=>{const f=await d;return new Promise((w,E)=>{const q=f.transaction("tracks").objectStore("tracks").get(i);q.onsuccess=()=>w(q.result),q.onerror=()=>E(q.error)})},L=async(i,f)=>{const w=await d;return new Promise((E,q)=>{const B=w.transaction("tracks","readwrite");B.oncomplete=E,B.onerror=()=>q(B.error),B.onabort=()=>q(B.error),B.objectStore("tracks").put(f,i)})},S=new Map,b=new MutationObserver(()=>{if(!l[0].isConnected){for(const i of p.values())i.pause(),S.has(i)&&URL.revokeObjectURL(S.get(i));d.then(i=>i.close(),()=>{}),b.disconnect()}});b.observe(l[0].ownerDocument.body,{childList:!0,subtree:!0});for(const[i,f]of p){let at=function(R,I=R.name){if(!i.isConnected)return;f.pause(),S.has(f)&&URL.revokeObjectURL(S.get(f));const rt=URL.createObjectURL(R);S.set(f,rt),f.src=rt,f.hidden=!1,B&&(B.hidden=!0),q.textContent=I};const w=i.dataset.runAudio,E=i.closest(".md-run-audio-track"),q=E.querySelector('[role="status"]'),B=E.querySelector("[data-run-audio-load]"),P=E.querySelector("[data-run-audio-loop]");P?.addEventListener("click",()=>{f.loop=!f.loop,P.setAttribute("aria-pressed",String(f.loop)),P.textContent=`单曲循环 · ${f.loop?"开":"关"}`});let C=0,A=!!e;async function G(R){try{await f.play(),R===C&&(q.textContent="")}catch(I){if(R!==C||I.name==="AbortError")return;I.name==="NotAllowedError"?q.textContent="音频已就绪，请点播放器里的播放键。":A&&(A=!1,B.hidden=!1,B.textContent="重试播放",q.textContent="播放未开始，请重试。")}}B&&r&&B.addEventListener("click",async()=>{const R=++C,I=B.dataset.runAudioLoad;if(A){f.src=e(I),f.hidden=!1,B.hidden=!0,q.textContent="正在连接音源…",G(R);return}B.disabled=!0,q.textContent="正在加载音频…";try{const rt=await r(I);if(R!==C)return;if(rt.type!=="audio/mpeg"||!rt.size)throw new Error("Invalid audio");at(rt,"已加载"),i.isConnected&&G(R)}catch{R===C&&(q.textContent="音频加载失败，请重试或选择本机音源。")}finally{B.disabled=!1}}),c(w).then(R=>{R&&C===0&&at(R)},()=>{}),i.addEventListener("change",async()=>{const R=i.files[0];if(!R)return;const I=++C;at(R);try{await L(w,R)}catch{I===C&&(q.textContent=`${R.name}（本次可播，刷新后需重新选择）`)}}),f.addEventListener("play",()=>{q.textContent="";for(const[R,I]of p)I!==f&&Et(R.dataset.runAudio)===Et(w)&&I.pause()}),f.addEventListener("error",()=>{B&&f.currentSrc.startsWith("http")?(A=!1,B.hidden=!1,B.textContent="重试播放",q.textContent="音源连接失败，请重试。"):q.textContent="无法播放，请换用 MP3 或 M4A 文件。"})}}function De(l){const r=new Map(l.map(S=>[S,S.closest(".md-run-video-track").querySelector("video")])),e=new Promise((S,b)=>{const i=globalThis.indexedDB.open("atw-juben-runbook-video",1);i.onupgradeneeded=()=>i.result.createObjectStore("videos"),i.onsuccess=()=>S(i.result),i.onerror=()=>b(i.error),i.onblocked=()=>b(new Error("Video storage is blocked"))}),p=async S=>{const b=await e;return new Promise((i,f)=>{const w=b.transaction("videos").objectStore("videos").get(S);w.onsuccess=()=>i(w.result),w.onerror=()=>f(w.error)})},d=async(S,b)=>{const i=await e;return new Promise((f,w)=>{const E=i.transaction("videos","readwrite");E.oncomplete=f,E.onerror=()=>w(E.error),E.onabort=()=>w(E.error),E.objectStore("videos").put(b,S)})},c=new Map,L=new MutationObserver(()=>{if(!l[0].isConnected){for(const S of r.values())S.pause(),c.has(S)&&URL.revokeObjectURL(c.get(S));e.then(S=>S.close(),()=>{}),L.disconnect()}});L.observe(l[0].ownerDocument.body,{childList:!0,subtree:!0});for(const[S,b]of r){let q=function(P,C){if(!S.isConnected)return;b.pause(),c.has(b)&&URL.revokeObjectURL(c.get(b));const A=URL.createObjectURL(P);c.set(b,A),b.src=A,b.hidden=!1,w.textContent=C||`${P.name} · 已就绪，点「全屏放映」投屏`};const i=S.dataset.runVideo,f=S.closest(".md-run-video-track"),w=f.querySelector('[role="status"]');f.querySelector("[data-run-video-fullscreen]").addEventListener("click",async()=>{if(!b.src){w.textContent="请先选择本机视频文件，选好后再点「全屏放映」。",S.click();return}for(const A of r.values())A!==b&&A.pause();w.textContent="缓冲中，稍等…";const P=b.play(),C=b.requestFullscreen||b.webkitRequestFullscreen;if(!C){w.textContent="浏览器不支持一键全屏，请点播放器右下角的全屏按钮。",await P.catch(()=>{});return}try{await Promise.all([P,C.call(b)]),w.textContent=""}catch(A){w.textContent=A.name==="NotAllowedError"?"全屏或播放被浏览器拦下，再点一次「全屏放映」。":"全屏放映失败，请点播放器右下角的全屏按钮。"}});const B=b.dataset.runVideoSrc;B&&(b.src=B,b.hidden=!1),p(i).then(P=>{P&&!b.src.startsWith("blob:")&&q(P,"已载入本机缓存，点「全屏放映」直接投屏")},()=>{}),S.addEventListener("change",async()=>{const P=S.files[0];if(P){q(P);try{await d(i,P)}catch{w.textContent=`${P.name}（本次可播，刷新后需重新选择）`}}}),b.addEventListener("play",()=>{w.textContent="";for(const P of r.values())P!==b&&P.pause()}),b.addEventListener("waiting",()=>{b.src&&(w.textContent="缓冲中，稍等…")}),b.addEventListener("playing",()=>{w.textContent=""}),b.addEventListener("error",()=>{w.textContent="无法播放这个视频，请换用 MP4（H.264）文件。"})}}function rs(l,r=!1,e,p){const d=l.querySelector(".md-runbook-entry");if(!d)return;const c=d.querySelector("dialog"),L=[...c.querySelectorAll("[data-run-audio]")];L.length&&Ie(L,e,p);const S=[...c.querySelectorAll("[data-run-video]")];S.length&&De(S);const b=[...c.querySelectorAll("[data-run-step]")],i=c.querySelector("[data-run-select]"),f=c.querySelector("progress"),w=c.querySelector("[data-run-count]"),E=c.querySelector("[data-run-prev]"),q=c.querySelector("[data-run-next]"),B=d.querySelector("[data-run-open]"),P=d.querySelector("[data-run-open-cheat]"),C=c.querySelector("[data-run-cheat-toggle]"),A=c.querySelector("[data-run-cheat]"),G=c.querySelector("[data-run-cheat-footer]"),at=c.querySelector(".md-run-position"),R=c.querySelector(".md-run-body");let I=null;const rt=b.map(t=>{const n=Rt(t.dataset.runReference||"");return!I&&n?.cheatSheet&&Array.isArray(n.cheatSheet.items)&&n.cheatSheet.items.length&&(I=n.cheatSheet),Array.isArray(n?.cheatIds)?n.cheatIds.filter(u=>typeof u=="string"&&u):[]}),mt=()=>({group:"__all__",role:"",query:"",solved:{},revealed:{},answers:{},expanded:{}});let N=mt(),st=!1,wt=0;const ut=b.map(t=>({left:Number(t.dataset.minutes)*6e4,end:0,announced:!1})),Bt=`atw-juben-${d.dataset.runCase}-run-v1`,Nt=[...c.querySelectorAll("[data-run-choice]")],yt=new Map;for(const t of Nt){const n=t.dataset.runChoice;yt.has(n)||yt.set(n,new Set([...t.options].map(u=>u.value).filter(Boolean)))}const ct=Object.fromEntries([...Object.keys(Zt),...yt.keys()].map(t=>[t,""])),kt=[...c.querySelectorAll("[data-run-branch]")],ht=[...c.querySelectorAll("[data-run-world]")],vt=new Map,xt={},Ot=t=>({activePlayer:t.players?.[0]||"",selectedPlace:t.groups?.[0]?.places?.[0]?.id||"",visits:{},actionsUsed:{},exclusives:{},changes:{}});for(const t of ht){const n=Number(t.dataset.runWorld),u=be(b[n]?.dataset.runReference||"");u&&(vt.set(n,u),xt[n]=Ot(u))}const Yt=[...c.querySelectorAll("[data-run-stone]")],St=new Map,At={},It=t=>{const n=Number(t.totalRounds)||5;return{activeRound:0,rounds:Array.from({length:n},()=>({picker:"",members:[],locked:!1}))}};for(const t of Yt){const n=Number(t.dataset.runStone),u=fe(b[n]?.dataset.runReference||"");u&&(St.set(n,u),At[n]=It(u))}const Xt=[...c.querySelectorAll("[data-run-battle]")],Mt=new Map,qt={},Dt=t=>({tab:"map",round:1,activePlayer:t.players?.[0]?.name||"",dead:{},flags:{},searched:{},kills:{},resolved:{}});for(const t of Xt){const n=Number(t.dataset.runBattle),u=$e(b[n]?.dataset.runReference||"");u&&(Mt.set(n,u),qt[n]=Dt(u))}const te=[...c.querySelectorAll("[data-run-clue]")],Ct=new Map,bt={},Wt=t=>({group:t.groups?.[0]?.id||"",onlyPending:!1,query:"",items:{}});for(const t of te){const n=Number(t.dataset.runClue),u=he(b[n]?.dataset.runReference||"");u&&(Ct.set(n,u),bt[n]=Wt(u))}let et=0;try{const t=JSON.parse(localStorage.getItem(Bt));for(const n of Object.keys(ct)){const u=t?.choices?.[n];(yt.has(n)?yt.get(n).has(u):Object.hasOwn(Zt[n]?.[1]||{},u))&&(ct[n]=u)}if(t?.boards&&typeof t.boards=="object")for(const[n,u]of vt){const s=t.boards[n];if(!s||typeof s!="object")continue;const y=Ot(u);typeof s.activePlayer=="string"&&(!u.players?.length||u.players.includes(s.activePlayer))&&(y.activePlayer=s.activePlayer),typeof s.selectedPlace=="string"&&(y.selectedPlace=s.selectedPlace),s.visits&&typeof s.visits=="object"&&(y.visits=s.visits),s.actionsUsed&&typeof s.actionsUsed=="object"&&(y.actionsUsed=s.actionsUsed),s.exclusives&&typeof s.exclusives=="object"&&(y.exclusives=s.exclusives),s.changes&&typeof s.changes=="object"&&(y.changes=s.changes),xt[n]=y}if(t?.stones&&typeof t.stones=="object")for(const[n,u]of St){const s=t.stones[n];if(!s||!Array.isArray(s.rounds))continue;const y=It(u);Number.isInteger(s.activeRound)&&s.activeRound>=0&&s.activeRound<y.rounds.length&&(y.activeRound=s.activeRound),y.rounds=y.rounds.map((D,W)=>{const j=s.rounds[W];return!j||typeof j!="object"?D:{picker:typeof j.picker=="string"?j.picker:"",members:Array.isArray(j.members)?j.members.filter(g=>typeof g=="string"):[],locked:!!j.locked}}),At[n]=y}if(t?.battles&&typeof t.battles=="object")for(const[n,u]of Mt){const s=t.battles[n];if(!s||typeof s!="object")continue;const y=Dt(u);(s.tab==="map"||s.tab==="combat")&&(y.tab=s.tab),Number.isInteger(s.round)&&s.round>=1&&(y.round=s.round),typeof s.activePlayer=="string"&&u.players.some(D=>D.name===s.activePlayer)&&(y.activePlayer=s.activePlayer),s.dead&&typeof s.dead=="object"&&(y.dead=s.dead),s.flags&&typeof s.flags=="object"&&(y.flags=s.flags),s.searched&&typeof s.searched=="object"&&(y.searched=s.searched),s.kills&&typeof s.kills=="object"&&(y.kills=s.kills),s.resolved&&typeof s.resolved=="object"&&(y.resolved=s.resolved),qt[n]=y}if(t?.clues&&typeof t.clues=="object")for(const[n,u]of Ct){const s=t.clues[n];if(!s||typeof s!="object")continue;const y=Wt(u);if(typeof s.group=="string"&&u.groups.some(D=>D.id===s.group)&&(y.group=s.group),y.onlyPending=!!s.onlyPending,s.items&&typeof s.items=="object")for(const[D,W]of Object.entries(s.items))(W==="sent"||W==="buried"||W==="missed")&&(y.items[D]=W);bt[n]=y}if(t?.cheat&&typeof t.cheat=="object"&&I){const n=mt();typeof t.cheat.group=="string"&&(n.group=t.cheat.group),typeof t.cheat.role=="string"&&(n.role=t.cheat.role),t.cheat.solved&&typeof t.cheat.solved=="object"&&(n.solved=t.cheat.solved),t.cheat.revealed&&typeof t.cheat.revealed=="object"&&(n.revealed=t.cheat.revealed),t.cheat.answers&&typeof t.cheat.answers=="object"&&(n.answers=t.cheat.answers),t.cheat.expanded&&typeof t.cheat.expanded=="object"&&(n.expanded=t.cheat.expanded),N=n}Array.isArray(t?.clocks)&&t.clocks.length===ut.length&&(t.clocks.forEach((n,u)=>{Number(b[u].dataset.minutes)&&Number.isFinite(n?.left)&&n.left>=0&&Number.isFinite(n.end)&&n.end>=0&&(ut[u]=n)}),Number.isInteger(t.index)&&t.index>=0&&t.index<b.length&&(et=t.index))}catch{}let Ut=0;const z=()=>{const t=Object.fromEntries(Object.entries(bt).map(([n,u])=>[n,{group:u.group,onlyPending:u.onlyPending,items:u.items}]));try{localStorage.setItem(Bt,JSON.stringify({clocks:ut,index:et,choices:ct,boards:xt,stones:At,battles:qt,clues:t,cheat:N}))}catch{}};function ft(t){const n=ht.find($=>Number($.dataset.runWorld)===t),u=vt.get(t),s=xt[t];if(!n||!u||!s)return;const y=Number(u.maxPlaces)||3,D=Number(u.maxActions)||1,W=u.groups.flatMap($=>$.places||[]),j=new Map(W.map($=>[$.id,$]));!j.has(s.selectedPlace)&&W[0]&&(s.selectedPlace=W[0].id);const g=s.activePlayer||"",M=Array.isArray(s.visits[g])?s.visits[g]:[],Q=Number(s.actionsUsed[g])||0,Z=W.filter($=>Array.isArray(s.changes[$.id])&&s.changes[$.id].length>0),O=n.querySelector("[data-world-summary]");O&&(O.textContent=Z.length?`已变动 ${Z.length} 处`:"尚无世界变动",O.classList.toggle("is-dirty",Z.length>0));const U=n.querySelector("[data-world-players]");U&&Array.isArray(u.players)&&(U.innerHTML=u.players.map($=>{const x=Array.isArray(s.visits[$])?s.visits[$].length:0,T=Number(s.actionsUsed[$])||0,F=x>=y,X=$===g;return`<button type="button" role="tab" aria-selected="${X}" class="md-run-world-player${X?" is-active":""}${F?" is-done":""}" data-world-player="${a($)}">
          <strong>${a($)}</strong>
          <span>${x}/${y}地 · ${T}/${D}点</span>
        </button>`}).join(""));const J=n.querySelector("[data-world-banner]");if(J){const $=W.filter(x=>x.exclusive?.player===g);$.length?(J.hidden=!1,J.innerHTML=$.map(x=>{const T=!!s.exclusives[x.id];return`<div class="md-run-world-exclusive-tip${T?" is-given":""}">
            <span>${T?"✓ 已发":"🔴 必给专属"}：<strong>${a(x.exclusive.label)}</strong>（地点：${a(x.name)}）— ${a(x.exclusive.note||"")}</span>
            <button type="button" data-world-jump="${a(x.id)}">查看地点</button>
          </div>`}).join("")):(J.hidden=!0,J.innerHTML="")}const H=n.querySelector("[data-world-groups]");H&&(H.innerHTML=u.groups.map($=>`<div class="md-run-world-group">
        <h6>${a($.name)}${$.note?` <small>${a($.note)}</small>`:""}</h6>
        <div class="md-run-world-grid">${($.places||[]).map(x=>{const T=M.includes(x.id),F=Object.values(s.visits).filter(h=>Array.isArray(h)&&h.includes(x.id)).length,X=Array.isArray(s.changes[x.id])?s.changes[x.id].length:0,lt=x.id===s.selectedPlace,_=x.exclusive?.player===g&&!s.exclusives[x.id],Y=[X?`<em class="is-changed">改${X}</em>`:"",x.action?'<em class="is-action" title="含耗行动点暗格">⚡</em>':"",x.exclusive?`<em class="is-exclusive${_?" is-pulse":""}" title="角色专属">★</em>`:"",F?`<em class="is-visited">${F}</em>`:""].join("");return`<button type="button" class="md-run-world-place${lt?" is-selected":""}${T?" is-mine":""}${X?" has-change":""}" data-world-place="${a(x.id)}">
            <span>${a(x.name)}</span>${Y?`<span class="md-run-world-badges">${Y}</span>`:""}
          </button>`}).join("")}</div>
      </div>`).join(""));const k=n.querySelector("[data-world-card]"),m=j.get(s.selectedPlace);if(k&&m){const $=M.includes(m.id),x=Object.entries(s.visits).filter(([,_])=>Array.isArray(_)&&_.includes(m.id)).map(([_])=>_),T=Array.isArray(s.changes[m.id])?s.changes[m.id]:[],F=m.exclusive,X=!!s.exclusives[m.id],lt=Array.isArray(m.quick)?m.quick:["现场被清理/破坏","伪造并放置了新物品"];k.innerHTML=`<header class="md-run-world-card-head">
          <div>
            <h6>${a(m.name)}</h6>
            <small>${x.length?`已来过：${a(x.join("、"))}`:"尚无玩家搜查过此地"}</small>
          </div>
          ${g?`<button type="button" class="md-run-world-visit-btn${$?" is-active":""}" data-world-toggle-visit="${a(m.id)}">${$?`✓ ${a(g)}已搜（点此撤回）`:`＋ 记${a(g)}搜此地（${M.length}/${y}）`}</button>`:""}
        </header>
        <div class="md-run-world-tell">
          <strong>原状口述（照念给玩家）</strong>
          <p>${ot(m.text||"")}</p>
        </div>
        ${m.action?`<div class="md-run-world-secret">
          <div class="md-run-world-secret-head">
            <strong>⚡ 暗格 / 深入调查（需消耗 1 行动点）</strong>
            ${g?`<button type="button" data-world-use-action="${a(m.id)}">${Q>=D?`${a(g)}行动点已用（${Q}/${D}）`:`记${a(g)}耗 1 点开暗格`}</button>`:""}
          </div>
          <p>${ot(m.action)}</p>
        </div>`:""}
        ${F?`<div class="md-run-world-exclusive${F.player===g?" is-match":""}">
          <div>
            <strong>★ 专属线索（仅 ${a(F.player)} 可拿 · 不耗行动点）</strong>
            <p>【${a(F.label)}】${a(F.note||"")}</p>
          </div>
          <button type="button" data-world-toggle-exclusive="${a(m.id)}">${X?"✓ 已发放（点此撤回）":`标记已发给${a(F.player)}`}</button>
        </div>`:""}
        <div class="md-run-world-changes">
          <strong>🔴 本场世界变动（后来者必读）</strong>
          ${T.length?`<ol>${T.map((_,Y)=>`<li>
            <span><strong>${a(_.by||"玩家")}</strong>${_.cost?"（耗点）":""}：${a(_.note)}</span>
            <button type="button" aria-label="删除此条变动" data-world-del-change="${a(m.id)}:${Y}">删</button>
          </li>`).join("")}</ol>`:'<p class="md-run-world-empty">目前保持原状，尚无玩家改动此地。</p>'}
          <div class="md-run-world-quick">${lt.map(_=>`<button type="button" data-world-quick="${a(_)}">＋ ${a(_)}</button>`).join("")}</div>
          <div class="md-run-world-form">
            <input type="text" data-world-input placeholder="输入${a(g||"玩家")}对此地的更改/毁坏/移尸/伪造内容…" />
            <div class="md-run-world-form-actions">
              <label><input type="checkbox" data-world-cost ${Q<D?"checked":""} /> 记消耗 1 行动点</label>
              <button type="button" data-world-add-change="${a(m.id)}">记录变动</button>
            </div>
          </div>
        </div>`}const o=n.querySelector("[data-world-log-count]"),v=n.querySelector("[data-world-log-body]");if(o&&v){const $=Z.reduce((x,T)=>x+s.changes[T.id].length,0);o.textContent=`(${$})`,$?v.innerHTML=`<ul class="md-run-world-log-list">${Z.flatMap(x=>s.changes[x.id].map(T=>`<li>
          <button type="button" data-world-jump="${a(x.id)}">${a(x.name)}</button>
          <span><strong>${a(T.by||"玩家")}</strong>：${a(T.note)}</span>
        </li>`)).join("")}</ul>`:v.innerHTML='<p class="md-run-world-empty">全城尚无玩家制造世界变动。</p>'}}function ee(){for(const t of vt.keys())ft(t)}function zt(t,n){const u=new Map(t.players.map(g=>[g.name,g])),s=n.map(g=>u.get(g)).filter(Boolean),y=s.filter(g=>g.role==="good").length,D=s.length-y,W=y>D,j=W?t.goodResult||{color:"green",title:"🟢 青绿光",desc:"好人多于凶手"}:t.badResult||{color:"red",title:"🔴 血红光",desc:"凶手多于好人"};return{detail:s,goodCount:y,badCount:D,isGood:W,res:j}}function jt(t){const n=Yt.find(k=>Number(k.dataset.runStone)===t),u=St.get(t),s=At[t];if(!n||!u||!s)return;const y=Number(u.groupSize)||3,D=s.rounds.length,W=s.rounds.filter(k=>k.locked).length,j=n.querySelector("[data-stone-progress]");j&&(j.textContent=`${W} / ${D} 轮已完成`);const g=s.rounds[0]?.members||[],M=g.length===y?u.players.map(k=>k.name).filter(k=>!g.includes(k)):[],Q=new Set(s.rounds.slice(1).map(k=>k.picker).filter(Boolean)),Z=n.querySelector("[data-stone-rounds]");Z&&(Z.innerHTML=s.rounds.map((k,m)=>{const o=m===s.activeRound;let v="待选",$="";if(k.members.length===y){const T=zt(u,k.members);v=k.locked?T.isGood?"🟢绿":"🔴红":T.isGood?"绿?":"红?",$=T.isGood?" is-green":" is-red"}const x=m===0?"统票3人":k.picker?`${k.picker}选`:"待定发起";return`<button type="button" role="tab" aria-selected="${o}" class="md-run-stone-tab${o?" is-active":""}${k.locked?" is-locked":""}${$}" data-stone-round="${m}">
          <strong>第${m+1}轮</strong>
          <span>${a(x)} · ${v}</span>
        </button>`}).join(""));const O=s.activeRound,U=s.rounds[O],J=n.querySelector("[data-stone-stage]");if(J&&U){const k=O>0,m=U.members.length===y?zt(u,U.members):null,o=k?`<div class="md-run-stone-pickers">
        <strong>① 本轮发起人（从非首轮的 4 人中选 1 人，自动入组）</strong>
        ${M.length?`<div class="md-run-stone-chips">${M.map(x=>{const T=U.picker===x,F=!T&&Q.has(x);return`<button type="button" class="md-run-stone-chip${T?" is-selected":""}${F?" is-used":""}" data-stone-picker="${a(x)}">${a(x)}${F?"（已选过）":""}</button>`}).join("")}</div>`:'<p class="md-run-stone-hint">请先在第 1 轮选出统票最多的 3 人，系统会自动列出剩余 4 位可选人者。</p>'}
      </div>`:"",v=O===0?`点选投凶票数最多的 ${y} 人（已选 ${U.members.length}/${y}）`:U.picker?`② ${U.picker} 挑选 2 名同伴同摸（已选 ${U.members.length}/${y}）`:`② 点选本轮参与摸石的 ${y} 人（已选 ${U.members.length}/${y}）`,$=m?`<div class="md-run-stone-result is-${a(m.res.color)}">
        <div class="md-run-stone-signal">
          <strong>${a(m.res.title)}</strong>
          <span>${a(m.res.desc)}（好人 ${m.goodCount} · 凶手 ${m.badCount}）</span>
        </div>
        <ul class="md-run-stone-breakdown">${m.detail.map(x=>`<li class="is-${a(x.role)}"><strong>${a(x.name)}</strong><span>${a(x.tag||(x.role==="good"?"好人":"凶手"))}</span></li>`).join("")}</ul>
        <div class="md-run-stone-actions">
          <button type="button" class="md-run-stone-lock" data-stone-lock>${U.locked?"✓ 本轮已锁定（点此解锁重选）":`锁定第 ${O+1} 轮${O+1<D?"并进入下一轮 →":"（完成全部验身）"}`}</button>
          <button type="button" data-stone-clear>清空本轮</button>
        </div>
      </div>`:`<div class="md-run-stone-result is-pending">
        <span>还差 <strong>${Math.max(0,y-U.members.length)}</strong> 人即可自动判定光色（严禁让玩家看到手机屏幕）</span>
        ${U.members.length?'<button type="button" data-stone-clear>清空本轮</button>':""}
      </div>`;J.innerHTML=`${o}
        <div class="md-run-stone-members">
          <strong>${a(v)}</strong>
          <div class="md-run-stone-grid">${u.players.map(x=>{const T=U.members.includes(x.name),F=k&&U.picker===x.name,X=!T&&U.members.length>=y;return`<button type="button" class="md-run-stone-person is-${a(x.role)}${T?" is-selected":""}" data-stone-member="${a(x.name)}"${X?" disabled":""}>
              <strong>${a(x.name)}${F?" · 发起":""}</strong>
              <span>${a(x.tag||(x.role==="good"?"好人":"凶手"))}</span>
            </button>`}).join("")}</div>
        </div>
        ${$}`}const H=n.querySelector("[data-stone-history]");if(H){const k=s.rounds.map((m,o)=>({r:m,i:o})).filter(({r:m})=>m.members.length===y);k.length?H.innerHTML=`<div class="md-run-stone-log">
          <strong>五轮验身记录</strong>
          <ol>${k.map(({r:m,i:o})=>{const v=zt(u,m.members),$=o===0?"统票3人":m.picker?`${m.picker}发起`:`第${o+1}轮`;return`<li class="is-${a(v.res.color)}">
              <button type="button" data-stone-round="${o}">第${o+1}轮</button>
              <span>${a($)}：${a(m.members.join("、"))}</span>
              <strong>${v.isGood?"🟢 青绿":"🔴 血红"}（${v.goodCount}好${v.badCount}凶）</strong>
            </li>`}).join("")}</ol>
        </div>`:H.innerHTML=""}}function se(){for(const t of St.keys())jt(t)}function pt(t){const n=Xt.find(o=>Number(o.dataset.runBattle)===t),u=Mt.get(t),s=qt[t];if(!n||!u||!s)return;const y=u.players.filter(o=>!s.dead[o.name]),D=u.players.find(o=>o.name===s.activePlayer)||u.players[0],W=!!D?.halfPrice,j=u.cells.flatMap(o=>[{key:`${o.id}:top`,loc:o.name,layer:"上层",...o.top},{key:`${o.id}:bot`,loc:o.name,layer:"下层",...o.bot}]),g=j.filter(o=>o.kind==="item"),M=g.filter(o=>!s.searched[o.key]).length,Q=j.filter(o=>s.searched[o.key]).length,Z=n.querySelector("[data-battle-sub]");Z&&(Z.textContent=y.length<=2?`⚠️ 存活仅剩 ${y.length} 人，已达终局条件，可结束本轮进入灵石结局！`:M===0?"⚠️ 宝箱物品已全部搜空！即日起停止搜宝，仅进行报杀结算。":`固定顺序不可倒序 · 当前第 ${s.round} 时辰`);const O=n.querySelector("[data-battle-pills]");O&&(O.innerHTML=`<span class="md-run-battle-pill${y.length<=2?" is-warn":""}">存活 ${y.length}/${u.players.length}</span>
        <span class="md-run-battle-pill${M===0?" is-warn":""}">剩宝 ${M}/${g.length}</span>
        <span class="md-run-battle-pill">已搜 ${Q}/${j.length}</span>`);const U=n.querySelector("[data-battle-flags]");if(U){const o=Array.isArray(u.flags)?u.flags:[];U.innerHTML=o.map(v=>{const $=!!s.flags[v.id];return`<button type="button" class="md-run-battle-flag${$?" is-done":""}" data-battle-flag="${a(v.id)}">${$?"✓ ":"☐ "}${a(v.label)}</button>`}).join("")}const J=n.querySelector("[data-battle-roster]");J&&(J.innerHTML=u.players.map((o,v)=>{const $=!!s.dead[o.name];return`<div class="md-run-battle-player${o.name===s.activePlayer?" is-active":""}${$?" is-dead":""}">
          <button type="button" class="md-run-battle-pselect" data-battle-player="${a(o.name)}">
            <strong>${v+1}. ${a(o.name)}${$?" ☠":""}</strong>
            <span>${a(o.skill||"无技能")}</span>
          </button>
          <button type="button" class="md-run-battle-pdead" data-battle-dead="${a(o.name)}" title="切换存活/阵亡">${$?"复活":"阵亡"}</button>
        </div>`}).join(""));for(const o of n.querySelectorAll("[data-battle-tab]")){const v=o.dataset.battleTab===s.tab;o.setAttribute("aria-selected",String(v)),o.classList.toggle("is-active",v)}const H=n.querySelector("[data-battle-panel]");if(H)if(s.tab==="map"){const o=(v,$,x,T)=>{const F=`${v}:${$}`,X=s.searched[F],lt=Number(T.price)||0,_=lt?W?`${Math.round(lt/2)}两(半价)`:`${lt}两`:"";return`<button type="button" class="md-run-battle-slot is-${a(T.kind||"coin")}${X?" is-taken":""}" data-battle-slot="${a(F)}">
            <span class="md-run-battle-slot-top"><em>${x}</em><strong>${a(T.name)}</strong></span>
            <span class="md-run-battle-slot-sub">${X?`✓ ${a(X)}已搜`:_||"直接领银"}</span>
          </button>`};H.innerHTML=`<div class="md-run-battle-map-bar">
            <span>当前接待：<strong>${a(D?.name||"")}</strong>${W?' <mark class="md-run-highlight is-gate">开箱半价已自动折算</mark>':""}${D?.searches===2?' <mark class="md-run-highlight is-number">每轮可搜 2 地</mark>':""}</span>
          </div>
          <div class="md-run-battle-grid">${u.cells.map(v=>`<div class="md-run-battle-cell">
            <h6>${a(v.name)}</h6>
            <div class="md-run-battle-layers">
              ${o(v.id,"top","上",v.top)}
              ${o(v.id,"bot","下",v.bot)}
            </div>
          </div>`).join("")}</div>`}else{const o=String(s.round),v=Array.isArray(s.kills[o])?s.kills[o]:[],$=Array.isArray(u.weapons)?u.weapons:[],x=new Map($.map(h=>[h.name,h])),T=[],F=new Map,X=new Map,lt=new Map;for(const h of v){F.has(h.weapon)&&F.get(h.weapon)!==h.killer?T.push(`⚠️ 【${h.weapon}】在本时辰被 ${F.get(h.weapon)} 与 ${h.killer} 重复使用（严禁同轮传用）！`):F.set(h.weapon,h.killer),X.set(h.killer,(X.get(h.killer)||0)+1);const K=`${h.killer}->${h.target}`;lt.set(K,(lt.get(K)||0)+1)}for(const[h,K]of X){const nt=u.players.find(dt=>dt.name===h),V=Number(nt?.maxKills)||1;K>V&&T.push(`⚠️ ${h} 本时辰已报杀 ${K} 次（上限 ${V} 次）！`)}for(const[h,K]of lt)if(K>1){const[nt,V]=h.split("->");T.push(`⚠️ ${nt} 同轮重复击杀 ${V}（不可同杀 1 人）！`)}const _=new Map;for(const h of v){const nt=x.get(h.weapon)?.severity||"致伤";_.has(h.target)||_.set(h.target,[]),_.get(h.target).push(nt)}const Y=_.size?`<ul class="md-run-battle-announce-list">${[..._.entries()].map(([h,K])=>{const nt=`${o}:${h}`,V=s.resolved[nt]||"",dt=K.map(Lt=>Lt==="致命"?"【致命】需免死防具":"【致伤】需防伤防具").join(" ＋ ");return`<li class="${V?`is-${V}`:""}">
                <div>
                  <strong>${a(h)}</strong> 受到 <em>${a(dt)}</em>
                  ${V==="blocked"?" <small>（已验防具并收回）</small>":V==="killed"?" <small>（无防具已阵亡 · 收全卡）</small>":""}
                </div>
                <div class="md-run-battle-resolve-btns">
                  <button type="button" data-battle-resolve="${a(h)}:blocked">✓ 防具抵挡</button>
                  <button type="button" data-battle-resolve="${a(h)}:killed">☠ 标记阵亡</button>
                </div>
              </li>`}).join("")}</ul>`:'<p class="md-run-world-empty">本时辰暂无报杀记录。</p>';H.innerHTML=`<div class="md-run-battle-round-bar">
            <strong>第 ${s.round} 时辰 · 杀人报备（仅 DM 可见）</strong>
            <div>
              ${s.round>1?'<button type="button" data-battle-round-step="-1">← 上一时辰</button>':""}
              <button type="button" data-battle-round-step="1">进入第 ${s.round+1} 时辰 →</button>
            </div>
          </div>
          <div class="md-run-battle-form">
            <label>报杀人<select data-battle-killer>${u.players.map(h=>`<option value="${a(h.name)}"${h.name===s.activePlayer?" selected":""}>${a(h.name)}${s.dead[h.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <label>使用武器<select data-battle-weapon>${$.map(h=>`<option value="${a(h.name)}">${a(h.name)}（${a(h.severity)}）</option>`).join("")}</select></label>
            <label>被杀目标<select data-battle-target>${u.players.map(h=>`<option value="${a(h.name)}"${h.name!==s.activePlayer&&!s.dead[h.name],""}>${a(h.name)}${s.dead[h.name]?"（已亡）":""}</option>`).join("")}</select></label>
            <button type="button" class="md-run-battle-add-kill" data-battle-add-kill>＋ 记录报杀</button>
          </div>
          ${T.length?`<div class="md-run-battle-warnings">${T.map(h=>`<p>${a(h)}</p>`).join("")}</div>`:""}
          <div class="md-run-battle-kill-list">
            <strong>秘密报备明细（含武器名 · 严禁朗读武器名）</strong>
            ${v.length?`<ol>${v.map((h,K)=>{const nt=x.get(h.weapon)?.severity||"";return`<li><span><strong>${a(h.killer)}</strong> 用 <em>${a(h.weapon)}</em>（${a(nt)}）杀 <strong>${a(h.target)}</strong></span><button type="button" data-battle-del-kill="${K}">删</button></li>`}).join("")}</ol>`:'<p class="md-run-world-empty">尚未录入本时辰报杀。</p>'}
          </div>
          <div class="md-run-battle-announce">
            <strong>📢 公开宣读稿（已隐藏武器名 · 宣读前禁临时交易）</strong>
            ${Y}
          </div>`}const k=n.querySelector("[data-battle-history-count]"),m=n.querySelector("[data-battle-history-body]");if(k&&m){const o=Object.entries(s.kills).filter(([,$])=>Array.isArray($)&&$.length>0).sort(($,x)=>Number($[0])-Number(x[0])),v=o.reduce(($,[,x])=>$+x.length,0);k.textContent=`(${v})`,m.innerHTML=o.length?`<ul class="md-run-world-log-list">${o.map(([$,x])=>`<li>
            <strong>第${a($)}时辰</strong>
            <span>${a(x.map(T=>`${T.killer}→${T.target}(${T.weapon})`).join("；"))}</span>
          </li>`).join("")}</ul>`:'<p class="md-run-world-empty">尚无报杀记录。</p>'}}function ae(){for(const t of Mt.keys())pt(t)}function Gt(t){return String(t||"").split(" ").filter(Boolean).every(n=>{const[u,s]=n.split("=");return ct[u]===s})}function we(){if(!I)return;const t=new Map(I.items.map(n=>[n.id,n]));for(const n of c.querySelectorAll("[data-run-cheat-links]")){const u=Number(n.dataset.runCheatLinks),s=n.querySelector("[data-cheat-step-chips]");if(!s)continue;const y=rt[u]||[];s.innerHTML=y.map(D=>{const W=t.get(D);if(!W)return"";const j=W.kind==="qa",g=!j&&!!N.solved[D],M=j?"🛡":g?"✓":"○";return`<button type="button" class="md-run-cheat-chip${j?" is-qa":""}${g?" is-solved":""}" data-cheat-jump="${a(D)}"><span>${M}</span>${a(W.title)}</button>`}).join("")}}function it(t=""){if(!I||!A)return;const n=I.items,u=n.filter(o=>o.kind!=="qa"),s=u.filter(o=>!!N.solved[o.id]).length,y=rt[et]||[],D=new Set(y);N.group==="__step__"&&!y.length&&(N.group="__all__"),C&&(C.setAttribute("aria-pressed",String(st)),C.classList.toggle("is-active",st),C.textContent=st?"← 返回流程":`开本小抄${u.length?` · ${s}/${u.length}`:""}`);const W=A.querySelector("[data-cheat-progress]");W&&(W.textContent=u.length?`真相已破 ${s} / ${u.length}`:`共 ${n.length} 条`,W.classList.toggle("is-complete",u.length>0&&s===u.length));const j=A.querySelector("[data-cheat-search]"),g=A.querySelector("[data-cheat-clear-search]");j&&j.value!==N.query&&(j.value=N.query),g&&(g.hidden=!N.query);const M=Array.isArray(I.groups)?I.groups:[],Q=[...y.length?[{id:"__step__",label:"本步相关",count:y.filter(o=>n.some(v=>v.id===o)).length}]:[],{id:"__all__",label:"全部",count:n.length},...M.map(o=>({id:o.id,label:o.label,count:n.filter(v=>v.group===o.id).length}))],Z=A.querySelector("[data-cheat-tabs]");Z&&(Z.innerHTML=Q.map(o=>{const v=N.group===o.id;return`<button type="button" role="tab" aria-selected="${v}" class="md-run-cheat-tab${v?" is-active":""}${o.id==="__step__"?" is-step":""}" data-cheat-group="${a(o.id)}">${a(o.label)} <small>${o.count}</small></button>`}).join(""));const O=Array.isArray(I.roles)?I.roles:[],U=A.querySelector("[data-cheat-roles]");U&&(O.length?(U.hidden=!1,U.innerHTML=`<span class="md-run-cheat-roles-label">${a(I.rolesLabel||"按持卡角色：")}</span>
          <button type="button" class="md-run-cheat-role${N.role?"":" is-active"}" data-cheat-role="">全部</button>
          ${O.map(o=>`<button type="button" class="md-run-cheat-role${N.role===o?" is-active":""}" data-cheat-role="${a(o)}">${a(o)}</button>`).join("")}`):U.hidden=!0);const J=N.query.trim().toLowerCase(),H=n.filter(o=>!(N.group==="__step__"&&!D.has(o.id)||N.group!=="__all__"&&N.group!=="__step__"&&o.group!==N.group||N.role&&!(Array.isArray(o.roles)&&o.roles.includes(N.role))||J&&![o.title,o.tag,...o.roles||[],...o.holders||[],...o.steps||[],...o.traps||[],o.answer,...(o.branchNotes||[]).map(([,$])=>$)].filter(Boolean).join(" ").toLowerCase().includes(J))),k=A.querySelector("[data-cheat-list]");k&&(H.length?k.innerHTML=H.map(o=>{const v=o.kind==="qa",$=!v&&!!N.solved[o.id],x=D.has(o.id),T=!!N.expanded[o.id]||!!J,F=Array.isArray(o.steps)?o.steps:[],X=v?F.length:Math.min(F.length,Math.max(1,Number(N.revealed[o.id])||1)),lt=!!N.answers[o.id],_=(Array.isArray(o.branchNotes)?o.branchNotes:[]).filter(([V])=>Gt(V)),Y=Array.isArray(o.holders)?o.holders:[],h=Array.isArray(o.traps)?o.traps:[],K=Array.isArray(o.roles)?o.roles:[],nt=T?`<div class="md-run-cheat-card-body">
            ${_.length?`<div class="md-run-cheat-branches">${_.map(([,V])=>`<p>⚡ <strong>本场分支口径：</strong>${ot(V)}</p>`).join("")}</div>`:""}
            ${Y.length?`<div class="md-run-cheat-holders">
              <strong>📌 持卡点名</strong>
              <ul>${Y.map(V=>`<li>${ot(V)}</li>`).join("")}</ul>
            </div>`:""}
            ${F.length?`<div class="md-run-cheat-steps">
              <div class="md-run-cheat-steps-head">
                <strong>${v?a(I.qaHeadLabel||"🛡 推土机防杠 / 标准口径"):`🪜 递进引导（当前第 ${X} / ${F.length} 级 · 防剧透）`}</strong>
                ${!v&&X>1?`<button type="button" data-cheat-reset-hint="${a(o.id)}">收回到第 1 级</button>`:""}
              </div>
              <ol>${F.slice(0,X).map((V,dt)=>`<li class="is-level-${Math.min(4,dt+1)}"><em>${v?`要点 ${dt+1}`:`第 ${dt+1} 级`}</em><div>${ot(V)}</div></li>`).join("")}</ol>
              ${v?"":`<div class="md-run-cheat-step-actions">
                ${X<F.length?`<button type="button" class="md-run-cheat-more" data-cheat-more="${a(o.id)}">＋ 推进一步提示 (${X}/${F.length})</button>`:'<span class="md-run-cheat-maxed">已展开全部阶梯提示</span>'}
                ${o.answer?`<button type="button" class="md-run-cheat-ans-btn${lt?" is-open":""}" data-cheat-answer="${a(o.id)}">${lt?"🙈 隐藏底牌":"👁 查看完整底牌"}</button>`:""}
              </div>`}
            </div>`:""}
            ${o.answer&&(lt||v)?`<div class="md-run-cheat-answer"><strong>🎯 ${v?a(I.qaAnswerLabel||"一句话收口"):"真相底牌（仅 DM 核对）"}</strong><p>${ot(o.answer)}</p></div>`:""}
            ${h.length?`<div class="md-run-cheat-traps">
              <strong>⚠️ ${a(I.trapsLabel||"红鲱鱼 / 误区防堵")}</strong>
              <ul>${h.map(V=>`<li>${ot(V)}</li>`).join("")}</ul>
            </div>`:""}
          </div>`:"";return`<article class="md-run-cheat-card${v?" is-qa":""}${$?" is-solved":""}${T?" is-expanded":""}" data-cheat-card="${a(o.id)}">
            <header class="md-run-cheat-card-head">
              <button type="button" class="md-run-cheat-card-toggle" data-cheat-expand="${a(o.id)}" aria-expanded="${T}">
                <span class="md-run-cheat-caret">${T?"▾":"▸"}</span>
                <span class="md-run-cheat-title-wrap">
                  <strong>${a(o.title)}</strong>
                  <span class="md-run-cheat-meta">
                    ${x?'<em class="is-step">本步</em>':""}
                    ${o.tag?`<em>${a(o.tag)}</em>`:""}
                    ${K.map(V=>`<em class="is-role">${a(V)}</em>`).join("")}
                  </span>
                </span>
              </button>
              ${v?'<span class="md-run-cheat-qa-pill">防杠</span>':`<button type="button" class="md-run-cheat-solve${$?" is-solved":""}" data-cheat-solve="${a(o.id)}">${$?"✓ 已破":"☐ 未破"}</button>`}
            </header>
            ${nt}
          </article>`}).join(""):k.innerHTML='<p class="md-run-cheat-empty">没有匹配的小抄条目，换个关键词或点「全部」查看。</p>');const m=G?.querySelector("[data-cheat-return-label]");if(m){const o=b[et]?.querySelector("h4")?.textContent||`第 ${et+1} 步`;m.textContent=`停在 ${et+1}/${b.length} · ${o}`}if(we(),t){const o=globalThis.CSS?.escape?CSS.escape(t):String(t).replace(/["\\]/g,"\\$&");A.querySelector(`[data-cheat-card="${o}"]`)?.scrollIntoView({block:"nearest"})}}function $t(t,{focusId:n="",group:u=""}={}){if(!(!I||!A)){if(t&&!st&&R&&(wt=R.scrollTop),st=!!t,u&&(N.group=u,u==="__step__"&&!n))for(const s of rt[et]||[])N.expanded[s]===void 0&&(N.expanded[s]=!0);if(n){N.expanded={...N.expanded};for(const s of rt[et]||[])N.expanded[s]=s===n;N.expanded[n]=!0,N.role="",N.query=""}c.classList.toggle("is-cheat-open",st),at&&(at.hidden=st),A.hidden=!st,b.forEach((s,y)=>{s.hidden=st||y!==et});for(const s of c.querySelectorAll("video"))s.closest("[data-run-step]")?.hidden&&s.pause();E.hidden=st,q.hidden=st,w.hidden=st,G&&(G.hidden=!st),it(n),R&&(st&&!n?R.scrollTop=0:st||(R.scrollTop=wt)),z()}}function ke(t){return t?t==="直发"||t==="附发"||t==="联动"||t==="联动直发"||t==="私发"?"direct":t==="报点"||t==="索要"?"ask":t==="可埋"||t==="搜到才给"?"special":t==="卷宗"||t==="列表"||t==="道具"?"public":"neutral":"neutral"}function gt(t){const n=te.find(_=>Number(_.dataset.runClue)===t),u=Ct.get(t),s=bt[t];if(!n||!u||!s)return;const y=u.unit||"张",D=Array.isArray(u.groups)?u.groups:[];!D.some(_=>_.id===s.group)&&D[0]&&(s.group=D[0].id);const W=_=>Math.max(1,Number(_?.count)||1);let j=0,g=0,M=0,Q=0;const Z=[];for(const _ of D){const Y=Array.isArray(_.cards)?_.cards:[],h=[];for(const K of Y){const nt=W(K);j+=nt;const V=s.items[K.id]||"";V==="sent"?g+=nt:V==="buried"||V==="missed"?M+=nt:(Q+=1,h.push(K))}h.length&&Z.push({group:_,cards:h})}const O=g+M,U=Math.max(0,j-O),J=n.querySelector("[data-clue-progress]");J&&(U===0?J.textContent=M?`✓ 本轮已齐 · 已发 ${g}/${j}${y}（${M}${y} 埋/未搜）`:`✓ 本轮已齐 · ${g}/${j}${y}`:J.textContent=M?`已发 ${g}/${j}${y} · 埋/未搜 ${M} · 待发 ${U}${y}`:`已发 ${g}/${j}${y} · 待发 ${U}${y}`,J.classList.toggle("is-complete",U===0));const H=n.querySelector("[data-clue-pending-toggle]");H&&(H.setAttribute("aria-pressed",String(s.onlyPending)),H.classList.toggle("is-active",s.onlyPending),H.textContent=s.onlyPending?`显示全部 (待发 ${Q})`:`只看未发 (${Q})`);const k=n.querySelector("[data-clue-search]"),m=n.querySelector("[data-clue-clear-search]");k&&k.value!==s.query&&(k.value=s.query),m&&(m.hidden=!s.query);const o=n.querySelector("[data-clue-tabs]");o&&(o.innerHTML=D.map(_=>{const Y=Array.isArray(_.cards)?_.cards:[];let h=0,K=0;for(const dt of Y){const Lt=W(dt);h+=Lt,s.items[dt.id]&&(K+=Lt)}const nt=h>0&&K===h,V=!s.query.trim()&&_.id===s.group;return`<button type="button" role="tab" aria-selected="${V}" class="md-run-clue-tab${V?" is-active":""}${nt?" is-done":""}" data-clue-group="${a(_.id)}">
          <strong>${a(_.label)}</strong>
          <span>${nt?`✓ ${K}/${h}${a(y)}`:`${K}/${h}${a(y)}`}</span>
        </button>`}).join(""));const v=s.query.trim().toLowerCase(),$=D.find(_=>_.id===s.group)||D[0];let x=[];if(v)for(const _ of D)for(const Y of Array.isArray(_.cards)?_.cards:[])[_.label,Y.code,Y.name,Y.mode,Y.trigger,Y.next,...Array.isArray(Y.branchHints)?Y.branchHints.map(([,K])=>K):[]].filter(Boolean).join(" ").toLowerCase().includes(v)&&x.push({group:_,card:Y});else $&&(x=(Array.isArray($.cards)?$.cards:[]).map(_=>({group:$,card:_})));s.onlyPending&&(x=x.filter(({card:_})=>!s.items[_.id]));const T=n.querySelector("[data-clue-bar]");if(T){if(v)T.hidden=!1,T.innerHTML=`<span class="md-run-clue-note">跨角色搜索命中 <strong>${x.length}</strong> 条线索卡${s.onlyPending?"（仅未发）":""}</span>`;else if($){const Y=(Array.isArray($.cards)?$.cards:[]).filter(K=>K.starter),h=Y.filter(K=>!s.items[K.id]);$.note||Y.length?(T.hidden=!1,T.innerHTML=`${$.note?`<span class="md-run-clue-note">${ot($.note)}</span>`:"<span></span>"}
            ${h.length?`<button type="button" class="md-run-clue-batch" data-clue-batch-starter="${a($.id)}">⚡ 一键发齐本角色起手卡 (${h.length})</button>`:Y.length?'<span class="md-run-clue-batch-done">✓ 起手卡已发齐</span>':""}`):(T.hidden=!0,T.innerHTML="")}}const F=n.querySelector("[data-clue-list]");if(F)if(!x.length)F.innerHTML=`<p class="md-run-clue-empty">${v?"没有匹配的线索卡，换个关键词或点「清空」查看。":"当前视图下没有待发线索卡 ✓"}</p>`;else{const _=!!v;F.innerHTML=x.map(({group:Y,card:h})=>{const K=s.items[h.id]||"",nt=W(h),V=h.exception==="buried"||h.exception==="missed"?h.exception:"",dt=!!(V&&K===V),Lt=V==="buried"?dt?"✓ 已埋掉":"标记埋掉":dt?"✓ 没搜到":"标记没搜到",re=(Array.isArray(h.branchHints)?h.branchHints:[]).filter(([Ft])=>Gt(Ft)),xe=K==="sent"?"✓":K==="buried"?"埋":K==="missed"?"×":"";return`<article class="md-run-clue-item${K?` is-${K}`:""}${h.alert?" is-alert":""}${h.court?" is-court":""}" data-clue-item="${a(h.id)}">
            <button type="button" class="md-run-clue-main" data-clue-toggle="${a(h.id)}" aria-pressed="${K==="sent"}">
              <span class="md-run-clue-box" aria-hidden="true">${xe}</span>
              <span class="md-run-clue-info">
                <span class="md-run-clue-title-row">
                  ${_?`<em class="md-run-clue-role">${a(Y.label)}</em>`:""}
                  ${h.code?`<code class="md-run-clue-code">${a(h.code)}</code>`:""}
                  <strong>${a(h.name)}</strong>
                  ${nt>1?`<em class="md-run-clue-count">×${nt}${a(y)}</em>`:""}
                  ${h.mode?`<em class="md-run-clue-mode is-${ke(h.mode)}">${a(h.mode)}</em>`:""}
                  ${h.court?'<em class="md-run-clue-court">可呈堂</em>':""}
                </span>
                ${h.trigger?`<span class="md-run-clue-meta"><b>怎么发：</b>${ot(h.trigger)}</span>`:""}
                ${h.next?`<span class="md-run-clue-next"><b>发完做：</b>${ot(h.next)}</span>`:""}
                ${re.length?re.map(([,Ft])=>`<span class="md-run-clue-branch">⚡ ${ot(Ft)}</span>`).join(""):""}
              </span>
            </button>
            ${V?`<button type="button" class="md-run-clue-exc${dt?" is-active":""}" data-clue-exc="${a(h.id)}:${V}" aria-pressed="${dt}">${Lt}</button>`:""}
          </article>`}).join("")}const X=n.querySelector("[data-clue-audit-count]"),lt=n.querySelector("[data-clue-audit-body]");X&&lt&&(X.textContent=Q?`(还差 ${U}${y} · ${Q} 项)`:"(✓ 全部已处理)",Z.length?lt.innerHTML=`<div class="md-run-clue-audit-groups">${Z.map(({group:_,cards:Y})=>`<div class="md-run-clue-audit-group">
          <div class="md-run-clue-audit-head">
            <strong>${a(_.label)}（待发 ${Y.reduce((h,K)=>h+W(K),0)}${a(y)}）</strong>
            <button type="button" data-clue-jump="${a(_.id)}">切到此人</button>
          </div>
          <ul>${Y.map(h=>`<li>
            <span class="md-run-clue-audit-text">${h.code?`<code>${a(h.code)}</code> `:""}<strong>${a(h.name)}</strong>${h.mode?`<em>${a(h.mode)}</em>`:""}${h.trigger?`<small> — ${a(h.trigger)}</small>`:""}</span>
            <button type="button" data-clue-toggle="${a(h.id)}">标记已发</button>
          </li>`).join("")}</ul>
        </div>`).join("")}</div>`:lt.innerHTML='<p class="md-run-clue-empty">本轮所有线索卡均已发放或记录完结，可以推进下一步。</p>')}function ne(){for(const t of Ct.keys())gt(t)}function Kt(){for(const t of Nt)t.value=ct[t.dataset.runChoice];for(const t of kt)t.hidden=!Gt(t.dataset.runBranch);ne(),it()}function Pt(){for(const[t,n]of ut.entries()){const u=b[t].querySelector(".md-run-timer");if(!u)continue;n.end&&(n.left=Math.max(0,n.end-Date.now()),n.left||(n.end=0,n.announced=!0,z()));const s=Math.ceil(n.left/1e3);u.querySelector("output").textContent=`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;const y=u.querySelector('[role="status"]'),D=n.announced?"时间到，可结束公聊或加时。":"";y.textContent!==D&&(y.textContent=D);const W=u.querySelector('[data-run-clock="toggle"]');W.textContent=n.end?"暂停":"开始",W.disabled=!n.left&&!n.end}}function _t(t){if(!Number.isInteger(t)||t<0||t>=b.length)return;const n=ut[et];t!==et&&n.end&&(n.left=Math.max(0,n.end-Date.now()),n.end=0,n.announced=n.left===0),b.forEach((u,s)=>{u.hidden=st||s!==t});for(const u of c.querySelectorAll("video"))u.closest("[data-run-step]")?.hidden&&u.pause();et=t,i.value=String(et),f.value=et+1,w.textContent=`${et+1} / ${b.length}`,E.disabled=et===0,q.disabled=et===b.length-1,!st&&R&&(R.scrollTop=0),it(),z(),Pt()}const Jt=(t=!1)=>{c.open?(R&&(R.scrollTop=0),c.focus?.()):(c.showModal(),d.dataset.runOpened="",Pt(),Ut=setInterval(()=>{if(!c.isConnected){clearInterval(Ut);return}Pt()},250)),t&&I&&$t(!0)};B.addEventListener("click",()=>Jt(!1)),P?.addEventListener("click",()=>Jt(!0)),C?.addEventListener("click",()=>{!st&&(rt[et]||[]).length&&N.group==="__all__"?$t(!0,{group:"__step__"}):$t(!st)}),c.addEventListener("cancel",t=>{st&&(t.preventDefault(),$t(!1))}),c.querySelector("[data-run-close]").addEventListener("click",()=>c.close()),c.querySelector("[data-run-new]").addEventListener("click",()=>{if(window.confirm("新开一场会重置本场步骤、计时、发卡记录、小抄进度和已选选项。继续吗？")){for(const t of Object.keys(ct))ct[t]="";for(const t of c.querySelectorAll("audio, video"))t.pause(),t.readyState&&(t.currentTime=0);b.forEach((t,n)=>{ut[n]={left:Number(t.dataset.minutes)*6e4,end:0,announced:!1}});for(const[t,n]of vt)xt[t]=Ot(n);for(const[t,n]of St)At[t]=It(n);for(const[t,n]of Mt)qt[t]=Dt(n);for(const[t,n]of Ct)bt[t]=Wt(n);N=mt(),st&&$t(!1),Kt(),ee(),se(),ae(),ne(),_t(0)}}),c.addEventListener("close",()=>{delete d.dataset.runOpened,clearInterval(Ut),B.focus({preventScroll:!0})}),E.addEventListener("click",()=>_t(et-1)),q.addEventListener("click",()=>_t(et+1)),i.addEventListener("change",()=>_t(Number(i.value)));for(const t of Nt)t.addEventListener("change",()=>{ct[t.dataset.runChoice]=t.value,Kt(),z()});c.addEventListener("click",t=>{if(I){if(t.target.closest("[data-cheat-return]")){$t(!1);return}if(t.target.closest("[data-cheat-open-step]")){for(const k of rt[et]||[])N.expanded[k]=!0;$t(!0,{group:"__step__"});return}const g=t.target.closest("[data-cheat-jump]");if(g){const k=g.dataset.cheatJump;$t(!0,{focusId:k,group:"__step__"});return}if(t.target.closest("[data-cheat-clear-search]")){N.query="",it(),A?.querySelector("[data-cheat-search]")?.focus();return}if(t.target.closest("[data-cheat-collapse-all]")){N.expanded={},N.query="",z(),it();return}const M=t.target.closest("[data-cheat-group]");if(M){if(N.group=M.dataset.cheatGroup,N.group==="__step__"){const k=rt[et]||[];if(k.every(m=>!N.expanded[m]))for(const m of k)N.expanded[m]=!0}z(),it();return}const Q=t.target.closest("[data-cheat-role]");if(Q){const k=Q.dataset.cheatRole;N.role=N.role===k?"":k,z(),it();return}const Z=t.target.closest("[data-cheat-expand]");if(Z){const k=Z.dataset.cheatExpand;N.expanded[k]=!N.expanded[k],z(),it();return}const O=t.target.closest("[data-cheat-solve]");if(O){const k=O.dataset.cheatSolve;N.solved[k]=!N.solved[k],z(),it();return}const U=t.target.closest("[data-cheat-more]");if(U){const k=U.dataset.cheatMore,m=I.items.find($=>$.id===k),o=Array.isArray(m?.steps)?m.steps.length:1,v=Math.max(1,Number(N.revealed[k])||1);N.revealed[k]=Math.min(o,v+1),N.expanded[k]=!0,z(),it();return}const J=t.target.closest("[data-cheat-reset-hint]");if(J){const k=J.dataset.cheatResetHint;N.revealed[k]=1,z(),it();return}const H=t.target.closest("[data-cheat-answer]");if(H){const k=H.dataset.cheatAnswer;N.answers[k]=!N.answers[k],N.expanded[k]=!0,z(),it();return}}const n=t.target.closest("[data-run-clue]");if(n){const j=Number(n.dataset.runClue),g=Ct.get(j),M=bt[j];if(g&&M){const Q=t.target.closest("[data-clue-group]");if(Q){M.group=Q.dataset.clueGroup,M.query="",z(),gt(j);return}const Z=t.target.closest("[data-clue-jump]");if(Z){M.group=Z.dataset.clueJump,M.query="",z(),gt(j),n.querySelector("[data-clue-tabs]")?.scrollIntoView({block:"nearest"});return}if(t.target.closest("[data-clue-pending-toggle]")){M.onlyPending=!M.onlyPending,z(),gt(j);return}if(t.target.closest("[data-clue-clear-search]")){M.query="",gt(j),n.querySelector("[data-clue-search]")?.focus();return}const O=t.target.closest("[data-clue-batch-starter]");if(O){const H=O.dataset.clueBatchStarter,k=(g.groups||[]).find(m=>m.id===H);if(k&&Array.isArray(k.cards)){for(const m of k.cards)m.starter&&!M.items[m.id]&&(M.items[m.id]="sent");z(),gt(j)}return}const U=t.target.closest("[data-clue-toggle]");if(U){const H=U.dataset.clueToggle;M.items[H]==="sent"?delete M.items[H]:M.items[H]="sent",z(),gt(j);return}const J=t.target.closest("[data-clue-exc]");if(J){const[H,k]=J.dataset.clueExc.split(":");H&&(k==="buried"||k==="missed")&&(M.items[H]===k?delete M.items[H]:M.items[H]=k,z(),gt(j));return}}}const u=t.target.closest("[data-run-battle]");if(u){const j=Number(u.dataset.runBattle),g=qt[j];if(g){const M=t.target.closest("[data-battle-flag]");if(M){const m=M.dataset.battleFlag;g.flags[m]=!g.flags[m],z(),pt(j);return}const Q=t.target.closest("[data-battle-player]");if(Q){g.activePlayer=Q.dataset.battlePlayer,z(),pt(j);return}const Z=t.target.closest("[data-battle-dead]");if(Z){const m=Z.dataset.battleDead;g.dead[m]=!g.dead[m],z(),pt(j);return}const O=t.target.closest("[data-battle-tab]");if(O){g.tab=O.dataset.battleTab,z(),pt(j);return}const U=t.target.closest("[data-battle-slot]");if(U){const m=U.dataset.battleSlot;g.searched[m]?delete g.searched[m]:g.searched[m]=g.activePlayer||"已搜",z(),pt(j);return}const J=t.target.closest("[data-battle-round-step]");if(J){const m=Number(J.dataset.battleRoundStep);g.round=Math.max(1,g.round+m),z(),pt(j);return}if(t.target.closest("[data-battle-add-kill]")){const m=u.querySelector("[data-battle-killer]")?.value,o=u.querySelector("[data-battle-weapon]")?.value,v=u.querySelector("[data-battle-target]")?.value;if(m&&o&&v){const $=String(g.round),x=Array.isArray(g.kills[$])?[...g.kills[$]]:[];x.push({killer:m,weapon:o,target:v}),g.kills[$]=x,z(),pt(j)}return}const H=t.target.closest("[data-battle-del-kill]");if(H){const m=Number(H.dataset.battleDelKill),o=String(g.round),v=Array.isArray(g.kills[o])?[...g.kills[o]]:[];Number.isInteger(m)&&m>=0&&m<v.length&&(v.splice(m,1),g.kills[o]=v,z(),pt(j));return}const k=t.target.closest("[data-battle-resolve]");if(k){const[m,o]=k.dataset.battleResolve.split(":"),v=`${g.round}:${m}`;g.resolved[v]===o?(delete g.resolved[v],o==="killed"&&(g.dead[m]=!1)):(g.resolved[v]=o,o==="killed"&&(g.dead[m]=!0)),z(),pt(j);return}}}const s=t.target.closest("[data-run-stone]");if(s){const j=Number(s.dataset.runStone),g=St.get(j),M=At[j];if(g&&M){const Q=Number(g.groupSize)||3,Z=t.target.closest("[data-stone-round]");if(Z){const H=Number(Z.dataset.stoneRound);Number.isInteger(H)&&H>=0&&H<M.rounds.length&&(M.activeRound=H,z(),jt(j));return}const O=M.rounds[M.activeRound],U=t.target.closest("[data-stone-picker]");if(U&&O&&M.activeRound>0){const H=U.dataset.stonePicker;if(O.picker!==H){const k=O.picker;O.picker=H;const m=O.members.filter(o=>o!==k&&o!==H);O.members=[H,...m].slice(0,Q),O.locked=!1,z(),jt(j)}return}const J=t.target.closest("[data-stone-member]");if(J&&O){const H=J.dataset.stoneMember,k=O.members.indexOf(H);if(k>=0){if(M.activeRound>0&&O.picker===H)return;O.members.splice(k,1),O.locked=!1}else O.members.length<Q&&(O.members.push(H),O.locked=!1);z(),jt(j);return}if(t.target.closest("[data-stone-clear]")&&O){O.members=M.activeRound>0&&O.picker?[O.picker]:[],O.locked=!1,z(),jt(j);return}if(t.target.closest("[data-stone-lock]")&&O&&O.members.length===Q){if(O.locked=!O.locked,O.locked&&M.activeRound+1<M.rounds.length){const H=M.activeRound+1,k=M.rounds[H];if(!k.picker){const m=M.rounds[0]?.members||[],o=new Set(M.rounds.slice(1).map($=>$.picker).filter(Boolean)),v=g.players.map($=>$.name).find($=>!m.includes($)&&!o.has($));v&&(k.picker=v,k.members.includes(v)||(k.members=[v]))}M.activeRound=H}z(),jt(j);return}}}const y=t.target.closest("[data-run-world]");if(y){const j=Number(y.dataset.runWorld),g=xt[j];if(g){const M=t.target.closest("[data-world-player]");if(M){g.activePlayer=M.dataset.worldPlayer,z(),ft(j);return}const Q=t.target.closest("[data-world-place], [data-world-jump]");if(Q){g.selectedPlace=Q.dataset.worldPlace||Q.dataset.worldJump,z(),ft(j),y.querySelector("[data-world-card]")?.scrollIntoView({behavior:"smooth",block:"nearest"});return}const Z=t.target.closest("[data-world-toggle-visit]");if(Z&&g.activePlayer){const m=Z.dataset.worldToggleVisit,o=Array.isArray(g.visits[g.activePlayer])?[...g.visits[g.activePlayer]]:[],v=o.indexOf(m);v>=0?o.splice(v,1):o.push(m),g.visits[g.activePlayer]=o,z(),ft(j);return}if(t.target.closest("[data-world-use-action]")&&g.activePlayer){const m=Number(g.actionsUsed[g.activePlayer])||0;g.actionsUsed[g.activePlayer]=m?0:1,z(),ft(j);return}const U=t.target.closest("[data-world-toggle-exclusive]");if(U){const m=U.dataset.worldToggleExclusive;g.exclusives[m]=!g.exclusives[m],z(),ft(j);return}const J=t.target.closest("[data-world-quick]");if(J){const m=y.querySelector("[data-world-input]");m&&(m.value=m.value?`${m.value}；${J.dataset.worldQuick}`:J.dataset.worldQuick,m.focus());return}const H=t.target.closest("[data-world-add-change]");if(H){const m=H.dataset.worldAddChange,o=y.querySelector("[data-world-input]"),v=y.querySelector("[data-world-cost]"),$=o?.value.trim();if(!$){o?.focus();return}const x=!!v?.checked,T=Array.isArray(g.changes[m])?[...g.changes[m]]:[];T.push({by:g.activePlayer||"玩家",note:$,cost:x}),g.changes[m]=T,x&&g.activePlayer&&(g.actionsUsed[g.activePlayer]=(Number(g.actionsUsed[g.activePlayer])||0)+1),z(),ft(j);return}const k=t.target.closest("[data-world-del-change]");if(k){const[m,o]=k.dataset.worldDelChange.split(":"),v=Number(o),$=Array.isArray(g.changes[m])?[...g.changes[m]]:[];if(Number.isInteger(v)&&v>=0&&v<$.length){const[x]=$.splice(v,1);g.changes[m]=$,x?.cost&&x.by&&Number(g.actionsUsed[x.by])>0&&(g.actionsUsed[x.by]-=1),z(),ft(j)}return}}}const D=t.target.closest("[data-run-clock]")?.dataset.runClock;if(!D)return;Pt();const W=ut[et];D==="toggle"&&(W.end=W.end?0:W.left?Date.now()+W.left:0),D==="add"&&(W.end?W.end+=3e5:W.left+=3e5,W.announced=!1),D==="reset"&&(W.left=Number(b[et].dataset.minutes)*6e4,W.end=0,W.announced=!1),z(),Pt()}),c.addEventListener("input",t=>{const n=t.target.closest("[data-clue-search]");if(n){const s=n.closest("[data-run-clue]");if(s){const y=Number(s.dataset.runClue),D=bt[y];D&&(D.query=n.value,gt(y))}return}const u=t.target.closest("[data-cheat-search]");!u||!I||(N.query=u.value,it())}),c.addEventListener("keydown",t=>{if(t.key==="Escape"&&t.target.closest("[data-clue-search]")){const u=t.target.closest("[data-run-clue]"),s=u?Number(u.dataset.runClue):-1,y=bt[s];if(y?.query){t.preventDefault(),t.stopPropagation(),y.query="",gt(s);return}}if(t.key==="Escape"&&t.target.closest("[data-cheat-search]")&&N.query){t.preventDefault(),t.stopPropagation(),N.query="",it();return}if(t.key!=="Enter")return;const n=t.target.closest("[data-world-input]");n&&(t.preventDefault(),n.closest(".md-run-world-changes")?.querySelector("[data-world-add-change]")?.click())}),Kt(),ee(),se(),ae(),it(),_t(et),r&&Jt()}function os(l,r,{includeLive:e=!0}={}){const p=l.querySelectorAll("[data-run-step]"),d=r.find(({deck:i})=>i.classList.contains("md-case-workspace"))?.slides,c=r.find(({deck:i})=>!i.classList.contains("md-case-workspace"))?.slides;if(!p.length)return;const L=l.ownerDocument;function S(i,f,w){const E=L.createElement("details");E.className="md-run-reference";const q=L.createElement("summary");q.textContent=f,E.append(q),E.addEventListener("toggle",()=>{E.open&&E.children.length===1&&w(E)}),(i.querySelector(".md-run-resources")||i).append(E)}function b(i,f){const w=i.querySelector("img")?.cloneNode();w&&f.append(w)}for(const i of p){if(!i.dataset.runReference)continue;let f;try{f=JSON.parse(i.dataset.runReference)}catch{continue}if(!f||typeof f!="object")continue;const{live:w,layout:E,boardStep:q,caseIndices:B}=f;if(e&&Array.isArray(w)&&w.length===2&&w.every(P=>typeof P=="string")){const[P,C]=w,A=L.createElement("aside");A.className="md-run-live";const G=L.createElement("h5");G.textContent="现场整理与更新白板";const at=L.createElement("strong");at.textContent=P;const R=L.createElement("p");if(R.textContent=C,A.append(G,at,R),Array.isArray(E)){const I=L.createElement("ul");I.className="md-run-layout";for(const rt of E){const mt=L.createElement("li");mt.textContent=rt,I.append(mt)}A.append(I)}(i.querySelector(".md-run-resources")||i.querySelector("dl")).before(A)}Number.isInteger(q)&&c?.[q-1]&&S(i,`本步白板 · 第 ${q} 笔`,P=>{const C=c[q-1];b(C,P);const A=L.createElement("p");A.textContent=C.querySelectorAll("dd")[1].textContent,P.append(A)}),!(!Array.isArray(B)||!B.length||!B.every(P=>Number.isInteger(P)&&d?.[P]))&&S(i,`本重案件卡 · ${B.length} 张`,P=>{const C=L.createElement("select");C.setAttribute("aria-label","选择本重案件");const A=L.createElement("div");for(const at of B){const R=L.createElement("option");R.value=String(at),R.textContent=d[at].querySelector("h4").textContent,C.append(R)}const G=()=>{const at=d[Number(C.value)];A.replaceChildren(),b(at,A);const R=at.querySelector(".md-trace-notes").cloneNode(!0);R.className="md-run-case-notes",R.removeAttribute("tabindex"),R.removeAttribute("aria-label"),R.querySelector(".md-linked-board")?.remove(),A.append(R)};C.addEventListener("change",G),P.append(C,A),G()})}}const ye=[{id:"A",x:24,y:80,w:700,h:430,title:"A · 林家主干与旧案人",note:"血缘、婚姻、恋人三条支线，先画这一块"},{id:"B",x:744,y:80,w:632,h:430,title:"B · 制药、江家、温家、于家",note:"外姓姻亲与共事关系，第二轮补"},{id:"C",x:24,y:530,w:700,h:236,title:"C · 2015.08.15 七名死者",note:"按现场与死亡时间分三组，别按亲疏分组"},{id:"D",x:744,y:530,w:632,h:236,title:"D · 2020 六席与四重改写",note:"席位只有六个，徐光由 DM 扮演"}],ce={kin:{cls:"rg-l-kin",dash:"",note:"亲缘（实线）"},marriage:{cls:"rg-l-marriage",dash:"",note:"婚姻（双线）"},lover:{cls:"rg-l-lover",dash:"6 5",note:"恋人（细虚线）"},affair:{cls:"rg-l-affair",dash:"4 4",note:"秘密关系（赤虚线）"},work:{cls:"rg-l-work",dash:"1 4",note:"从属 / 共事（点线）"},kill:{cls:"rg-l-kill",dash:"",note:"杀害（红箭头）"}},We=[{value:0,label:"开场"},{value:1,label:"第一重"},{value:2,label:"第二重"},{value:3,label:"第三重"}],ie={dead:{x:44,y:598,cols:4,gapX:170,gapY:34},seats:{x:764,y:598,cols:3,gapX:170,gapY:34}},de={groups:{x:44,y:686,dy:19},conclusion:{x:764,y:686,dy:19}},Qt=["亲缘","婚姻","恋人","秘密","从属","杀害"],ve="手绘时按这六种线型区分，别另造符号",Ue="默认全开；点「第一重」起可照着逐层补线";let ue=0;function tt(l){return a(String(l??""))}function ze(l){return l.w??112}function Ge(l,r,e=0){if(!e)return`M ${l.x} ${l.y} L ${r.x} ${r.y}`;const p=r.x-l.x,d=r.y-l.y,c=Math.hypot(p,d)||1,L=(l.x+r.x)/2,S=(l.y+r.y)/2,b=-d/c,i=p/c;return`M ${l.x} ${l.y} Q ${L+b*e} ${S+i*e} ${r.x} ${r.y}`}function Ke(l,r,e=0){if(!e)return{x:(l.x+r.x)/2,y:(l.y+r.y)/2};const p=r.x-l.x,d=r.y-l.y,c=Math.hypot(p,d)||1;return{x:(l.x+r.x)/2+-d/c*e*.5,y:(l.y+r.y)/2+p/c*e*.5}}function Je(l,r){return l.map(e=>{const p=ze(e),d=46,c=e.x-p/2,L=e.y-d/2,S=[];e.seat&&S.push(`<circle class="rg-seat" cx="${c+p-9}" cy="${L+9}" r="4.2" />`),e.dead&&S.push(`<text class="rg-cross" x="${c+10}" y="${L+14}">†</text>`);const b=e.sub?`<text class="rg-sub" x="${e.x}" y="${e.y+13}">${tt(e.sub)}</text>`:"";return`<g class="rg-node${e.dead?" is-dead":""}${e.seat?" is-seat":""}" data-id="${tt(e.id)}" data-group="${tt(e.group||"lin")}" data-rg-layer="${e.layer??0}" tabindex="0" role="button" aria-label="${tt(e.name)}${e.sub?"，"+tt(e.sub):""}">
      <rect x="${c}" y="${L}" width="${p}" height="${d}" rx="7" />
      <text class="rg-name" x="${e.x}" y="${e.y-1}">${tt(e.name)}</text>
      ${b}
      ${S.join("")}
    </g>`}).join(`
`)}function Fe(l,r){return l.map((e,p)=>{const d=r.get(e.from),c=r.get(e.to);if(!d||!c)return"";const L=ce[e.kind]||ce.kin,S=e.bend??0,b=Ge(d,c,S),i=e.dash??L.dash,f=e.kind==="kill"?' marker-end="url(#rg-arrow)"':"",w=e.kind==="marriage"?`<path class="rg-edge rg-l-marriage rg-double" d="${b}" transform="translate(0 3)" />`:"",E=e.label?(()=>{const q=Ke(d,c,S),B=e.label.length*9.5+8;return`<g class="rg-edge-label" data-rg-layer="${e.layer??0}" data-edge="${p}">
            <rect x="${q.x-B/2}" y="${q.y-8}" width="${B}" height="16" rx="3" />
            <text x="${q.x}" y="${q.y}" >${tt(e.label)}</text>
          </g>`})():"";return`<g class="rg-edge-group" data-edge="${p}" data-from="${tt(e.from)}" data-to="${tt(e.to)}" data-rg-layer="${e.layer??0}">
      <path class="rg-edge ${L.cls}" d="${b}"${i?` stroke-dasharray="${i}"`:""}${f} />
      ${w}
    </g>${E}`}).join(`
`)}function Ve(l=Qt,r=ve){return`<div class="rg-legend">
    ${["kin","marriage","lover","affair","work","kill"].map((p,d)=>`<span><i class="rg-swatch rg-swatch-${p}"></i>${tt(l[d]??Qt[d])}</span>`).join(`
    `)}
    <span><b class="rg-dot"></b>玩家席</span>
    <span class="rg-dagger">† 死者</span>
    <span class="rg-legend-hint">${tt(r)}</span>
  </div>`}function Ze(l=ye){return l.map(r=>`<g class="rg-zone">
    <rect x="${Number(r.x)}" y="${Number(r.y)}" width="${Number(r.w)}" height="${Number(r.h)}" rx="10" />
    <text class="rg-zone-title" x="${Number(r.x)+18}" y="${Number(r.y)+26}">${tt(r.title)}</text>
    <text class="rg-zone-note" x="${Number(r.x)+18}" y="${Number(r.y)+44}">${tt(r.note)}</text>
  </g>`).join(`
`)}function pe(l,r,e,{cols:p=2,gapX:d=150,gapY:c=34}={}){return l.map((L,S)=>{const b=S%p,i=Math.floor(S/p);return`<g class="rg-chip"><rect x="${r+b*d}" y="${e+i*c}" width="132" height="26" rx="5" />
      <text x="${r+b*d+10}" y="${e+i*c+17}">${tt(L)}</text></g>`}).join(`
`)}function Qe(l){const r=l.join(`
`).trim();let e;try{e=JSON.parse(r)}catch{return'<p class="md-relation-fallback">关系图数据无法解析，请参考下方关系清单。</p>'}const p=Array.isArray(e.nodes)?e.nodes.filter(A=>A&&A.id&&Number.isFinite(A.x)):[];if(!p.length)return'<p class="md-relation-fallback">关系图数据为空。</p>';const d=Array.isArray(e.edges)?e.edges:[],c=new Map(p.map(A=>[A.id,A]));ue+=1;const L=`rg${ue}`,S=e.title||"人物关系图",b=e.subtitle||"",i=Array.isArray(e.zones)&&e.zones.length?e.zones:ye,f=Array.isArray(e.layers)&&e.layers.length?e.layers:We,w=Math.max(...f.map(A=>Number(A.value)||0)),E=typeof e.viewBox=="string"&&/^[\d.\s-]+$/.test(e.viewBox)?e.viewBox:"0 0 1400 790",q={dead:{...ie.dead,...e.listPos?.dead||{}},seats:{...ie.seats,...e.listPos?.seats||{}}},B={groups:{...de.groups,...e.textPos?.groups||{}},conclusion:{...de.conclusion,...e.textPos?.conclusion||{}}},P=Array.isArray(e.legend)?e.legend:Qt;return`<figure class="md-relation-graph" data-rg="${L}" data-rg-layer="${w}" data-rg-max-layer="${w}">
  <figcaption>
    <p class="rg-title">${tt(S)}</p>
    ${b?`<p class="rg-subtitle">${tt(b)}</p>`:""}
  </figcaption>
  <div class="rg-toolbar" role="group" aria-label="按真相层查看">
    <span class="rg-toolbar-label">看哪一层</span>
    ${f.map(A=>`<button type="button" class="rg-layer-btn${Number(A.value)===w?" is-active":""}" data-rg-set-layer="${Number(A.value)||0}" aria-pressed="${Number(A.value)===w}">${tt(A.label)}</button>`).join("")}
    <span class="rg-toolbar-tip">${tt(e.layerTip||Ue)}</span>
  </div>
  <div class="rg-canvas">
    <svg viewBox="${E}" role="img" aria-label="${tt(S)}">
      <defs><marker id="rg-arrow" viewBox="0 0 10 10" refX="9" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
      <path d="M 0 0 L 10 5 L 0 10 z" class="rg-arrow-head" />
    </marker></defs>
      ${Ze(i)}
      <g class="rg-edges">${Fe(d,c)}</g>
      <g class="rg-nodes">${Je(p)}</g>
      ${e.dead?pe(e.dead,q.dead.x,q.dead.y,q.dead):""}
      ${e.seats?pe(e.seats,q.seats.x,q.seats.y,q.seats):""}
      ${e.groups?`<g class="rg-conclusion">${e.groups.map((A,G)=>`<text x="${B.groups.x}" y="${Number(B.groups.y)+G*Number(B.groups.dy)}">${tt(A)}</text>`).join("")}</g>`:""}
      ${e.conclusion?`<g class="rg-conclusion">${e.conclusion.map((A,G)=>`<text x="${B.conclusion.x}" y="${Number(B.conclusion.y)+G*Number(B.conclusion.dy)}">${tt(A)}</text>`).join("")}</g>`:""}
    </svg>
  </div>
  ${Ve(P,e.legendHint||ve)}
  <div class="rg-inspector" hidden><p class="rg-inspector-empty">点任意人物，看他在这张网里的所有连线。</p></div>
  <script type="application/json" class="rg-spec">${r.replace(/</g,"\\u003c")}<\/script>
</figure>`}function ls(l){l.querySelectorAll("[data-rg]").forEach(e=>{if(e.dataset.rgBound)return;e.dataset.rgBound="1";let p=null;try{p=JSON.parse(e.querySelector(".rg-spec")?.textContent||"{}")}catch{p=null}const d=e.querySelector(".rg-inspector"),c=d?.innerHTML||"",L=i=>{e.dataset.rgLayer=String(i),e.querySelectorAll("[data-rg-layer]").forEach(f=>{const w=Number(f.getAttribute("data-rg-layer")||0);f.classList.toggle("is-off",w>i)}),e.querySelectorAll("[data-rg-set-layer]").forEach(f=>{const w=Number(f.dataset.rgSetLayer)===i;f.classList.toggle("is-active",w),f.setAttribute("aria-pressed",String(w))}),S()},S=()=>{e.querySelectorAll(".rg-node.is-active, .rg-edge-group.is-active, .rg-edge-label.is-active").forEach(i=>{i.classList.remove("is-active"),i.classList.remove("is-dim")}),d&&(d.hidden=!0,d.innerHTML=c)},b=i=>{const f=p?.nodes?.find(E=>E.id===i);if(!f)return;S(),e.querySelectorAll(".rg-node").forEach(E=>{E.classList.toggle("is-active",E.dataset.id===i),E.classList.toggle("is-dim",E.dataset.id!==i)});const w=[];e.querySelectorAll(".rg-edge-group").forEach(E=>{const q=E.dataset.from===i||E.dataset.to===i;if(E.classList.toggle("is-active",q),E.classList.toggle("is-dim",!q),!q)return;const B=p.edges[Number(E.dataset.edge)],P=B.from===i?B.to:B.from,C=p.nodes.find(A=>A.id===P);w.push(`<li><b>${tt(C?.name||P)}</b><span>${tt(B.label||"")}</span></li>`)}),e.querySelectorAll(".rg-edge-label").forEach(E=>{const q=p.edges[Number(E.dataset.edge)];E.classList.toggle("is-dim",!(q&&(q.from===i||q.to===i)))}),d&&(d.hidden=!1,d.innerHTML=`<div class="rg-inspector-head">
            <p class="rg-inspector-name">${tt(f.name)}</p>
            <p class="rg-inspector-sub">${tt(f.sub||"")}</p>
          </div>
          ${f.note?`<p class="rg-inspector-note">${tt(f.note)}</p>`:""}
          ${w.length?`<ul class="rg-inspector-list">${w.join("")}</ul>`:'<p class="rg-inspector-empty">这个人暂时没有连线。</p>'}`)};e.querySelectorAll("[data-rg-set-layer]").forEach(i=>{i.addEventListener("click",()=>L(Number(i.dataset.rgSetLayer)))}),e.querySelectorAll(".rg-node").forEach(i=>{i.addEventListener("click",()=>b(i.dataset.id)),i.addEventListener("keydown",f=>{(f.key==="Enter"||f.key===" ")&&(f.preventDefault(),b(i.dataset.id))})}),e.querySelector(".rg-canvas")?.addEventListener("click",i=>{i.target.closest(".rg-node")||S()}),L(Number(e.dataset.rgMaxLayer)||3)})}const Ye=/^[a-z][a-z0-9+.-]*:/i,Xe=/^(https?|mailto):/i,ge=l=>!Ye.test(l)||Xe.test(l),Tt="\0";function Ht(l){const r=[];let e=String(l).replace(/`([^`]+)`/g,(p,d)=>(r.push(d),`${Tt}${r.length-1}${Tt}`));return e=a(e),e=e.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g,(p,d,c)=>ge(c)?`<img src="${c}" alt="${d}" loading="lazy" />`:p),e=e.replace(/\[([^\]]+)\]\(([^)\s]+)\)/g,(p,d,c)=>{if(!ge(c))return p;const L=/^https?:/i.test(c)?' target="_blank" rel="noopener"':"";return`<a href="${c}"${L}>${d}</a>`}),e=e.replace(/\*\*([^*]+)\*\*/g,"<strong>$1</strong>"),e=e.replace(/(^|[^*])\*([^*\n]+)\*/g,"$1<em>$2</em>"),e.replace(new RegExp(`${Tt}(\\d+)${Tt}`,"g"),(p,d)=>`<code>${a(r[Number(d)])}</code>`)}const ts=/^\s*\|?\s*:?-{1,}:?\s*(\|\s*:?-{1,}:?\s*)*\|?\s*$/,me=/^\s*\|/;function Vt(l){let r=l.trim();return r.startsWith("|")&&(r=r.slice(1)),r.endsWith("|")&&!r.endsWith("\\|")&&(r=r.slice(0,-1)),r.split(/(?<!\\)\|/).map(e=>e.trim().replace(/\\\|/g,"|"))}function es(l){const r=l.startsWith(":"),e=l.endsWith(":");return r&&e?"center":e?"right":r?"left":""}function ss(l){return l.reduce((r,e)=>{if(!r)return e;const p=/[A-Za-z0-9)\]"'`]$/.test(r)&&/^[A-Za-z0-9([<"'`]/.test(e)?" ":"";return r+p+e},"")}function cs(l,{whiteboardImages:r=!1,runbookCase:e,videoUrl:p}={}){const d=String(l??"").replace(/\r\n?/g,`
`).split(`
`);if(/^---\s*$/.test(d[0]??"")){const C=d.findIndex((A,G)=>G>0&&/^---\s*$/.test(A));C>0&&C<=40&&d.splice(0,C+1)}const c=[];let L=[],S=null,b=[],i=null,f="";const w=()=>{L.length&&c.push(`<p>${Ht(ss(L))}</p>`),L=[]},E=()=>{S&&c.push(`<${S.tag}>${S.items.map(C=>`<li>${Ht(C)}</li>`).join("")}</${S.tag}>`),S=null},q=()=>{b.length&&c.push(`<blockquote>${b.map(C=>`<p>${Ht(C)}</p>`).join("")}</blockquote>`),b=[]},B=()=>{w(),E(),q()},P=()=>{if(r&&f==="dm-runbook")c.push(Oe(i,{...e,videoUrl:p}));else if(r&&f==="relation-graph")c.push(Qe(i));else if(r&&["whiteboard-cards","whiteboard-trace","case-cards","case-workspace"].includes(f)){const C={"case-cards":"case","whiteboard-trace":"trace","case-workspace":"case-workspace"}[f]??"board";c.push(Se(i,C))}else if(r&&f==="whiteboard-images"){const C=i.map(A=>A.match(/^([^|]+)\|([A-Za-z0-9+/]+={0,2})$/));if(C.length&&C.every(A=>A&&A[2].length%4===0)){const A=C.map(([,G,at])=>`<img src="data:image/svg+xml;base64,${at}" alt="${a(G)}" decoding="async" />`);c.push(`<div class="md-whiteboard-images">${A.join("")}</div>`)}else c.push("<p>白板图暂时无法显示，请参考下方的连线清单和分笔脚本。</p>")}else{const C=f==="whiteboard"?' class="md-whiteboard"':"";c.push(`<pre${C}><code>${a(i.join(`
`))}</code></pre>`)}i=null,f=""};for(let C=0;C<d.length;C+=1){const A=d[C],G=A.replace(/\s+$/,"");if(i){/^\s*```/.test(G)?P():i.push(A);continue}const at=G.match(/^\s*```\s*([A-Za-z][\w-]*)?\s*$/);if(at){B(),i=[],f=at[1]||"";continue}if(!G.trim()){B();continue}const R=G.match(/^(#{1,4})\s+(.*)$/);if(R){B();const N=Math.min(Math.max(R[1].length,2),4);c.push(`<h${N}>${Ht(R[2])}</h${N}>`);continue}if(/^\s*(-{3,}|\*{3,}|_{3,})\s*$/.test(G)){B(),c.push("<hr />");continue}if(me.test(G)&&d[C+1]&&ts.test(d[C+1])){B();const N=Vt(G),st=Vt(d[C+1]).map(es),wt=[];let ut=C+2;for(;ut<d.length&&me.test(d[ut]);)wt.push(Vt(d[ut])),ut+=1;C=ut-1;const Bt=(ct,kt,ht)=>{const vt=st[ht]?` style="text-align:${st[ht]}"`:"";return`<${ct}${vt}>${Ht(kt)}</${ct}>`},Nt=`<thead><tr>${N.map((ct,kt)=>Bt("th",ct,kt)).join("")}</tr></thead>`,yt=wt.length?`<tbody>${wt.map(ct=>`<tr>${N.map((kt,ht)=>Bt("td",ct[ht]??"",ht)).join("")}</tr>`).join("")}</tbody>`:"";c.push(`<div class="md-table"><table>${Nt}${yt}</table></div>`);continue}const I=G.match(/^>\s?(.*)$/);if(I){w(),E(),b.push(I[1]);continue}q();const rt=G.match(/^\s*[-*+]\s+(.*)$/),mt=G.match(/^\s*\d+[.)]\s+(.*)$/);if(rt||mt){w();const N=rt?"ul":"ol";(!S||S.tag!==N)&&E(),S||(S={tag:N,items:[]}),S.items.push((rt||mt)[1]);continue}E(),L.push(G.trim())}return i&&P(),B(),c.join(`
`)}export{ns as a,ls as b,os as c,rs as m,cs as r};
