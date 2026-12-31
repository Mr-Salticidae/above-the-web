import { escapeHtml } from './account-core.js';

const runbookHighlights = /(?<gate>不要翻开下一页|不可翻开下一页|重投仍平|强制公开不能藏|经典版(?:跳过走向说明|跳过|省略)|只拿出符合条件的一个剧场)|(?<material>虚拟轨\s*\d+(?:[–—／/、-]\d+)*|现实轨\s*\d+(?:[–—／/、-]\d+)*|《Remember Me》|《Hello Zepp》|「名侦探的分析思路」[\d–—\s]*|编号\s*46|剧场\s*[12])|(?<number>每地最多(?:搜)?两条|每人最多藏一张|五人留在现实搜证，一人进虚拟|\d{1,2}:\d{2}|\d+\s*(?:AP|分钟|点))/g;

function highlightRunbookText(value) {
  let position = 0;
  let html = '';
  for (const match of value.matchAll(runbookHighlights)) {
    const kind = match.groups.gate ? 'gate' : match.groups.material ? 'material' : 'number';
    html += escapeHtml(value.slice(position, match.index));
    html += `<mark class="md-run-highlight is-${kind}">${escapeHtml(match[0])}</mark>`;
    position = match.index + match[0].length;
  }
  return html + escapeHtml(value.slice(position));
}

function renderSceneLine(line) {
  const match = line.match(/^【([^】]+)】(.*)$/);
  if (!match) return `<li>${highlightRunbookText(line)}</li>`;
  const [, role, words] = match;
  const kind = role.includes('DM 念') ? 'speak' : role.includes('玩家接话') ? 'player' : 'cue';
  return `<li class="md-run-scene-${kind}"><strong>${escapeHtml(role)}</strong><div>${highlightRunbookText(words)}</div></li>`;
}

function renderScene(scene, branches) {
  let scripts;
  if (scene.startsWith('[')) {
    try { scripts = JSON.parse(scene); } catch { /* 继续显示旧版文本格式。 */ }
  }
  if (Array.isArray(scripts) && scripts.every((script) => Array.isArray(script)
    && typeof script[0] === 'string' && Array.isArray(script[1])
    && script[1].every((line) => Array.isArray(line) && typeof line[0] === 'string' && typeof line[1] === 'string'))) {
    return scripts.map(([title, lines], i) => `<details class="md-run-reference md-run-scene"${branches?.[i] ? ` data-run-branch="${escapeHtml(branches[i])}" hidden` : ''}>
      <summary>${escapeHtml(title)}</summary><ol>${lines.map(([role, text]) => {
        const kind = role.startsWith('DM 念') ? 'speak' : role.startsWith('DM ') ? 'cue' : 'player';
        return `<li class="md-run-scene-${kind}"><strong>${escapeHtml(role)}</strong><div>${highlightRunbookText(text)}</div></li>`;
      }).join('')}</ol></details>`).join('');
  }
  return `<details class="md-run-reference md-run-scene"><summary>小剧场 · 台词与走位</summary><ol>${scene.split('；').map(renderSceneLine).join('')}</ol></details>`;
}

function renderAudioTrack(track) {
  const [name, encoded, source] = track.split('~');
  const included = encoded && /^[A-Za-z0-9+/]+={0,2}$/.test(encoded);
  const remote = encoded?.match(/^@([a-f0-9]{40}|[a-f0-9]{64})$/)?.[1];
  const official = source && /^https:\/\//.test(source) ? `<a href="${escapeHtml(source)}" target="_blank" rel="noopener noreferrer">官方试听与下载页</a>` : '';
  const load = remote ? `<button type="button" data-run-audio-load="${remote}">播放音频</button>` : '';
  const loop = isBgm(name) ? '<button type="button" data-run-audio-loop aria-pressed="false" aria-label="单曲循环">单曲循环 · 关</button>' : '';
  return `<div class="md-run-audio-track"><strong>${escapeHtml(name)}</strong>${official}${load}${loop}<label>${included || remote ? '替换本机音源' : '选择音频'} <input type="file" accept="audio/*,.mp3,.m4a,.wav,.ogg,.flac" data-run-audio="${escapeHtml(name)}"></label><audio controls preload="none"${included ? ` src="data:audio/mpeg;base64,${encoded}"` : ' hidden'}></audio><small role="status"></small></div>`;
}

function renderVideoTrack(track, videoUrl) {
  const [name, note, key] = track.split('~');
  const remote = videoUrl && key ? videoUrl(key) : '';
  return `<div class="md-run-video-track"><div class="md-run-video-head"><strong>${escapeHtml(name)}</strong>${note ? `<small>${escapeHtml(note)}</small>` : ''}</div>
    <div class="md-run-video-actions"><button type="button" data-run-video-fullscreen>⛶ 全屏放映</button><label>${remote ? '替换本机视频（可选）' : '选择本机视频'} <input type="file" accept="video/*,.mp4,.mov,.m4v,.webm" data-run-video="${escapeHtml(name)}"></label></div>
    <video controls playsinline preload="${remote ? 'metadata' : 'none'}"${remote ? ` data-run-video-src="${escapeHtml(remote)}"` : ' hidden'}></video><small role="status">${remote ? '官网片源可直接播放；也可换本机视频' : '本机视频不入库、不上传，选一次自动记住'}</small></div>`;
}

const isBgm = (track) => track.startsWith('BGM · ');

const runChoices = {
  edition: ['本场开法', { standard: '普通版（首次带本建议）', classic: '经典版' }],
  verdict: ['首轮处决名单是否包含简清', { yes: '包含简清', no: '不包含简清' }],
  ending: ['玩家最终向警方汇报了什么', { reveal: '说出徐光骗保或多层虚拟', conceal: '只汇报两人已死，隐去骗保和多层虚拟' }],
};

function parseRunReference(reference) {
  if (!reference) return null;
  try {
    const parsed = JSON.parse(reference);
    return parsed && typeof parsed === 'object' ? parsed : null;
  } catch {
    return null;
  }
}

function runDecision(reference) {
  return parseRunReference(reference)?.decision || null;
}

function runCheatSheet(reference) {
  const sheet = parseRunReference(reference)?.cheatSheet;
  return sheet && typeof sheet === 'object' && Array.isArray(sheet.items) && sheet.items.length ? sheet : null;
}

function runCheatIds(reference) {
  const ids = parseRunReference(reference)?.cheatIds;
  return Array.isArray(ids) ? ids.filter((id) => typeof id === 'string' && id) : [];
}

function findRunCheatSheet(steps) {
  for (const fields of steps) {
    const sheet = runCheatSheet(fields[7]);
    if (sheet) return sheet;
  }
  return null;
}

function renderStepCheatLinks(cheatIds, stepIndex, sheet) {
  if (!sheet || !cheatIds.length) return '';
  const valid = cheatIds.filter((id) => sheet.items.some((item) => item.id === id));
  if (!valid.length) return '';
  return `<aside class="md-run-cheat-links" data-run-cheat-links="${stepIndex}" aria-label="本步开本小抄">
    <div class="md-run-cheat-links-head">
      <strong>📋 本步开本小抄（点击直达）</strong>
      <button type="button" data-cheat-open-step="${stepIndex}">展开本步全部 (${valid.length})</button>
    </div>
    <div class="md-run-cheat-chips" data-cheat-step-chips></div>
  </aside>`;
}

function renderCheatPanel(sheet) {
  if (!sheet) return '';
  const title = sheet.title || '开本小抄 · 推理引导';
  const subtitle = sheet.subtitle || '随时切出查持卡点名与逐级扶车，不打断当前步骤与计时';
  return `<section class="md-run-cheat" data-run-cheat hidden aria-label="${escapeHtml(title)}">
    <header class="md-run-cheat-head">
      <div>
        <h4>${escapeHtml(title)}</h4>
        <p>${escapeHtml(subtitle)}</p>
      </div>
      <div class="md-run-cheat-head-actions">
        <span class="md-run-cheat-progress" data-cheat-progress></span>
        <button type="button" data-cheat-collapse-all>全部收起</button>
      </div>
    </header>
    <div class="md-run-cheat-search">
      <input type="search" data-cheat-search placeholder="${escapeHtml(sheet.searchPlaceholder || '搜真相、持卡人、卡名、误区词（如 回水弯、隐形眼镜、埋卡）…')}" aria-label="搜索开本小抄" />
      <button type="button" data-cheat-clear-search hidden aria-label="清空搜索">清空</button>
    </div>
    <div class="md-run-cheat-tabs" role="tablist" aria-label="小抄分组" data-cheat-tabs></div>
    <div class="md-run-cheat-roles" aria-label="按角色点名筛选" data-cheat-roles></div>
    <div class="md-run-cheat-list" data-cheat-list></div>
  </section>`;
}

function runClueBoard(reference) {
  const board = parseRunReference(reference)?.clueBoard;
  return board && typeof board === 'object' && Array.isArray(board.groups) && board.groups.length ? board : null;
}

function renderClueBoard(board, stepIndex) {
  if (!board) return '';
  const title = board.title || '本轮线索发卡记录板';
  const totalItems = board.groups.reduce((sum, g) => sum + (Array.isArray(g.cards) ? g.cards.length : 0), 0);
  if (!totalItems) return '';
  return `<section class="md-run-clue" data-run-clue="${stepIndex}" aria-label="${escapeHtml(title)}">
    <header class="md-run-clue-head">
      <div>
        <h5>🃏 ${escapeHtml(title)}</h5>
        ${board.subtitle ? `<p>${escapeHtml(board.subtitle)}</p>` : ''}
      </div>
      <div class="md-run-clue-head-meta">
        <span class="md-run-clue-progress" data-clue-progress></span>
        ${totalItems >= 4 ? '<button type="button" class="md-run-clue-filter" data-clue-pending-toggle aria-pressed="false">只看未发</button>' : ''}
      </div>
    </header>
    ${totalItems >= 10 ? `<div class="md-run-clue-search">
      <input type="search" data-clue-search placeholder="${escapeHtml(board.searchPlaceholder || '搜卡名、编号、地点或转告人（跨角色速查）…')}" aria-label="搜索本轮线索卡" />
      <button type="button" data-clue-clear-search hidden aria-label="清空搜索">清空</button>
    </div>` : ''}
    ${board.groups.length > 1 ? '<div class="md-run-clue-tabs" role="tablist" aria-label="按角色或批次切换" data-clue-tabs></div>' : ''}
    <div class="md-run-clue-bar" data-clue-bar hidden></div>
    <div class="md-run-clue-list" data-clue-list></div>
    ${board.groups.length > 1 ? `<details class="md-run-reference md-run-clue-audit" data-clue-audit>
      <summary>本轮查漏 · 待发清单 <span data-clue-audit-count></span></summary>
      <div data-clue-audit-body></div>
    </details>` : ''}
  </section>`;
}

function runWorldBoard(reference) {
  try {
    const board = JSON.parse(reference)?.worldBoard;
    return board && typeof board === 'object' && Array.isArray(board.groups) && board.groups.length ? board : null;
  } catch {
    return null;
  }
}

function runStoneCheck(reference) {
  try {
    const cfg = JSON.parse(reference)?.stoneCheck;
    return cfg && typeof cfg === 'object' && Array.isArray(cfg.players) && cfg.players.length >= 3 ? cfg : null;
  } catch {
    return null;
  }
}

function runBattleBoard(reference) {
  try {
    const cfg = JSON.parse(reference)?.battleBoard;
    return cfg && typeof cfg === 'object' && Array.isArray(cfg.players) && Array.isArray(cfg.cells) ? cfg : null;
  } catch {
    return null;
  }
}

function renderBattleBoard(cfg, stepIndex) {
  if (!cfg) return '';
  const title = cfg.title || '搜宝与轮次结算板';
  return `<section class="md-run-battle" data-run-battle="${stepIndex}" aria-label="${escapeHtml(title)}">
    <header class="md-run-battle-head">
      <div>
        <h5>${escapeHtml(title)}</h5>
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
  </section>`;
}

function renderStoneCheck(cfg, stepIndex) {
  if (!cfg) return '';
  const title = cfg.title || '多人验身 · 自动判光卡';
  const totalRounds = Number(cfg.totalRounds) || 5;
  const groupSize = Number(cfg.groupSize) || 3;
  return `<section class="md-run-stone" data-run-stone="${stepIndex}" aria-label="${escapeHtml(title)}">
    <header class="md-run-stone-head">
      <div>
        <h5>${escapeHtml(title)}</h5>
        <p>每轮 <strong>${groupSize}</strong> 人同按，共 <strong>${totalRounds}</strong> 轮（第 1 轮为票数最多 3 人，其余人各选 2 人）</p>
      </div>
      <span class="md-run-stone-progress" data-stone-progress>0 / ${totalRounds} 轮</span>
    </header>
    <div class="md-run-stone-rounds" role="tablist" aria-label="验身轮次" data-stone-rounds></div>
    <div class="md-run-stone-stage" data-stone-stage></div>
    <div class="md-run-stone-history" data-stone-history></div>
  </section>`;
}

function renderWorldBoard(board, stepIndex) {
  if (!board) return '';
  const title = board.title || '动态搜证与世界变动记录板';
  const maxPlaces = Number(board.maxPlaces) || 3;
  const maxActions = Number(board.maxActions) || 1;
  const players = Array.isArray(board.players) ? board.players : [];
  return `<section class="md-run-world" data-run-world="${stepIndex}" aria-label="${escapeHtml(title)}">
    <header class="md-run-world-head">
      <div>
        <h5>${escapeHtml(title)}</h5>
        <p>每人限搜 <strong>${maxPlaces}</strong> 地 · <strong>${maxActions}</strong> 行动点（变动会自动同步给后续搜查者）</p>
      </div>
      <span class="md-run-world-summary" data-world-summary>已变动 0 处</span>
    </header>
    ${players.length ? `<div class="md-run-world-players" role="tablist" aria-label="当前接待玩家" data-world-players></div>` : ''}
    <div class="md-run-world-banner" data-world-banner hidden></div>
    <div class="md-run-world-groups" data-world-groups></div>
    <article class="md-run-world-card" data-world-card></article>
    <details class="md-run-reference md-run-world-log" data-world-log>
      <summary>本场全部世界变动 <span data-world-log-count>(0)</span></summary>
      <div data-world-log-body></div>
    </details>
  </section>`;
}

function renderRunDecision(decision) {
  if (!decision) return '';
  const catalog = { ...runChoices, ...(decision.choices && typeof decision.choices === 'object' ? decision.choices : {}) };
  const controls = (decision.inputs || []).filter((key) => Object.hasOwn(catalog, key)).map((key) => {
    const [label, options] = catalog[key];
    return `<label>${escapeHtml(label)}<select data-run-choice="${escapeHtml(key)}"><option value="">请选择</option>${Object.entries(options)
      .map(([value, text]) => `<option value="${escapeHtml(value)}">${escapeHtml(text)}</option>`).join('')}</select></label>`;
  });
  const notes = (decision.notes || []).map(([keys, text]) => `<p data-run-branch="${escapeHtml(keys)}" hidden>${highlightRunbookText(text)}</p>`);
  return controls.length || notes.length ? `<aside class="md-run-decision" aria-label="本场判定">${controls.join('')}<div aria-live="polite">${notes.join('')}</div></aside>` : '';
}

export function renderRunbook(rows, { id = 'virtual-game', title = '虚拟游戏', videoUrl } = {}) {
  const steps = rows.map((row) => row.split('|'));
  if (!steps.length || steps.some((fields) => fields.length < 6 || fields.length > 11 || fields.slice(0, 6).some((value) => !value)
    || !/^\d{1,2}$/.test(fields[1]))) return '<p>现场流程暂时无法显示。</p>';
  const bgm = [...new Set(steps.flatMap((step) => (step[8] || '').split('；').filter(isBgm)))];
  const cheatSheet = findRunCheatSheet(steps);
  const truthTotal = cheatSheet ? cheatSheet.items.filter((item) => item.kind !== 'qa').length : 0;
  const heading = `《${escapeHtml(title)}》现场带本`;
  return `<div class="md-runbook-entry" data-run-case="${escapeHtml(id)}"><div class="md-runbook-entry-actions"><button type="button" data-run-open>打开现场带本 · ${steps.length} 步</button>${cheatSheet ? `<button type="button" class="md-run-open-cheat" data-run-open-cheat>打开开本小抄${truthTotal ? ` · ${truthTotal} 真相` : ''}</button>` : ''}</div>
    <dialog class="md-whiteboard-cards md-trace-workspace md-runbook" aria-label="${heading}">
      <header class="md-trace-heading md-run-header"><h3>${heading}</h3><div>${cheatSheet ? `<button type="button" class="md-run-cheat-btn" data-run-cheat-toggle aria-pressed="false">开本小抄${truthTotal ? ` · 0/${truthTotal}` : ''}</button>` : ''}<button type="button" data-run-new>新开一场</button><button type="button" data-run-close>返回档案</button></div></header>
      <div class="md-run-position">
        <select aria-label="跳到步骤" data-run-select>${steps.map(([title], index) => `<option value="${index}">${index + 1}. ${escapeHtml(title)}</option>`).join('')}</select>
        <progress aria-label="带本进度" value="1" max="${steps.length}"></progress>
      </div>
      ${bgm.length ? `<details class="md-run-bgm"><summary>背景音乐 · 独立播放</summary><div class="md-run-bgm-tracks">${bgm.map(renderAudioTrack).join('')}</div></details>` : ''}
      <div class="md-run-body">
        ${steps.map(([title, minutes, say, actions, supplies, check, scene, reference, audio, video, bridge], index) => `<section data-run-step data-minutes="${minutes}"${reference ? ` data-run-reference="${escapeHtml(reference)}"` : ''}${index ? ' hidden' : ''}>
          <h4>${escapeHtml(title)}</h4>
          ${Number(minutes) ? `<div class="md-run-timer"><output>${minutes}:00</output><span role="status"></span>
            <button type="button" data-run-clock="toggle">开始</button><button type="button" data-run-clock="add">＋5 分钟</button><button type="button" data-run-clock="reset">重置</button></div>` : ''}
          <dl><div class="md-run-say"><dt>对玩家说</dt><dd>${highlightRunbookText(say)}</dd></div></dl>
          ${bridge ? `<details class="md-run-reference md-run-bridge"><summary>🎙 承前启后 · 串场参考 <small>仅 DM 查看</small></summary><div>${bridge.split('↵').map((line) => `<p>${highlightRunbookText(line)}</p>`).join('')}</div></details>` : ''}
          ${renderRunDecision(runDecision(reference))}
          ${renderStepCheatLinks(runCheatIds(reference), index, cheatSheet)}
          ${renderClueBoard(runClueBoard(reference), index)}
          ${renderWorldBoard(runWorldBoard(reference), index)}
          ${renderStoneCheck(runStoneCheck(reference), index)}
          ${renderBattleBoard(runBattleBoard(reference), index)}
          ${scene ? renderScene(scene, runDecision(reference)?.scenes) : ''}
          <dl class="md-run-actions"><div><dt>DM 操作</dt><dd><ol>${actions.split('；').map((item) => `<li>${highlightRunbookText(item)}</li>`).join('')}</ol></dd></div></dl>
          <div class="md-run-resources">
            ${video ? `<div class="md-run-reference md-run-video"><div class="md-run-video-title">📺 现场视频 · 全屏放映</div>${video.split('；').map((track) => renderVideoTrack(track, videoUrl)).join('')}</div>` : ''}
            <details class="md-run-reference md-run-material"><summary>物料与判定 <small>仅 DM 查看</small></summary><ul>${supplies.split('↵').map((item) => `<li>${highlightRunbookText(item)}</li>`).join('')}</ul></details>
            ${audio && !audio.split('；').every(isBgm) ? `<details class="md-run-reference md-run-audio"><summary>现场音频</summary>${audio.split('；').filter((track) => !isBgm(track)).map(renderAudioTrack).join('')}</details>` : ''}
          </div>
          <dl class="md-run-check"><div><dt>进入下一步前</dt><dd>${highlightRunbookText(check)}</dd></div></dl>
        </section>`).join('')}
        ${renderCheatPanel(cheatSheet)}
      </div>
      <nav class="md-run-footer" aria-label="现场步骤">
        <button type="button" data-run-prev disabled>← 上一步</button>
        <span data-run-count aria-live="polite"></span>
        <button type="button" data-run-next>下一步 →</button>
        ${cheatSheet ? `<div class="md-run-cheat-footer" data-run-cheat-footer hidden><span data-cheat-return-label></span><button type="button" data-cheat-return>← 返回当前步骤</button></div>` : ''}
      </nav>
    </dialog></div>`;
}

function mountRunbookAudio(inputs, fetchAudio, audioUrl) {
  const players = new Map(inputs.map((input) => [input, input.closest('.md-run-audio-track').querySelector('audio')]));
  const database = new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open('atw-juben-runbook-audio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('tracks');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Audio storage is blocked'));
  });
  const read = async (name) => {
    const db = await database;
    return new Promise((resolve, reject) => {
      const request = db.transaction('tracks').objectStore('tracks').get(name);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };
  const save = async (name, file) => {
    const db = await database;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('tracks', 'readwrite');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      tx.objectStore('tracks').put(file, name);
    });
  };
  const urls = new Map();
  const observer = new MutationObserver(() => {
    if (inputs[0].isConnected) return;
    for (const player of players.values()) {
      player.pause();
      if (urls.has(player)) URL.revokeObjectURL(urls.get(player));
    }
    database.then((db) => db.close(), () => {});
    observer.disconnect();
  });
  observer.observe(inputs[0].ownerDocument.body, { childList: true, subtree: true });
  for (const [input, player] of players) {
    const name = input.dataset.runAudio;
    const track = input.closest('.md-run-audio-track');
    const status = track.querySelector('[role="status"]');
    const load = track.querySelector('[data-run-audio-load]');
    const loop = track.querySelector('[data-run-audio-loop]');
    loop?.addEventListener('click', () => {
      player.loop = !player.loop;
      loop.setAttribute('aria-pressed', String(player.loop));
      loop.textContent = `单曲循环 · ${player.loop ? '开' : '关'}`;
    });
    let version = 0;
    let useNativeStream = Boolean(audioUrl);
    async function play(current) {
      try {
        await player.play();
        if (current === version) status.textContent = '';
      } catch (error) {
        if (current !== version || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          status.textContent = '音频已就绪，请点播放器里的播放键。';
        } else if (useNativeStream) {
          useNativeStream = false;
          load.hidden = false;
          load.textContent = '重试播放';
          status.textContent = '播放未开始，请重试。';
        }
      }
    }
    function show(file, message = file.name) {
      if (!input.isConnected) return;
      player.pause();
      if (urls.has(player)) URL.revokeObjectURL(urls.get(player));
      const url = URL.createObjectURL(file);
      urls.set(player, url);
      player.src = url;
      player.hidden = false;
      if (load) load.hidden = true;
      status.textContent = message;
    }
    if (load && fetchAudio) load.addEventListener('click', async () => {
      const current = ++version;
      const key = load.dataset.runAudioLoad;
      if (useNativeStream) {
        player.src = audioUrl(key);
        player.hidden = false;
        load.hidden = true;
        status.textContent = '正在连接音源…';
        void play(current);
        return;
      }
      load.disabled = true;
      status.textContent = '正在加载音频…';
      try {
        const audio = await fetchAudio(key);
        if (current !== version) return;
        if (audio.type !== 'audio/mpeg' || !audio.size) throw new Error('Invalid audio');
        show(audio, '已加载');
        if (input.isConnected) void play(current);
      } catch {
        if (current === version) status.textContent = '音频加载失败，请重试或选择本机音源。';
      } finally {
        load.disabled = false;
      }
    });
    read(name).then((file) => { if (file && version === 0) show(file); }, () => {});
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      const current = ++version;
      show(file);
      try { await save(name, file); } catch {
        if (current === version) status.textContent = `${file.name}（本次可播，刷新后需重新选择）`;
      }
    });
    player.addEventListener('play', () => {
      status.textContent = '';
      for (const [otherInput, other] of players) {
        if (other !== player && isBgm(otherInput.dataset.runAudio) === isBgm(name)) other.pause();
      }
    });
    player.addEventListener('error', () => {
      if (load && player.currentSrc.startsWith('http')) {
        useNativeStream = false;
        load.hidden = false;
        load.textContent = '重试播放';
        status.textContent = '音源连接失败，请重试。';
      } else {
        status.textContent = '无法播放，请换用 MP3 或 M4A 文件。';
      }
    });
  }
}

function mountRunbookVideo(inputs) {
  const players = new Map(inputs.map((input) => [input, input.closest('.md-run-video-track').querySelector('video')]));
  const database = new Promise((resolve, reject) => {
    const request = globalThis.indexedDB.open('atw-juben-runbook-video', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('videos');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
    request.onblocked = () => reject(new Error('Video storage is blocked'));
  });
  const read = async (name) => {
    const db = await database;
    return new Promise((resolve, reject) => {
      const request = db.transaction('videos').objectStore('videos').get(name);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  };
  const save = async (name, file) => {
    const db = await database;
    return new Promise((resolve, reject) => {
      const tx = db.transaction('videos', 'readwrite');
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error);
      tx.objectStore('videos').put(file, name);
    });
  };
  const urls = new Map();
  const observer = new MutationObserver(() => {
    if (inputs[0].isConnected) return;
    for (const player of players.values()) {
      player.pause();
      if (urls.has(player)) URL.revokeObjectURL(urls.get(player));
    }
    database.then((db) => db.close(), () => {});
    observer.disconnect();
  });
  observer.observe(inputs[0].ownerDocument.body, { childList: true, subtree: true });
  for (const [input, player] of players) {
    const name = input.dataset.runVideo;
    const track = input.closest('.md-run-video-track');
    const status = track.querySelector('[role="status"]');
    const fullscreen = track.querySelector('[data-run-video-fullscreen]');
    function show(file, message) {
      if (!input.isConnected) return;
      player.pause();
      if (urls.has(player)) URL.revokeObjectURL(urls.get(player));
      const url = URL.createObjectURL(file);
      urls.set(player, url);
      player.src = url;
      player.hidden = false;
      status.textContent = message || `${file.name} · 已就绪，点「全屏放映」投屏`;
    }
    fullscreen.addEventListener('click', async () => {
      if (!player.src) {
        status.textContent = '请先选择本机视频文件，选好后再点「全屏放映」。';
        input.click();
        return;
      }
      for (const video of players.values()) if (video !== player) video.pause();
      status.textContent = '缓冲中，稍等…';
      const playback = player.play();
      const request = player.requestFullscreen || player.webkitRequestFullscreen;
      if (!request) {
        status.textContent = '浏览器不支持一键全屏，请点播放器右下角的全屏按钮。';
        await playback.catch(() => {});
        return;
      }
      try {
        await Promise.all([playback, request.call(player)]);
        status.textContent = '';
      } catch (error) {
        status.textContent = error.name === 'NotAllowedError'
          ? '全屏或播放被浏览器拦下，再点一次「全屏放映」。'
          : '全屏放映失败，请点播放器右下角的全屏按钮。';
      }
    });
    const remoteSrc = player.dataset.runVideoSrc;
    if (remoteSrc) {
      player.src = remoteSrc;
      player.hidden = false;
    }
    read(name).then((file) => {
      if (file && !player.src.startsWith('blob:')) show(file, '已载入本机缓存，点「全屏放映」直接投屏');
    }, () => {});
    input.addEventListener('change', async () => {
      const file = input.files[0];
      if (!file) return;
      show(file);
      try { await save(name, file); } catch {
        status.textContent = `${file.name}（本次可播，刷新后需重新选择）`;
      }
    });
    player.addEventListener('play', () => {
      status.textContent = '';
      for (const video of players.values()) if (video !== player) video.pause();
    });
    player.addEventListener('waiting', () => {
      if (player.src) status.textContent = '缓冲中，稍等…';
    });
    player.addEventListener('playing', () => { status.textContent = ''; });
    player.addEventListener('error', () => {
      status.textContent = '无法播放这个视频，请换用 MP4（H.264）文件。';
    });
  }
}

export function mountRunbook(host, autoOpen = false, fetchAudio, audioUrl) {
  const entry = host.querySelector('.md-runbook-entry');
  if (!entry) return;
  const dialog = entry.querySelector('dialog');
  const audioInputs = [...dialog.querySelectorAll('[data-run-audio]')];
  if (audioInputs.length) mountRunbookAudio(audioInputs, fetchAudio, audioUrl);
  const videoInputs = [...dialog.querySelectorAll('[data-run-video]')];
  if (videoInputs.length) mountRunbookVideo(videoInputs);
  const steps = [...dialog.querySelectorAll('[data-run-step]')];
  const select = dialog.querySelector('[data-run-select]');
  const progress = dialog.querySelector('progress');
  const count = dialog.querySelector('[data-run-count]');
  const prev = dialog.querySelector('[data-run-prev]');
  const next = dialog.querySelector('[data-run-next]');
  const opener = entry.querySelector('[data-run-open]');
  const cheatOpener = entry.querySelector('[data-run-open-cheat]');
  const cheatToggleBtn = dialog.querySelector('[data-run-cheat-toggle]');
  const cheatPanel = dialog.querySelector('[data-run-cheat]');
  const cheatFooter = dialog.querySelector('[data-run-cheat-footer]');
  const positionBar = dialog.querySelector('.md-run-position');
  const bodyEl = dialog.querySelector('.md-run-body');
  let cheatConfig = null;
  const stepCheatIds = steps.map((step) => {
    const ref = parseRunReference(step.dataset.runReference || '');
    if (!cheatConfig && ref?.cheatSheet && Array.isArray(ref.cheatSheet.items) && ref.cheatSheet.items.length) {
      cheatConfig = ref.cheatSheet;
    }
    return Array.isArray(ref?.cheatIds) ? ref.cheatIds.filter((id) => typeof id === 'string' && id) : [];
  });
  const createEmptyCheatState = () => ({
    group: '__all__',
    role: '',
    query: '',
    solved: {},
    revealed: {},
    answers: {},
    expanded: {},
  });
  let cheatState = createEmptyCheatState();
  let cheatOpen = false;
  let flowScrollTop = 0;
  const clocks = steps.map((step) => ({ left: Number(step.dataset.minutes) * 60_000, end: 0, announced: false }));
  const key = `atw-juben-${entry.dataset.runCase}-run-v1`;
  const choiceInputs = [...dialog.querySelectorAll('[data-run-choice]')];
  const choiceOptions = new Map();
  for (const input of choiceInputs) {
    const name = input.dataset.runChoice;
    if (!choiceOptions.has(name)) choiceOptions.set(name, new Set([...input.options].map((option) => option.value).filter(Boolean)));
  }
  const choices = Object.fromEntries([...Object.keys(runChoices), ...choiceOptions.keys()].map((name) => [name, '']));
  const branchNotes = [...dialog.querySelectorAll('[data-run-branch]')];
  const worldNodes = [...dialog.querySelectorAll('[data-run-world]')];
  const worldConfigs = new Map();
  const boards = {};
  const createEmptyBoardState = (cfg) => ({
    activePlayer: cfg.players?.[0] || '',
    selectedPlace: cfg.groups?.[0]?.places?.[0]?.id || '',
    visits: {},
    actionsUsed: {},
    exclusives: {},
    changes: {},
  });
  for (const node of worldNodes) {
    const stepIdx = Number(node.dataset.runWorld);
    const cfg = runWorldBoard(steps[stepIdx]?.dataset.runReference || '');
    if (!cfg) continue;
    worldConfigs.set(stepIdx, cfg);
    boards[stepIdx] = createEmptyBoardState(cfg);
  }
  const stoneNodes = [...dialog.querySelectorAll('[data-run-stone]')];
  const stoneConfigs = new Map();
  const stones = {};
  const createEmptyStoneState = (cfg) => {
    const total = Number(cfg.totalRounds) || 5;
    return {
      activeRound: 0,
      rounds: Array.from({ length: total }, () => ({ picker: '', members: [], locked: false })),
    };
  };
  for (const node of stoneNodes) {
    const stepIdx = Number(node.dataset.runStone);
    const cfg = runStoneCheck(steps[stepIdx]?.dataset.runReference || '');
    if (!cfg) continue;
    stoneConfigs.set(stepIdx, cfg);
    stones[stepIdx] = createEmptyStoneState(cfg);
  }
  const battleNodes = [...dialog.querySelectorAll('[data-run-battle]')];
  const battleConfigs = new Map();
  const battles = {};
  const createEmptyBattleState = (cfg) => ({
    tab: 'map',
    round: 1,
    activePlayer: cfg.players?.[0]?.name || '',
    dead: {},
    flags: {},
    searched: {},
    kills: {},
    resolved: {},
  });
  for (const node of battleNodes) {
    const stepIdx = Number(node.dataset.runBattle);
    const cfg = runBattleBoard(steps[stepIdx]?.dataset.runReference || '');
    if (!cfg) continue;
    battleConfigs.set(stepIdx, cfg);
    battles[stepIdx] = createEmptyBattleState(cfg);
  }
  const clueNodes = [...dialog.querySelectorAll('[data-run-clue]')];
  const clueConfigs = new Map();
  const clues = {};
  const createEmptyClueState = (cfg) => ({
    group: cfg.groups?.[0]?.id || '',
    onlyPending: false,
    query: '',
    items: {},
  });
  for (const node of clueNodes) {
    const stepIdx = Number(node.dataset.runClue);
    const cfg = runClueBoard(steps[stepIdx]?.dataset.runReference || '');
    if (!cfg) continue;
    clueConfigs.set(stepIdx, cfg);
    clues[stepIdx] = createEmptyClueState(cfg);
  }
  let index = 0;
  try {
    const saved = JSON.parse(localStorage.getItem(key));
    for (const name of Object.keys(choices)) {
      const value = saved?.choices?.[name];
      const valid = choiceOptions.has(name) ? choiceOptions.get(name).has(value) : Object.hasOwn(runChoices[name]?.[1] || {}, value);
      if (valid) choices[name] = value;
    }
    if (saved?.boards && typeof saved.boards === 'object') {
      for (const [stepIdx, cfg] of worldConfigs) {
        const stored = saved.boards[stepIdx];
        if (!stored || typeof stored !== 'object') continue;
        const base = createEmptyBoardState(cfg);
        if (typeof stored.activePlayer === 'string' && (!cfg.players?.length || cfg.players.includes(stored.activePlayer))) base.activePlayer = stored.activePlayer;
        if (typeof stored.selectedPlace === 'string') base.selectedPlace = stored.selectedPlace;
        if (stored.visits && typeof stored.visits === 'object') base.visits = stored.visits;
        if (stored.actionsUsed && typeof stored.actionsUsed === 'object') base.actionsUsed = stored.actionsUsed;
        if (stored.exclusives && typeof stored.exclusives === 'object') base.exclusives = stored.exclusives;
        if (stored.changes && typeof stored.changes === 'object') base.changes = stored.changes;
        boards[stepIdx] = base;
      }
    }
    if (saved?.stones && typeof saved.stones === 'object') {
      for (const [stepIdx, cfg] of stoneConfigs) {
        const stored = saved.stones[stepIdx];
        if (!stored || !Array.isArray(stored.rounds)) continue;
        const base = createEmptyStoneState(cfg);
        if (Number.isInteger(stored.activeRound) && stored.activeRound >= 0 && stored.activeRound < base.rounds.length) {
          base.activeRound = stored.activeRound;
        }
        base.rounds = base.rounds.map((empty, idx) => {
          const item = stored.rounds[idx];
          if (!item || typeof item !== 'object') return empty;
          return {
            picker: typeof item.picker === 'string' ? item.picker : '',
            members: Array.isArray(item.members) ? item.members.filter((m) => typeof m === 'string') : [],
            locked: Boolean(item.locked),
          };
        });
        stones[stepIdx] = base;
      }
    }
    if (saved?.battles && typeof saved.battles === 'object') {
      for (const [stepIdx, cfg] of battleConfigs) {
        const stored = saved.battles[stepIdx];
        if (!stored || typeof stored !== 'object') continue;
        const base = createEmptyBattleState(cfg);
        if (stored.tab === 'map' || stored.tab === 'combat') base.tab = stored.tab;
        if (Number.isInteger(stored.round) && stored.round >= 1) base.round = stored.round;
        if (typeof stored.activePlayer === 'string' && cfg.players.some((p) => p.name === stored.activePlayer)) base.activePlayer = stored.activePlayer;
        if (stored.dead && typeof stored.dead === 'object') base.dead = stored.dead;
        if (stored.flags && typeof stored.flags === 'object') base.flags = stored.flags;
        if (stored.searched && typeof stored.searched === 'object') base.searched = stored.searched;
        if (stored.kills && typeof stored.kills === 'object') base.kills = stored.kills;
        if (stored.resolved && typeof stored.resolved === 'object') base.resolved = stored.resolved;
        battles[stepIdx] = base;
      }
    }
    if (saved?.clues && typeof saved.clues === 'object') {
      for (const [stepIdx, cfg] of clueConfigs) {
        const stored = saved.clues[stepIdx];
        if (!stored || typeof stored !== 'object') continue;
        const base = createEmptyClueState(cfg);
        if (typeof stored.group === 'string' && cfg.groups.some((g) => g.id === stored.group)) base.group = stored.group;
        base.onlyPending = Boolean(stored.onlyPending);
        if (stored.items && typeof stored.items === 'object') {
          for (const [cid, status] of Object.entries(stored.items)) {
            if (status === 'sent' || status === 'buried' || status === 'missed') base.items[cid] = status;
          }
        }
        clues[stepIdx] = base;
      }
    }
    if (saved?.cheat && typeof saved.cheat === 'object' && cheatConfig) {
      const base = createEmptyCheatState();
      if (typeof saved.cheat.group === 'string') base.group = saved.cheat.group;
      if (typeof saved.cheat.role === 'string') base.role = saved.cheat.role;
      if (saved.cheat.solved && typeof saved.cheat.solved === 'object') base.solved = saved.cheat.solved;
      if (saved.cheat.revealed && typeof saved.cheat.revealed === 'object') base.revealed = saved.cheat.revealed;
      if (saved.cheat.answers && typeof saved.cheat.answers === 'object') base.answers = saved.cheat.answers;
      if (saved.cheat.expanded && typeof saved.cheat.expanded === 'object') base.expanded = saved.cheat.expanded;
      cheatState = base;
    }
    if (Array.isArray(saved?.clocks) && saved.clocks.length === clocks.length) {
      saved.clocks.forEach((clock, i) => {
        if (Number(steps[i].dataset.minutes) && Number.isFinite(clock?.left) && clock.left >= 0
          && Number.isFinite(clock.end) && clock.end >= 0) clocks[i] = clock;
      });
      if (Number.isInteger(saved.index) && saved.index >= 0 && saved.index < steps.length) index = saved.index;
    }
  } catch { /* 本机存储不可用时，仍可在本页计时。 */ }
  let interval = 0;
  const save = () => {
    const serializedClues = Object.fromEntries(
      Object.entries(clues).map(([stepIdx, st]) => [stepIdx, { group: st.group, onlyPending: st.onlyPending, items: st.items }]),
    );
    try { localStorage.setItem(key, JSON.stringify({ clocks, index, choices, boards, stones, battles, clues: serializedClues, cheat: cheatState })); } catch { /* 仅保存在当前页面。 */ }
  };
  function paintWorldBoard(stepIdx) {
    const node = worldNodes.find((el) => Number(el.dataset.runWorld) === stepIdx);
    const cfg = worldConfigs.get(stepIdx);
    const state = boards[stepIdx];
    if (!node || !cfg || !state) return;
    const maxPlaces = Number(cfg.maxPlaces) || 3;
    const maxActions = Number(cfg.maxActions) || 1;
    const allPlaces = cfg.groups.flatMap((g) => g.places || []);
    const placeMap = new Map(allPlaces.map((p) => [p.id, p]));
    if (!placeMap.has(state.selectedPlace) && allPlaces[0]) state.selectedPlace = allPlaces[0].id;
    const active = state.activePlayer || '';
    const activeVisits = Array.isArray(state.visits[active]) ? state.visits[active] : [];
    const activeActions = Number(state.actionsUsed[active]) || 0;

    const changedPlaces = allPlaces.filter((p) => Array.isArray(state.changes[p.id]) && state.changes[p.id].length > 0);
    const summaryEl = node.querySelector('[data-world-summary]');
    if (summaryEl) {
      summaryEl.textContent = changedPlaces.length ? `已变动 ${changedPlaces.length} 处` : '尚无世界变动';
      summaryEl.classList.toggle('is-dirty', changedPlaces.length > 0);
    }

    const playersHost = node.querySelector('[data-world-players]');
    if (playersHost && Array.isArray(cfg.players)) {
      playersHost.innerHTML = cfg.players.map((pName) => {
        const vCount = Array.isArray(state.visits[pName]) ? state.visits[pName].length : 0;
        const aCount = Number(state.actionsUsed[pName]) || 0;
        const done = vCount >= maxPlaces;
        const isCurrent = pName === active;
        return `<button type="button" role="tab" aria-selected="${isCurrent}" class="md-run-world-player${isCurrent ? ' is-active' : ''}${done ? ' is-done' : ''}" data-world-player="${escapeHtml(pName)}">
          <strong>${escapeHtml(pName)}</strong>
          <span>${vCount}/${maxPlaces}地 · ${aCount}/${maxActions}点</span>
        </button>`;
      }).join('');
    }

    const bannerEl = node.querySelector('[data-world-banner]');
    if (bannerEl) {
      const myExclusives = allPlaces.filter((p) => p.exclusive?.player === active);
      if (myExclusives.length) {
        bannerEl.hidden = false;
        bannerEl.innerHTML = myExclusives.map((p) => {
          const given = Boolean(state.exclusives[p.id]);
          return `<div class="md-run-world-exclusive-tip${given ? ' is-given' : ''}">
            <span>${given ? '✓ 已发' : '🔴 必给专属'}：<strong>${escapeHtml(p.exclusive.label)}</strong>（地点：${escapeHtml(p.name)}）— ${escapeHtml(p.exclusive.note || '')}</span>
            <button type="button" data-world-jump="${escapeHtml(p.id)}">查看地点</button>
          </div>`;
        }).join('');
      } else {
        bannerEl.hidden = true;
        bannerEl.innerHTML = '';
      }
    }

    const groupsHost = node.querySelector('[data-world-groups]');
    if (groupsHost) {
      groupsHost.innerHTML = cfg.groups.map((group) => `<div class="md-run-world-group">
        <h6>${escapeHtml(group.name)}${group.note ? ` <small>${escapeHtml(group.note)}</small>` : ''}</h6>
        <div class="md-run-world-grid">${(group.places || []).map((place) => {
          const visitedByActive = activeVisits.includes(place.id);
          const totalVisitors = Object.values(state.visits).filter((arr) => Array.isArray(arr) && arr.includes(place.id)).length;
          const changeCount = Array.isArray(state.changes[place.id]) ? state.changes[place.id].length : 0;
          const isSelected = place.id === state.selectedPlace;
          const isMyExclusive = place.exclusive?.player === active && !state.exclusives[place.id];
          const badges = [
            changeCount ? `<em class="is-changed">改${changeCount}</em>` : '',
            place.action ? '<em class="is-action" title="含耗行动点暗格">⚡</em>' : '',
            place.exclusive ? `<em class="is-exclusive${isMyExclusive ? ' is-pulse' : ''}" title="角色专属">★</em>` : '',
            totalVisitors ? `<em class="is-visited">${totalVisitors}</em>` : '',
          ].join('');
          return `<button type="button" class="md-run-world-place${isSelected ? ' is-selected' : ''}${visitedByActive ? ' is-mine' : ''}${changeCount ? ' has-change' : ''}" data-world-place="${escapeHtml(place.id)}">
            <span>${escapeHtml(place.name)}</span>${badges ? `<span class="md-run-world-badges">${badges}</span>` : ''}
          </button>`;
        }).join('')}</div>
      </div>`).join('');
    }

    const cardHost = node.querySelector('[data-world-card]');
    const currentPlace = placeMap.get(state.selectedPlace);
    if (cardHost && currentPlace) {
      const visitedByActive = activeVisits.includes(currentPlace.id);
      const visitors = Object.entries(state.visits).filter(([, arr]) => Array.isArray(arr) && arr.includes(currentPlace.id)).map(([name]) => name);
      const placeChanges = Array.isArray(state.changes[currentPlace.id]) ? state.changes[currentPlace.id] : [];
      const exclusive = currentPlace.exclusive;
      const exclusiveGiven = Boolean(state.exclusives[currentPlace.id]);
      const quickTags = Array.isArray(currentPlace.quick) ? currentPlace.quick : ['现场被清理/破坏', '伪造并放置了新物品'];
      cardHost.innerHTML = `<header class="md-run-world-card-head">
          <div>
            <h6>${escapeHtml(currentPlace.name)}</h6>
            <small>${visitors.length ? `已来过：${escapeHtml(visitors.join('、'))}` : '尚无玩家搜查过此地'}</small>
          </div>
          ${active ? `<button type="button" class="md-run-world-visit-btn${visitedByActive ? ' is-active' : ''}" data-world-toggle-visit="${escapeHtml(currentPlace.id)}">${visitedByActive ? `✓ ${escapeHtml(active)}已搜（点此撤回）` : `＋ 记${escapeHtml(active)}搜此地（${activeVisits.length}/${maxPlaces}）`}</button>` : ''}
        </header>
        <div class="md-run-world-tell">
          <strong>原状口述（照念给玩家）</strong>
          <p>${highlightRunbookText(currentPlace.text || '')}</p>
        </div>
        ${currentPlace.action ? `<div class="md-run-world-secret">
          <div class="md-run-world-secret-head">
            <strong>⚡ 暗格 / 深入调查（需消耗 1 行动点）</strong>
            ${active ? `<button type="button" data-world-use-action="${escapeHtml(currentPlace.id)}">${activeActions >= maxActions ? `${escapeHtml(active)}行动点已用（${activeActions}/${maxActions}）` : `记${escapeHtml(active)}耗 1 点开暗格`}</button>` : ''}
          </div>
          <p>${highlightRunbookText(currentPlace.action)}</p>
        </div>` : ''}
        ${exclusive ? `<div class="md-run-world-exclusive${exclusive.player === active ? ' is-match' : ''}">
          <div>
            <strong>★ 专属线索（仅 ${escapeHtml(exclusive.player)} 可拿 · 不耗行动点）</strong>
            <p>【${escapeHtml(exclusive.label)}】${escapeHtml(exclusive.note || '')}</p>
          </div>
          <button type="button" data-world-toggle-exclusive="${escapeHtml(currentPlace.id)}">${exclusiveGiven ? '✓ 已发放（点此撤回）' : `标记已发给${escapeHtml(exclusive.player)}`}</button>
        </div>` : ''}
        <div class="md-run-world-changes">
          <strong>🔴 本场世界变动（后来者必读）</strong>
          ${placeChanges.length ? `<ol>${placeChanges.map((item, idx) => `<li>
            <span><strong>${escapeHtml(item.by || '玩家')}</strong>${item.cost ? '（耗点）' : ''}：${escapeHtml(item.note)}</span>
            <button type="button" aria-label="删除此条变动" data-world-del-change="${escapeHtml(currentPlace.id)}:${idx}">删</button>
          </li>`).join('')}</ol>` : '<p class="md-run-world-empty">目前保持原状，尚无玩家改动此地。</p>'}
          <div class="md-run-world-quick">${quickTags.map((tag) => `<button type="button" data-world-quick="${escapeHtml(tag)}">＋ ${escapeHtml(tag)}</button>`).join('')}</div>
          <div class="md-run-world-form">
            <input type="text" data-world-input placeholder="输入${escapeHtml(active || '玩家')}对此地的更改/毁坏/移尸/伪造内容…" />
            <div class="md-run-world-form-actions">
              <label><input type="checkbox" data-world-cost ${activeActions < maxActions ? 'checked' : ''} /> 记消耗 1 行动点</label>
              <button type="button" data-world-add-change="${escapeHtml(currentPlace.id)}">记录变动</button>
            </div>
          </div>
        </div>`;
    }

    const logCount = node.querySelector('[data-world-log-count]');
    const logBody = node.querySelector('[data-world-log-body]');
    if (logCount && logBody) {
      const totalChanges = changedPlaces.reduce((acc, p) => acc + state.changes[p.id].length, 0);
      logCount.textContent = `(${totalChanges})`;
      if (!totalChanges) {
        logBody.innerHTML = '<p class="md-run-world-empty">全城尚无玩家制造世界变动。</p>';
      } else {
        logBody.innerHTML = `<ul class="md-run-world-log-list">${changedPlaces.flatMap((p) => state.changes[p.id].map((item) => `<li>
          <button type="button" data-world-jump="${escapeHtml(p.id)}">${escapeHtml(p.name)}</button>
          <span><strong>${escapeHtml(item.by || '玩家')}</strong>：${escapeHtml(item.note)}</span>
        </li>`)).join('')}</ul>`;
      }
    }
  }
  function paintAllWorldBoards() {
    for (const stepIdx of worldConfigs.keys()) paintWorldBoard(stepIdx);
  }
  function evaluateStoneRound(cfg, members) {
    const map = new Map(cfg.players.map((p) => [p.name, p]));
    const detail = members.map((name) => map.get(name)).filter(Boolean);
    const goodCount = detail.filter((p) => p.role === 'good').length;
    const badCount = detail.length - goodCount;
    const isGood = goodCount > badCount;
    const res = isGood
      ? (cfg.goodResult || { color: 'green', title: '🟢 青绿光', desc: '好人多于凶手' })
      : (cfg.badResult || { color: 'red', title: '🔴 血红光', desc: '凶手多于好人' });
    return { detail, goodCount, badCount, isGood, res };
  }
  function paintStoneCheck(stepIdx) {
    const node = stoneNodes.find((el) => Number(el.dataset.runStone) === stepIdx);
    const cfg = stoneConfigs.get(stepIdx);
    const state = stones[stepIdx];
    if (!node || !cfg || !state) return;
    const groupSize = Number(cfg.groupSize) || 3;
    const total = state.rounds.length;
    const lockedCount = state.rounds.filter((r) => r.locked).length;
    const progEl = node.querySelector('[data-stone-progress]');
    if (progEl) progEl.textContent = `${lockedCount} / ${total} 轮已完成`;

    const round1Members = state.rounds[0]?.members || [];
    const eligiblePickers = round1Members.length === groupSize
      ? cfg.players.map((p) => p.name).filter((name) => !round1Members.includes(name))
      : [];
    const usedPickers = new Set(state.rounds.slice(1).map((r) => r.picker).filter(Boolean));

    const roundsHost = node.querySelector('[data-stone-rounds]');
    if (roundsHost) {
      roundsHost.innerHTML = state.rounds.map((r, i) => {
        const isCurrent = i === state.activeRound;
        let badge = '待选';
        let colorCls = '';
        if (r.members.length === groupSize) {
          const ev = evaluateStoneRound(cfg, r.members);
          badge = r.locked ? (ev.isGood ? '🟢绿' : '🔴红') : (ev.isGood ? '绿?' : '红?');
          colorCls = ev.isGood ? ' is-green' : ' is-red';
        }
        const sub = i === 0 ? '统票3人' : (r.picker ? `${r.picker}选` : '待定发起');
        return `<button type="button" role="tab" aria-selected="${isCurrent}" class="md-run-stone-tab${isCurrent ? ' is-active' : ''}${r.locked ? ' is-locked' : ''}${colorCls}" data-stone-round="${i}">
          <strong>第${i + 1}轮</strong>
          <span>${escapeHtml(sub)} · ${badge}</span>
        </button>`;
      }).join('');
    }

    const rIdx = state.activeRound;
    const cur = state.rounds[rIdx];
    const stageHost = node.querySelector('[data-stone-stage]');
    if (stageHost && cur) {
      const needPicker = rIdx > 0;
      const ev = cur.members.length === groupSize ? evaluateStoneRound(cfg, cur.members) : null;
      const pickerHtml = needPicker ? `<div class="md-run-stone-pickers">
        <strong>① 本轮发起人（从非首轮的 4 人中选 1 人，自动入组）</strong>
        ${eligiblePickers.length ? `<div class="md-run-stone-chips">${eligiblePickers.map((name) => {
          const isPicker = cur.picker === name;
          const usedElsewhere = !isPicker && usedPickers.has(name);
          return `<button type="button" class="md-run-stone-chip${isPicker ? ' is-selected' : ''}${usedElsewhere ? ' is-used' : ''}" data-stone-picker="${escapeHtml(name)}">${escapeHtml(name)}${usedElsewhere ? '（已选过）' : ''}</button>`;
        }).join('')}</div>` : '<p class="md-run-stone-hint">请先在第 1 轮选出统票最多的 3 人，系统会自动列出剩余 4 位可选人者。</p>'}
      </div>` : '';

      const memberTitle = rIdx === 0
        ? `点选投凶票数最多的 ${groupSize} 人（已选 ${cur.members.length}/${groupSize}）`
        : (cur.picker ? `② ${cur.picker} 挑选 2 名同伴同摸（已选 ${cur.members.length}/${groupSize}）` : `② 点选本轮参与摸石的 ${groupSize} 人（已选 ${cur.members.length}/${groupSize}）`);

      const resultHtml = ev ? `<div class="md-run-stone-result is-${escapeHtml(ev.res.color)}">
        <div class="md-run-stone-signal">
          <strong>${escapeHtml(ev.res.title)}</strong>
          <span>${escapeHtml(ev.res.desc)}（好人 ${ev.goodCount} · 凶手 ${ev.badCount}）</span>
        </div>
        <ul class="md-run-stone-breakdown">${ev.detail.map((p) => `<li class="is-${escapeHtml(p.role)}"><strong>${escapeHtml(p.name)}</strong><span>${escapeHtml(p.tag || (p.role === 'good' ? '好人' : '凶手'))}</span></li>`).join('')}</ul>
        <div class="md-run-stone-actions">
          <button type="button" class="md-run-stone-lock" data-stone-lock>${cur.locked ? '✓ 本轮已锁定（点此解锁重选）' : `锁定第 ${rIdx + 1} 轮${rIdx + 1 < total ? '并进入下一轮 →' : '（完成全部验身）'}`}</button>
          <button type="button" data-stone-clear>清空本轮</button>
        </div>
      </div>` : `<div class="md-run-stone-result is-pending">
        <span>还差 <strong>${Math.max(0, groupSize - cur.members.length)}</strong> 人即可自动判定光色（严禁让玩家看到手机屏幕）</span>
        ${cur.members.length ? '<button type="button" data-stone-clear>清空本轮</button>' : ''}
      </div>`;

      stageHost.innerHTML = `${pickerHtml}
        <div class="md-run-stone-members">
          <strong>${escapeHtml(memberTitle)}</strong>
          <div class="md-run-stone-grid">${cfg.players.map((p) => {
            const selected = cur.members.includes(p.name);
            const isPicker = needPicker && cur.picker === p.name;
            const disabled = !selected && cur.members.length >= groupSize;
            return `<button type="button" class="md-run-stone-person is-${escapeHtml(p.role)}${selected ? ' is-selected' : ''}" data-stone-member="${escapeHtml(p.name)}"${disabled ? ' disabled' : ''}>
              <strong>${escapeHtml(p.name)}${isPicker ? ' · 发起' : ''}</strong>
              <span>${escapeHtml(p.tag || (p.role === 'good' ? '好人' : '凶手'))}</span>
            </button>`;
          }).join('')}</div>
        </div>
        ${resultHtml}`;
    }

    const historyHost = node.querySelector('[data-stone-history]');
    if (historyHost) {
      const doneList = state.rounds.map((r, i) => ({ r, i })).filter(({ r }) => r.members.length === groupSize);
      if (!doneList.length) {
        historyHost.innerHTML = '';
      } else {
        historyHost.innerHTML = `<div class="md-run-stone-log">
          <strong>五轮验身记录</strong>
          <ol>${doneList.map(({ r, i }) => {
            const ev = evaluateStoneRound(cfg, r.members);
            const who = i === 0 ? '统票3人' : (r.picker ? `${r.picker}发起` : `第${i + 1}轮`);
            return `<li class="is-${escapeHtml(ev.res.color)}">
              <button type="button" data-stone-round="${i}">第${i + 1}轮</button>
              <span>${escapeHtml(who)}：${escapeHtml(r.members.join('、'))}</span>
              <strong>${ev.isGood ? '🟢 青绿' : '🔴 血红'}（${ev.goodCount}好${ev.badCount}凶）</strong>
            </li>`;
          }).join('')}</ol>
        </div>`;
      }
    }
  }
  function paintAllStoneChecks() {
    for (const stepIdx of stoneConfigs.keys()) paintStoneCheck(stepIdx);
  }
  function paintBattleBoard(stepIdx) {
    const node = battleNodes.find((el) => Number(el.dataset.runBattle) === stepIdx);
    const cfg = battleConfigs.get(stepIdx);
    const state = battles[stepIdx];
    if (!node || !cfg || !state) return;

    const alivePlayers = cfg.players.filter((p) => !state.dead[p.name]);
    const activeObj = cfg.players.find((p) => p.name === state.activePlayer) || cfg.players[0];
    const isHalfPrice = Boolean(activeObj?.halfPrice);

    const allSlots = cfg.cells.flatMap((c) => [
      { key: `${c.id}:top`, loc: c.name, layer: '上层', ...c.top },
      { key: `${c.id}:bot`, loc: c.name, layer: '下层', ...c.bot },
    ]);
    const itemSlots = allSlots.filter((s) => s.kind === 'item');
    const itemsLeft = itemSlots.filter((s) => !state.searched[s.key]).length;
    const totalSearched = allSlots.filter((s) => state.searched[s.key]).length;

    const subEl = node.querySelector('[data-battle-sub]');
    if (subEl) {
      subEl.textContent = alivePlayers.length <= 2
        ? `⚠️ 存活仅剩 ${alivePlayers.length} 人，已达终局条件，可结束本轮进入灵石结局！`
        : itemsLeft === 0
          ? '⚠️ 宝箱物品已全部搜空！即日起停止搜宝，仅进行报杀结算。'
          : `固定顺序不可倒序 · 当前第 ${state.round} 时辰`;
    }
    const pillsEl = node.querySelector('[data-battle-pills]');
    if (pillsEl) {
      pillsEl.innerHTML = `<span class="md-run-battle-pill${alivePlayers.length <= 2 ? ' is-warn' : ''}">存活 ${alivePlayers.length}/${cfg.players.length}</span>
        <span class="md-run-battle-pill${itemsLeft === 0 ? ' is-warn' : ''}">剩宝 ${itemsLeft}/${itemSlots.length}</span>
        <span class="md-run-battle-pill">已搜 ${totalSearched}/${allSlots.length}</span>`;
    }

    const flagsHost = node.querySelector('[data-battle-flags]');
    if (flagsHost) {
      const flags = Array.isArray(cfg.flags) ? cfg.flags : [];
      flagsHost.innerHTML = flags.map((f) => {
        const done = Boolean(state.flags[f.id]);
        return `<button type="button" class="md-run-battle-flag${done ? ' is-done' : ''}" data-battle-flag="${escapeHtml(f.id)}">${done ? '✓ ' : '☐ '}${escapeHtml(f.label)}</button>`;
      }).join('');
    }

    const rosterHost = node.querySelector('[data-battle-roster]');
    if (rosterHost) {
      rosterHost.innerHTML = cfg.players.map((p, idx) => {
        const isDead = Boolean(state.dead[p.name]);
        const isActive = p.name === state.activePlayer;
        return `<div class="md-run-battle-player${isActive ? ' is-active' : ''}${isDead ? ' is-dead' : ''}">
          <button type="button" class="md-run-battle-pselect" data-battle-player="${escapeHtml(p.name)}">
            <strong>${idx + 1}. ${escapeHtml(p.name)}${isDead ? ' ☠' : ''}</strong>
            <span>${escapeHtml(p.skill || '无技能')}</span>
          </button>
          <button type="button" class="md-run-battle-pdead" data-battle-dead="${escapeHtml(p.name)}" title="切换存活/阵亡">${isDead ? '复活' : '阵亡'}</button>
        </div>`;
      }).join('');
    }

    for (const tabBtn of node.querySelectorAll('[data-battle-tab]')) {
      const active = tabBtn.dataset.battleTab === state.tab;
      tabBtn.setAttribute('aria-selected', String(active));
      tabBtn.classList.toggle('is-active', active);
    }

    const panel = node.querySelector('[data-battle-panel]');
    if (panel) {
      if (state.tab === 'map') {
        const renderSlot = (locId, layerKey, layerLabel, slot) => {
          const key = `${locId}:${layerKey}`;
          const takenBy = state.searched[key];
          const price = Number(slot.price) || 0;
          const displayPrice = price ? (isHalfPrice ? `${Math.round(price / 2)}两(半价)` : `${price}两`) : '';
          return `<button type="button" class="md-run-battle-slot is-${escapeHtml(slot.kind || 'coin')}${takenBy ? ' is-taken' : ''}" data-battle-slot="${escapeHtml(key)}">
            <span class="md-run-battle-slot-top"><em>${layerLabel}</em><strong>${escapeHtml(slot.name)}</strong></span>
            <span class="md-run-battle-slot-sub">${takenBy ? `✓ ${escapeHtml(takenBy)}已搜` : (displayPrice || '直接领银')}</span>
          </button>`;
        };
        panel.innerHTML = `<div class="md-run-battle-map-bar">
            <span>当前接待：<strong>${escapeHtml(activeObj?.name || '')}</strong>${isHalfPrice ? ' <mark class="md-run-highlight is-gate">开箱半价已自动折算</mark>' : ''}${activeObj?.searches === 2 ? ' <mark class="md-run-highlight is-number">每轮可搜 2 地</mark>' : ''}</span>
          </div>
          <div class="md-run-battle-grid">${cfg.cells.map((c) => `<div class="md-run-battle-cell">
            <h6>${escapeHtml(c.name)}</h6>
            <div class="md-run-battle-layers">
              ${renderSlot(c.id, 'top', '上', c.top)}
              ${renderSlot(c.id, 'bot', '下', c.bot)}
            </div>
          </div>`).join('')}</div>`;
      } else {
        const rKey = String(state.round);
        const list = Array.isArray(state.kills[rKey]) ? state.kills[rKey] : [];
        const weapons = Array.isArray(cfg.weapons) ? cfg.weapons : [];
        const weaponMap = new Map(weapons.map((w) => [w.name, w]));

        // 检测异常：同轮武器传用 / 超限报杀 / 同轮重复击杀同一目标
        const warnings = [];
        const weaponOwners = new Map();
        const killerCounts = new Map();
        const killerTargets = new Map();
        for (const k of list) {
          if (weaponOwners.has(k.weapon) && weaponOwners.get(k.weapon) !== k.killer) {
            warnings.push(`⚠️ 【${k.weapon}】在本时辰被 ${weaponOwners.get(k.weapon)} 与 ${k.killer} 重复使用（严禁同轮传用）！`);
          } else {
            weaponOwners.set(k.weapon, k.killer);
          }
          killerCounts.set(k.killer, (killerCounts.get(k.killer) || 0) + 1);
          const tKey = `${k.killer}->${k.target}`;
          killerTargets.set(tKey, (killerTargets.get(tKey) || 0) + 1);
        }
        for (const [killer, cnt] of killerCounts) {
          const pObj = cfg.players.find((p) => p.name === killer);
          const limit = Number(pObj?.maxKills) || 1;
          if (cnt > limit) warnings.push(`⚠️ ${killer} 本时辰已报杀 ${cnt} 次（上限 ${limit} 次）！`);
        }
        for (const [tKey, cnt] of killerTargets) {
          if (cnt > 1) {
            const [killer, target] = tKey.split('->');
            warnings.push(`⚠️ ${killer} 同轮重复击杀 ${target}（不可同杀 1 人）！`);
          }
        }

        // 生成脱敏宣读稿（绝不报武器名）
        const byTarget = new Map();
        for (const k of list) {
          const w = weaponMap.get(k.weapon);
          const sev = w?.severity || '致伤';
          if (!byTarget.has(k.target)) byTarget.set(k.target, []);
          byTarget.get(k.target).push(sev);
        }

        const announceHtml = byTarget.size
          ? `<ul class="md-run-battle-announce-list">${[...byTarget.entries()].map(([target, sevs]) => {
              const resKey = `${rKey}:${target}`;
              const status = state.resolved[resKey] || '';
              const needText = sevs.map((s) => (s === '致命' ? '【致命】需免死防具' : '【致伤】需防伤防具')).join(' ＋ ');
              return `<li class="${status ? `is-${status}` : ''}">
                <div>
                  <strong>${escapeHtml(target)}</strong> 受到 <em>${escapeHtml(needText)}</em>
                  ${status === 'blocked' ? ' <small>（已验防具并收回）</small>' : status === 'killed' ? ' <small>（无防具已阵亡 · 收全卡）</small>' : ''}
                </div>
                <div class="md-run-battle-resolve-btns">
                  <button type="button" data-battle-resolve="${escapeHtml(target)}:blocked">✓ 防具抵挡</button>
                  <button type="button" data-battle-resolve="${escapeHtml(target)}:killed">☠ 标记阵亡</button>
                </div>
              </li>`;
            }).join('')}</ul>`
          : '<p class="md-run-world-empty">本时辰暂无报杀记录。</p>';

        panel.innerHTML = `<div class="md-run-battle-round-bar">
            <strong>第 ${state.round} 时辰 · 杀人报备（仅 DM 可见）</strong>
            <div>
              ${state.round > 1 ? '<button type="button" data-battle-round-step="-1">← 上一时辰</button>' : ''}
              <button type="button" data-battle-round-step="1">进入第 ${state.round + 1} 时辰 →</button>
            </div>
          </div>
          <div class="md-run-battle-form">
            <label>报杀人<select data-battle-killer>${cfg.players.map((p) => `<option value="${escapeHtml(p.name)}"${p.name === state.activePlayer ? ' selected' : ''}>${escapeHtml(p.name)}${state.dead[p.name] ? '（已亡）' : ''}</option>`).join('')}</select></label>
            <label>使用武器<select data-battle-weapon>${weapons.map((w) => `<option value="${escapeHtml(w.name)}">${escapeHtml(w.name)}（${escapeHtml(w.severity)}）</option>`).join('')}</select></label>
            <label>被杀目标<select data-battle-target>${cfg.players.map((p) => `<option value="${escapeHtml(p.name)}"${p.name !== state.activePlayer && !state.dead[p.name] ? '' : ''}>${escapeHtml(p.name)}${state.dead[p.name] ? '（已亡）' : ''}</option>`).join('')}</select></label>
            <button type="button" class="md-run-battle-add-kill" data-battle-add-kill>＋ 记录报杀</button>
          </div>
          ${warnings.length ? `<div class="md-run-battle-warnings">${warnings.map((w) => `<p>${escapeHtml(w)}</p>`).join('')}</div>` : ''}
          <div class="md-run-battle-kill-list">
            <strong>秘密报备明细（含武器名 · 严禁朗读武器名）</strong>
            ${list.length ? `<ol>${list.map((k, idx) => {
              const sev = weaponMap.get(k.weapon)?.severity || '';
              return `<li><span><strong>${escapeHtml(k.killer)}</strong> 用 <em>${escapeHtml(k.weapon)}</em>（${escapeHtml(sev)}）杀 <strong>${escapeHtml(k.target)}</strong></span><button type="button" data-battle-del-kill="${idx}">删</button></li>`;
            }).join('')}</ol>` : '<p class="md-run-world-empty">尚未录入本时辰报杀。</p>'}
          </div>
          <div class="md-run-battle-announce">
            <strong>📢 公开宣读稿（已隐藏武器名 · 宣读前禁临时交易）</strong>
            ${announceHtml}
          </div>`;
      }
    }

    const histCount = node.querySelector('[data-battle-history-count]');
    const histBody = node.querySelector('[data-battle-history-body]');
    if (histCount && histBody) {
      const roundsWithKills = Object.entries(state.kills)
        .filter(([, arr]) => Array.isArray(arr) && arr.length > 0)
        .sort((a, b) => Number(a[0]) - Number(b[0]));
      const totalKills = roundsWithKills.reduce((sum, [, arr]) => sum + arr.length, 0);
      histCount.textContent = `(${totalKills})`;
      histBody.innerHTML = roundsWithKills.length
        ? `<ul class="md-run-world-log-list">${roundsWithKills.map(([rNum, arr]) => `<li>
            <strong>第${escapeHtml(rNum)}时辰</strong>
            <span>${escapeHtml(arr.map((k) => `${k.killer}→${k.target}(${k.weapon})`).join('；'))}</span>
          </li>`).join('')}</ul>`
        : '<p class="md-run-world-empty">尚无报杀记录。</p>';
    }
  }
  function paintAllBattleBoards() {
    for (const stepIdx of battleConfigs.keys()) paintBattleBoard(stepIdx);
  }
  function matchesBranch(expr) {
    return String(expr || '').split(' ').filter(Boolean).every((condition) => {
      const [name, value] = condition.split('=');
      return choices[name] === value;
    });
  }
  function paintCheatLinks() {
    if (!cheatConfig) return;
    const itemMap = new Map(cheatConfig.items.map((item) => [item.id, item]));
    for (const hostNode of dialog.querySelectorAll('[data-run-cheat-links]')) {
      const stepIdx = Number(hostNode.dataset.runCheatLinks);
      const chipsHost = hostNode.querySelector('[data-cheat-step-chips]');
      if (!chipsHost) continue;
      const ids = stepCheatIds[stepIdx] || [];
      chipsHost.innerHTML = ids.map((id) => {
        const item = itemMap.get(id);
        if (!item) return '';
        const isQa = item.kind === 'qa';
        const isSolved = !isQa && Boolean(cheatState.solved[id]);
        const prefix = isQa ? '🛡' : (isSolved ? '✓' : '○');
        return `<button type="button" class="md-run-cheat-chip${isQa ? ' is-qa' : ''}${isSolved ? ' is-solved' : ''}" data-cheat-jump="${escapeHtml(id)}"><span>${prefix}</span>${escapeHtml(item.title)}</button>`;
      }).join('');
    }
  }
  function paintCheatSheet(focusItemId = '') {
    if (!cheatConfig || !cheatPanel) return;
    const items = cheatConfig.items;
    const truthItems = items.filter((item) => item.kind !== 'qa');
    const solvedCount = truthItems.filter((item) => Boolean(cheatState.solved[item.id])).length;
    const currentStepIds = stepCheatIds[index] || [];
    const currentStepSet = new Set(currentStepIds);
    if (cheatState.group === '__step__' && !currentStepIds.length) cheatState.group = '__all__';

    if (cheatToggleBtn) {
      cheatToggleBtn.setAttribute('aria-pressed', String(cheatOpen));
      cheatToggleBtn.classList.toggle('is-active', cheatOpen);
      cheatToggleBtn.textContent = cheatOpen
        ? '← 返回流程'
        : `开本小抄${truthItems.length ? ` · ${solvedCount}/${truthItems.length}` : ''}`;
    }
    const progressEl = cheatPanel.querySelector('[data-cheat-progress]');
    if (progressEl) {
      progressEl.textContent = truthItems.length ? `真相已破 ${solvedCount} / ${truthItems.length}` : `共 ${items.length} 条`;
      progressEl.classList.toggle('is-complete', truthItems.length > 0 && solvedCount === truthItems.length);
    }

    const searchInput = cheatPanel.querySelector('[data-cheat-search]');
    const clearSearchBtn = cheatPanel.querySelector('[data-cheat-clear-search]');
    if (searchInput && searchInput.value !== cheatState.query) searchInput.value = cheatState.query;
    if (clearSearchBtn) clearSearchBtn.hidden = !cheatState.query;

    const groups = Array.isArray(cheatConfig.groups) ? cheatConfig.groups : [];
    const tabDefs = [
      ...(currentStepIds.length ? [{ id: '__step__', label: `本步相关`, count: currentStepIds.filter((id) => items.some((it) => it.id === id)).length }] : []),
      { id: '__all__', label: '全部', count: items.length },
      ...groups.map((g) => ({ id: g.id, label: g.label, count: items.filter((it) => it.group === g.id).length })),
    ];
    const tabsHost = cheatPanel.querySelector('[data-cheat-tabs]');
    if (tabsHost) {
      tabsHost.innerHTML = tabDefs.map((tab) => {
        const active = cheatState.group === tab.id;
        return `<button type="button" role="tab" aria-selected="${active}" class="md-run-cheat-tab${active ? ' is-active' : ''}${tab.id === '__step__' ? ' is-step' : ''}" data-cheat-group="${escapeHtml(tab.id)}">${escapeHtml(tab.label)} <small>${tab.count}</small></button>`;
      }).join('');
    }

    const roles = Array.isArray(cheatConfig.roles) ? cheatConfig.roles : [];
    const rolesHost = cheatPanel.querySelector('[data-cheat-roles]');
    if (rolesHost) {
      if (roles.length) {
        rolesHost.hidden = false;
        rolesHost.innerHTML = `<span class="md-run-cheat-roles-label">${escapeHtml(cheatConfig.rolesLabel || '按持卡角色：')}</span>
          <button type="button" class="md-run-cheat-role${!cheatState.role ? ' is-active' : ''}" data-cheat-role="">全部</button>
          ${roles.map((r) => `<button type="button" class="md-run-cheat-role${cheatState.role === r ? ' is-active' : ''}" data-cheat-role="${escapeHtml(r)}">${escapeHtml(r)}</button>`).join('')}`;
      } else {
        rolesHost.hidden = true;
      }
    }

    const q = cheatState.query.trim().toLowerCase();
    const filtered = items.filter((item) => {
      if (cheatState.group === '__step__' && !currentStepSet.has(item.id)) return false;
      if (cheatState.group !== '__all__' && cheatState.group !== '__step__' && item.group !== cheatState.group) return false;
      if (cheatState.role && !(Array.isArray(item.roles) && item.roles.includes(cheatState.role))) return false;
      if (q) {
        const hay = [
          item.title,
          item.tag,
          ...(item.roles || []),
          ...(item.holders || []),
          ...(item.steps || []),
          ...(item.traps || []),
          item.answer,
          ...(item.branchNotes || []).map(([, text]) => text),
        ].filter(Boolean).join(' ').toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const listHost = cheatPanel.querySelector('[data-cheat-list]');
    if (listHost) {
      if (!filtered.length) {
        listHost.innerHTML = '<p class="md-run-cheat-empty">没有匹配的小抄条目，换个关键词或点「全部」查看。</p>';
      } else {
        listHost.innerHTML = filtered.map((item) => {
          const isQa = item.kind === 'qa';
          const isSolved = !isQa && Boolean(cheatState.solved[item.id]);
          const isStepRel = currentStepSet.has(item.id);
          const isExpanded = Boolean(cheatState.expanded[item.id]) || Boolean(q);
          const stepList = Array.isArray(item.steps) ? item.steps : [];
          const revealed = isQa ? stepList.length : Math.min(stepList.length, Math.max(1, Number(cheatState.revealed[item.id]) || 1));
          const showAnswer = Boolean(cheatState.answers[item.id]);
          const activeBranchNotes = (Array.isArray(item.branchNotes) ? item.branchNotes : []).filter(([cond]) => matchesBranch(cond));
          const holders = Array.isArray(item.holders) ? item.holders : [];
          const traps = Array.isArray(item.traps) ? item.traps : [];
          const itemRoles = Array.isArray(item.roles) ? item.roles : [];

          const bodyHtml = isExpanded ? `<div class="md-run-cheat-card-body">
            ${activeBranchNotes.length ? `<div class="md-run-cheat-branches">${activeBranchNotes.map(([, text]) => `<p>⚡ <strong>本场分支口径：</strong>${highlightRunbookText(text)}</p>`).join('')}</div>` : ''}
            ${holders.length ? `<div class="md-run-cheat-holders">
              <strong>📌 持卡点名</strong>
              <ul>${holders.map((h) => `<li>${highlightRunbookText(h)}</li>`).join('')}</ul>
            </div>` : ''}
            ${stepList.length ? `<div class="md-run-cheat-steps">
              <div class="md-run-cheat-steps-head">
                <strong>${isQa ? escapeHtml(cheatConfig.qaHeadLabel || '🛡 推土机防杠 / 标准口径') : `🪜 递进引导（当前第 ${revealed} / ${stepList.length} 级 · 防剧透）`}</strong>
                ${!isQa && revealed > 1 ? `<button type="button" data-cheat-reset-hint="${escapeHtml(item.id)}">收回到第 1 级</button>` : ''}
              </div>
              <ol>${stepList.slice(0, revealed).map((text, idx) => `<li class="is-level-${Math.min(4, idx + 1)}"><em>${isQa ? `要点 ${idx + 1}` : `第 ${idx + 1} 级`}</em><div>${highlightRunbookText(text)}</div></li>`).join('')}</ol>
              ${!isQa ? `<div class="md-run-cheat-step-actions">
                ${revealed < stepList.length ? `<button type="button" class="md-run-cheat-more" data-cheat-more="${escapeHtml(item.id)}">＋ 推进一步提示 (${revealed}/${stepList.length})</button>` : '<span class="md-run-cheat-maxed">已展开全部阶梯提示</span>'}
                ${item.answer ? `<button type="button" class="md-run-cheat-ans-btn${showAnswer ? ' is-open' : ''}" data-cheat-answer="${escapeHtml(item.id)}">${showAnswer ? '🙈 隐藏底牌' : '👁 查看完整底牌'}</button>` : ''}
              </div>` : ''}
            </div>` : ''}
            ${item.answer && (showAnswer || isQa) ? `<div class="md-run-cheat-answer"><strong>🎯 ${isQa ? escapeHtml(cheatConfig.qaAnswerLabel || '一句话收口') : '真相底牌（仅 DM 核对）'}</strong><p>${highlightRunbookText(item.answer)}</p></div>` : ''}
            ${traps.length ? `<div class="md-run-cheat-traps">
              <strong>⚠️ ${escapeHtml(cheatConfig.trapsLabel || '红鲱鱼 / 误区防堵')}</strong>
              <ul>${traps.map((t) => `<li>${highlightRunbookText(t)}</li>`).join('')}</ul>
            </div>` : ''}
          </div>` : '';

          return `<article class="md-run-cheat-card${isQa ? ' is-qa' : ''}${isSolved ? ' is-solved' : ''}${isExpanded ? ' is-expanded' : ''}" data-cheat-card="${escapeHtml(item.id)}">
            <header class="md-run-cheat-card-head">
              <button type="button" class="md-run-cheat-card-toggle" data-cheat-expand="${escapeHtml(item.id)}" aria-expanded="${isExpanded}">
                <span class="md-run-cheat-caret">${isExpanded ? '▾' : '▸'}</span>
                <span class="md-run-cheat-title-wrap">
                  <strong>${escapeHtml(item.title)}</strong>
                  <span class="md-run-cheat-meta">
                    ${isStepRel ? '<em class="is-step">本步</em>' : ''}
                    ${item.tag ? `<em>${escapeHtml(item.tag)}</em>` : ''}
                    ${itemRoles.map((r) => `<em class="is-role">${escapeHtml(r)}</em>`).join('')}
                  </span>
                </span>
              </button>
              ${isQa
                ? '<span class="md-run-cheat-qa-pill">防杠</span>'
                : `<button type="button" class="md-run-cheat-solve${isSolved ? ' is-solved' : ''}" data-cheat-solve="${escapeHtml(item.id)}">${isSolved ? '✓ 已破' : '☐ 未破'}</button>`}
            </header>
            ${bodyHtml}
          </article>`;
        }).join('');
      }
    }

    const returnLabel = cheatFooter?.querySelector('[data-cheat-return-label]');
    if (returnLabel) {
      const stepTitle = steps[index]?.querySelector('h4')?.textContent || `第 ${index + 1} 步`;
      returnLabel.textContent = `停在 ${index + 1}/${steps.length} · ${stepTitle}`;
    }
    paintCheatLinks();
    if (focusItemId) {
      const safeId = globalThis.CSS?.escape ? CSS.escape(focusItemId) : String(focusItemId).replace(/["\\]/g, '\\$&');
      cheatPanel.querySelector(`[data-cheat-card="${safeId}"]`)?.scrollIntoView({ block: 'nearest' });
    }
  }
  function setCheatOpen(nextOpen, { focusId = '', group = '' } = {}) {
    if (!cheatConfig || !cheatPanel) return;
    if (nextOpen && !cheatOpen && bodyEl) flowScrollTop = bodyEl.scrollTop;
    cheatOpen = Boolean(nextOpen);
    if (group) {
      cheatState.group = group;
      if (group === '__step__' && !focusId) {
        for (const id of stepCheatIds[index] || []) {
          if (cheatState.expanded[id] === undefined) cheatState.expanded[id] = true;
        }
      }
    }
    if (focusId) {
      cheatState.expanded = { ...cheatState.expanded };
      for (const id of stepCheatIds[index] || []) cheatState.expanded[id] = id === focusId;
      cheatState.expanded[focusId] = true;
      cheatState.role = '';
      cheatState.query = '';
    }
    dialog.classList.toggle('is-cheat-open', cheatOpen);
    if (positionBar) positionBar.hidden = cheatOpen;
    cheatPanel.hidden = !cheatOpen;
    steps.forEach((step, i) => { step.hidden = cheatOpen || i !== index; });
    for (const video of dialog.querySelectorAll('video')) if (video.closest('[data-run-step]')?.hidden) video.pause();
    prev.hidden = cheatOpen;
    next.hidden = cheatOpen;
    count.hidden = cheatOpen;
    if (cheatFooter) cheatFooter.hidden = !cheatOpen;
    paintCheatSheet(focusId);
    if (bodyEl) {
      if (cheatOpen && !focusId) bodyEl.scrollTop = 0;
      else if (!cheatOpen) bodyEl.scrollTop = flowScrollTop;
    }
    save();
  }
  function clueModeKind(mode) {
    if (!mode) return 'neutral';
    if (mode === '直发' || mode === '附发' || mode === '联动' || mode === '联动直发' || mode === '私发') return 'direct';
    if (mode === '报点' || mode === '索要') return 'ask';
    if (mode === '可埋' || mode === '搜到才给') return 'special';
    if (mode === '卷宗' || mode === '列表' || mode === '道具') return 'public';
    return 'neutral';
  }
  function paintClueBoard(stepIdx) {
    const node = clueNodes.find((el) => Number(el.dataset.runClue) === stepIdx);
    const cfg = clueConfigs.get(stepIdx);
    const state = clues[stepIdx];
    if (!node || !cfg || !state) return;
    const unit = cfg.unit || '张';
    const groups = Array.isArray(cfg.groups) ? cfg.groups : [];
    if (!groups.some((g) => g.id === state.group) && groups[0]) state.group = groups[0].id;
    const sheetCount = (card) => Math.max(1, Number(card?.count) || 1);

    let totalSheets = 0;
    let sentSheets = 0;
    let excSheets = 0;
    let pendingCardsCount = 0;
    const pendingByGroup = [];

    for (const g of groups) {
      const cards = Array.isArray(g.cards) ? g.cards : [];
      const groupPending = [];
      for (const c of cards) {
        const cnt = sheetCount(c);
        totalSheets += cnt;
        const st = state.items[c.id] || '';
        if (st === 'sent') sentSheets += cnt;
        else if (st === 'buried' || st === 'missed') excSheets += cnt;
        else {
          pendingCardsCount += 1;
          groupPending.push(c);
        }
      }
      if (groupPending.length) pendingByGroup.push({ group: g, cards: groupPending });
    }
    const handledSheets = sentSheets + excSheets;
    const pendingSheets = Math.max(0, totalSheets - handledSheets);

    const progressEl = node.querySelector('[data-clue-progress]');
    if (progressEl) {
      if (pendingSheets === 0) {
        progressEl.textContent = excSheets
          ? `✓ 本轮已齐 · 已发 ${sentSheets}/${totalSheets}${unit}（${excSheets}${unit} 埋/未搜）`
          : `✓ 本轮已齐 · ${sentSheets}/${totalSheets}${unit}`;
      } else {
        progressEl.textContent = excSheets
          ? `已发 ${sentSheets}/${totalSheets}${unit} · 埋/未搜 ${excSheets} · 待发 ${pendingSheets}${unit}`
          : `已发 ${sentSheets}/${totalSheets}${unit} · 待发 ${pendingSheets}${unit}`;
      }
      progressEl.classList.toggle('is-complete', pendingSheets === 0);
    }

    const filterBtn = node.querySelector('[data-clue-pending-toggle]');
    if (filterBtn) {
      filterBtn.setAttribute('aria-pressed', String(state.onlyPending));
      filterBtn.classList.toggle('is-active', state.onlyPending);
      filterBtn.textContent = state.onlyPending ? `显示全部 (待发 ${pendingCardsCount})` : `只看未发 (${pendingCardsCount})`;
    }

    const searchInput = node.querySelector('[data-clue-search]');
    const clearSearchBtn = node.querySelector('[data-clue-clear-search]');
    if (searchInput && searchInput.value !== state.query) searchInput.value = state.query;
    if (clearSearchBtn) clearSearchBtn.hidden = !state.query;

    const tabsHost = node.querySelector('[data-clue-tabs]');
    if (tabsHost) {
      tabsHost.innerHTML = groups.map((g) => {
        const cards = Array.isArray(g.cards) ? g.cards : [];
        let gTotal = 0;
        let gHandled = 0;
        for (const c of cards) {
          const cnt = sheetCount(c);
          gTotal += cnt;
          if (state.items[c.id]) gHandled += cnt;
        }
        const done = gTotal > 0 && gHandled === gTotal;
        const active = !state.query.trim() && g.id === state.group;
        return `<button type="button" role="tab" aria-selected="${active}" class="md-run-clue-tab${active ? ' is-active' : ''}${done ? ' is-done' : ''}" data-clue-group="${escapeHtml(g.id)}">
          <strong>${escapeHtml(g.label)}</strong>
          <span>${done ? `✓ ${gHandled}/${gTotal}${escapeHtml(unit)}` : `${gHandled}/${gTotal}${escapeHtml(unit)}`}</span>
        </button>`;
      }).join('');
    }

    const q = state.query.trim().toLowerCase();
    const curGroup = groups.find((g) => g.id === state.group) || groups[0];
    let rows = [];
    if (q) {
      for (const g of groups) {
        for (const c of Array.isArray(g.cards) ? g.cards : []) {
          const hay = [
            g.label,
            c.code,
            c.name,
            c.mode,
            c.trigger,
            c.next,
            ...(Array.isArray(c.branchHints) ? c.branchHints.map(([, text]) => text) : []),
          ].filter(Boolean).join(' ').toLowerCase();
          if (hay.includes(q)) rows.push({ group: g, card: c });
        }
      }
    } else if (curGroup) {
      rows = (Array.isArray(curGroup.cards) ? curGroup.cards : []).map((c) => ({ group: curGroup, card: c }));
    }
    if (state.onlyPending) {
      rows = rows.filter(({ card }) => !state.items[card.id]);
    }

    const barEl = node.querySelector('[data-clue-bar]');
    if (barEl) {
      if (q) {
        barEl.hidden = false;
        barEl.innerHTML = `<span class="md-run-clue-note">跨角色搜索命中 <strong>${rows.length}</strong> 条线索卡${state.onlyPending ? '（仅未发）' : ''}</span>`;
      } else if (curGroup) {
        const curCards = Array.isArray(curGroup.cards) ? curGroup.cards : [];
        const starters = curCards.filter((c) => c.starter);
        const pendingStarters = starters.filter((c) => !state.items[c.id]);
        if (curGroup.note || starters.length) {
          barEl.hidden = false;
          barEl.innerHTML = `${curGroup.note ? `<span class="md-run-clue-note">${highlightRunbookText(curGroup.note)}</span>` : '<span></span>'}
            ${pendingStarters.length
              ? `<button type="button" class="md-run-clue-batch" data-clue-batch-starter="${escapeHtml(curGroup.id)}">⚡ 一键发齐本角色起手卡 (${pendingStarters.length})</button>`
              : (starters.length ? '<span class="md-run-clue-batch-done">✓ 起手卡已发齐</span>' : '')}`;
        } else {
          barEl.hidden = true;
          barEl.innerHTML = '';
        }
      }
    }

    const listHost = node.querySelector('[data-clue-list]');
    if (listHost) {
      if (!rows.length) {
        listHost.innerHTML = `<p class="md-run-clue-empty">${q ? '没有匹配的线索卡，换个关键词或点「清空」查看。' : '当前视图下没有待发线索卡 ✓'}</p>`;
      } else {
        const showGroupBadge = Boolean(q);
        listHost.innerHTML = rows.map(({ group, card }) => {
          const st = state.items[card.id] || '';
          const cnt = sheetCount(card);
          const excKind = card.exception === 'buried' || card.exception === 'missed' ? card.exception : '';
          const excActive = Boolean(excKind && st === excKind);
          const excLabel = excKind === 'buried'
            ? (excActive ? '✓ 已埋掉' : '标记埋掉')
            : (excActive ? '✓ 没搜到' : '标记没搜到');
          const activeHints = (Array.isArray(card.branchHints) ? card.branchHints : []).filter(([cond]) => matchesBranch(cond));
          const mark = st === 'sent' ? '✓' : st === 'buried' ? '埋' : st === 'missed' ? '×' : '';
          return `<article class="md-run-clue-item${st ? ` is-${st}` : ''}${card.alert ? ' is-alert' : ''}${card.court ? ' is-court' : ''}" data-clue-item="${escapeHtml(card.id)}">
            <button type="button" class="md-run-clue-main" data-clue-toggle="${escapeHtml(card.id)}" aria-pressed="${st === 'sent'}">
              <span class="md-run-clue-box" aria-hidden="true">${mark}</span>
              <span class="md-run-clue-info">
                <span class="md-run-clue-title-row">
                  ${showGroupBadge ? `<em class="md-run-clue-role">${escapeHtml(group.label)}</em>` : ''}
                  ${card.code ? `<code class="md-run-clue-code">${escapeHtml(card.code)}</code>` : ''}
                  <strong>${escapeHtml(card.name)}</strong>
                  ${cnt > 1 ? `<em class="md-run-clue-count">×${cnt}${escapeHtml(unit)}</em>` : ''}
                  ${card.mode ? `<em class="md-run-clue-mode is-${clueModeKind(card.mode)}">${escapeHtml(card.mode)}</em>` : ''}
                  ${card.court ? '<em class="md-run-clue-court">可呈堂</em>' : ''}
                </span>
                ${card.trigger ? `<span class="md-run-clue-meta"><b>怎么发：</b>${highlightRunbookText(card.trigger)}</span>` : ''}
                ${card.next ? `<span class="md-run-clue-next"><b>发完做：</b>${highlightRunbookText(card.next)}</span>` : ''}
                ${activeHints.length ? activeHints.map(([, text]) => `<span class="md-run-clue-branch">⚡ ${highlightRunbookText(text)}</span>`).join('') : ''}
              </span>
            </button>
            ${excKind ? `<button type="button" class="md-run-clue-exc${excActive ? ' is-active' : ''}" data-clue-exc="${escapeHtml(card.id)}:${excKind}" aria-pressed="${excActive}">${excLabel}</button>` : ''}
          </article>`;
        }).join('');
      }
    }

    const auditCount = node.querySelector('[data-clue-audit-count]');
    const auditBody = node.querySelector('[data-clue-audit-body]');
    if (auditCount && auditBody) {
      auditCount.textContent = pendingCardsCount
        ? `(还差 ${pendingSheets}${unit} · ${pendingCardsCount} 项)`
        : '(✓ 全部已处理)';
      if (!pendingByGroup.length) {
        auditBody.innerHTML = '<p class="md-run-clue-empty">本轮所有线索卡均已发放或记录完结，可以推进下一步。</p>';
      } else {
        auditBody.innerHTML = `<div class="md-run-clue-audit-groups">${pendingByGroup.map(({ group, cards }) => `<div class="md-run-clue-audit-group">
          <div class="md-run-clue-audit-head">
            <strong>${escapeHtml(group.label)}（待发 ${cards.reduce((sum, c) => sum + sheetCount(c), 0)}${escapeHtml(unit)}）</strong>
            <button type="button" data-clue-jump="${escapeHtml(group.id)}">切到此人</button>
          </div>
          <ul>${cards.map((c) => `<li>
            <span class="md-run-clue-audit-text">${c.code ? `<code>${escapeHtml(c.code)}</code> ` : ''}<strong>${escapeHtml(c.name)}</strong>${c.mode ? `<em>${escapeHtml(c.mode)}</em>` : ''}${c.trigger ? `<small> — ${escapeHtml(c.trigger)}</small>` : ''}</span>
            <button type="button" data-clue-toggle="${escapeHtml(c.id)}">标记已发</button>
          </li>`).join('')}</ul>
        </div>`).join('')}</div>`;
      }
    }
  }
  function paintAllClueBoards() {
    for (const stepIdx of clueConfigs.keys()) paintClueBoard(stepIdx);
  }
  function paintChoices() {
    for (const input of choiceInputs) input.value = choices[input.dataset.runChoice];
    for (const note of branchNotes) {
      note.hidden = !matchesBranch(note.dataset.runBranch);
    }
    paintAllClueBoards();
    paintCheatSheet();
  }
  function paint() {
    for (const [i, clock] of clocks.entries()) {
      const timer = steps[i].querySelector('.md-run-timer');
      if (!timer) continue;
      if (clock.end) {
        clock.left = Math.max(0, clock.end - Date.now());
        if (!clock.left) { clock.end = 0; clock.announced = true; save(); }
      }
      const seconds = Math.ceil(clock.left / 1000);
      timer.querySelector('output').textContent = `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;
      const status = timer.querySelector('[role="status"]');
      const message = clock.announced ? '时间到，可结束公聊或加时。' : '';
      if (status.textContent !== message) status.textContent = message;
      const toggle = timer.querySelector('[data-run-clock="toggle"]');
      toggle.textContent = clock.end ? '暂停' : '开始';
      toggle.disabled = !clock.left && !clock.end;
    }
  }
  function goTo(target) {
    if (!Number.isInteger(target) || target < 0 || target >= steps.length) return;
    const previous = clocks[index];
    if (target !== index && previous.end) {
      previous.left = Math.max(0, previous.end - Date.now());
      previous.end = 0;
      previous.announced = previous.left === 0;
    }
    steps.forEach((step, i) => { step.hidden = cheatOpen || i !== target; });
    for (const video of dialog.querySelectorAll('video')) if (video.closest('[data-run-step]')?.hidden) video.pause();
    index = target;
    select.value = String(index);
    progress.value = index + 1;
    count.textContent = `${index + 1} / ${steps.length}`;
    prev.disabled = index === 0;
    next.disabled = index === steps.length - 1;
    if (!cheatOpen && bodyEl) bodyEl.scrollTop = 0;
    paintCheatSheet();
    save();
    paint();
  }
  const open = (openCheat = false) => {
    if (!dialog.open) {
      dialog.showModal();
      entry.dataset.runOpened = '';
      paint();
      interval = setInterval(() => {
        if (!dialog.isConnected) { clearInterval(interval); return; }
        paint();
      }, 250);
    } else {
      // 弹窗已开时入口按钮会被模态框挡住；万一仍收到点击，给个可见反馈而不是静默无反应
      if (bodyEl) bodyEl.scrollTop = 0;
      dialog.focus?.();
    }
    if (openCheat && cheatConfig) setCheatOpen(true);
  };
  opener.addEventListener('click', () => open(false));
  cheatOpener?.addEventListener('click', () => open(true));
  cheatToggleBtn?.addEventListener('click', () => {
    if (!cheatOpen && (stepCheatIds[index] || []).length && cheatState.group === '__all__') {
      setCheatOpen(true, { group: '__step__' });
    } else {
      setCheatOpen(!cheatOpen);
    }
  });
  dialog.addEventListener('cancel', (event) => {
    if (cheatOpen) {
      event.preventDefault();
      setCheatOpen(false);
    }
  });
  dialog.querySelector('[data-run-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-run-new]').addEventListener('click', () => {
    if (!window.confirm('新开一场会重置本场步骤、计时、发卡记录、小抄进度和已选选项。继续吗？')) return;
    for (const name of Object.keys(choices)) choices[name] = '';
    for (const player of dialog.querySelectorAll('audio, video')) {
      player.pause();
      if (player.readyState) player.currentTime = 0;
    }
    steps.forEach((step, i) => {
      clocks[i] = { left: Number(step.dataset.minutes) * 60_000, end: 0, announced: false };
    });
    for (const [stepIdx, cfg] of worldConfigs) boards[stepIdx] = createEmptyBoardState(cfg);
    for (const [stepIdx, cfg] of stoneConfigs) stones[stepIdx] = createEmptyStoneState(cfg);
    for (const [stepIdx, cfg] of battleConfigs) battles[stepIdx] = createEmptyBattleState(cfg);
    for (const [stepIdx, cfg] of clueConfigs) clues[stepIdx] = createEmptyClueState(cfg);
    cheatState = createEmptyCheatState();
    if (cheatOpen) setCheatOpen(false);
    paintChoices();
    paintAllWorldBoards();
    paintAllStoneChecks();
    paintAllBattleBoards();
    paintAllClueBoards();
    goTo(0);
  });
  dialog.addEventListener('close', () => {
    delete entry.dataset.runOpened;
    clearInterval(interval);
    opener.focus({ preventScroll: true });
  });
  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  select.addEventListener('change', () => goTo(Number(select.value)));
  for (const input of choiceInputs) input.addEventListener('change', () => {
    choices[input.dataset.runChoice] = input.value;
    paintChoices();
    save();
  });
  dialog.addEventListener('click', (event) => {
    if (cheatConfig) {
      if (event.target.closest('[data-cheat-return]')) {
        setCheatOpen(false);
        return;
      }
      const openStepBtn = event.target.closest('[data-cheat-open-step]');
      if (openStepBtn) {
        for (const id of stepCheatIds[index] || []) cheatState.expanded[id] = true;
        setCheatOpen(true, { group: '__step__' });
        return;
      }
      const jumpBtn = event.target.closest('[data-cheat-jump]');
      if (jumpBtn) {
        const targetId = jumpBtn.dataset.cheatJump;
        setCheatOpen(true, { focusId: targetId, group: '__step__' });
        return;
      }
      if (event.target.closest('[data-cheat-clear-search]')) {
        cheatState.query = '';
        paintCheatSheet();
        cheatPanel?.querySelector('[data-cheat-search]')?.focus();
        return;
      }
      if (event.target.closest('[data-cheat-collapse-all]')) {
        cheatState.expanded = {};
        cheatState.query = '';
        save();
        paintCheatSheet();
        return;
      }
      const groupBtn = event.target.closest('[data-cheat-group]');
      if (groupBtn) {
        cheatState.group = groupBtn.dataset.cheatGroup;
        if (cheatState.group === '__step__') {
          const ids = stepCheatIds[index] || [];
          if (ids.every((id) => !cheatState.expanded[id])) {
            for (const id of ids) cheatState.expanded[id] = true;
          }
        }
        save();
        paintCheatSheet();
        return;
      }
      const roleBtn = event.target.closest('[data-cheat-role]');
      if (roleBtn) {
        const nextRole = roleBtn.dataset.cheatRole;
        cheatState.role = cheatState.role === nextRole ? '' : nextRole;
        save();
        paintCheatSheet();
        return;
      }
      const expandBtn = event.target.closest('[data-cheat-expand]');
      if (expandBtn) {
        const id = expandBtn.dataset.cheatExpand;
        cheatState.expanded[id] = !cheatState.expanded[id];
        save();
        paintCheatSheet();
        return;
      }
      const solveBtn = event.target.closest('[data-cheat-solve]');
      if (solveBtn) {
        const id = solveBtn.dataset.cheatSolve;
        cheatState.solved[id] = !cheatState.solved[id];
        save();
        paintCheatSheet();
        return;
      }
      const moreBtn = event.target.closest('[data-cheat-more]');
      if (moreBtn) {
        const id = moreBtn.dataset.cheatMore;
        const item = cheatConfig.items.find((it) => it.id === id);
        const total = Array.isArray(item?.steps) ? item.steps.length : 1;
        const cur = Math.max(1, Number(cheatState.revealed[id]) || 1);
        cheatState.revealed[id] = Math.min(total, cur + 1);
        cheatState.expanded[id] = true;
        save();
        paintCheatSheet();
        return;
      }
      const resetHintBtn = event.target.closest('[data-cheat-reset-hint]');
      if (resetHintBtn) {
        const id = resetHintBtn.dataset.cheatResetHint;
        cheatState.revealed[id] = 1;
        save();
        paintCheatSheet();
        return;
      }
      const ansBtn = event.target.closest('[data-cheat-answer]');
      if (ansBtn) {
        const id = ansBtn.dataset.cheatAnswer;
        cheatState.answers[id] = !cheatState.answers[id];
        cheatState.expanded[id] = true;
        save();
        paintCheatSheet();
        return;
      }
    }
    const clueNode = event.target.closest('[data-run-clue]');
    if (clueNode) {
      const stepIdx = Number(clueNode.dataset.runClue);
      const cfg = clueConfigs.get(stepIdx);
      const state = clues[stepIdx];
      if (cfg && state) {
        const groupBtn = event.target.closest('[data-clue-group]');
        if (groupBtn) {
          state.group = groupBtn.dataset.clueGroup;
          state.query = '';
          save();
          paintClueBoard(stepIdx);
          return;
        }
        const jumpBtn = event.target.closest('[data-clue-jump]');
        if (jumpBtn) {
          state.group = jumpBtn.dataset.clueJump;
          state.query = '';
          save();
          paintClueBoard(stepIdx);
          clueNode.querySelector('[data-clue-tabs]')?.scrollIntoView({ block: 'nearest' });
          return;
        }
        if (event.target.closest('[data-clue-pending-toggle]')) {
          state.onlyPending = !state.onlyPending;
          save();
          paintClueBoard(stepIdx);
          return;
        }
        if (event.target.closest('[data-clue-clear-search]')) {
          state.query = '';
          paintClueBoard(stepIdx);
          clueNode.querySelector('[data-clue-search]')?.focus();
          return;
        }
        const batchBtn = event.target.closest('[data-clue-batch-starter]');
        if (batchBtn) {
          const gid = batchBtn.dataset.clueBatchStarter;
          const group = (cfg.groups || []).find((g) => g.id === gid);
          if (group && Array.isArray(group.cards)) {
            for (const c of group.cards) {
              if (c.starter && !state.items[c.id]) state.items[c.id] = 'sent';
            }
            save();
            paintClueBoard(stepIdx);
          }
          return;
        }
        const toggleBtn = event.target.closest('[data-clue-toggle]');
        if (toggleBtn) {
          const cid = toggleBtn.dataset.clueToggle;
          if (state.items[cid] === 'sent') delete state.items[cid];
          else state.items[cid] = 'sent';
          save();
          paintClueBoard(stepIdx);
          return;
        }
        const excBtn = event.target.closest('[data-clue-exc]');
        if (excBtn) {
          const [cid, kind] = excBtn.dataset.clueExc.split(':');
          if (cid && (kind === 'buried' || kind === 'missed')) {
            if (state.items[cid] === kind) delete state.items[cid];
            else state.items[cid] = kind;
            save();
            paintClueBoard(stepIdx);
          }
          return;
        }
      }
    }
    const battleNode = event.target.closest('[data-run-battle]');
    if (battleNode) {
      const stepIdx = Number(battleNode.dataset.runBattle);
      const state = battles[stepIdx];
      if (state) {
        const flagBtn = event.target.closest('[data-battle-flag]');
        if (flagBtn) {
          const fid = flagBtn.dataset.battleFlag;
          state.flags[fid] = !state.flags[fid];
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        const playerBtn = event.target.closest('[data-battle-player]');
        if (playerBtn) {
          state.activePlayer = playerBtn.dataset.battlePlayer;
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        const deadBtn = event.target.closest('[data-battle-dead]');
        if (deadBtn) {
          const name = deadBtn.dataset.battleDead;
          state.dead[name] = !state.dead[name];
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        const tabBtn = event.target.closest('[data-battle-tab]');
        if (tabBtn) {
          state.tab = tabBtn.dataset.battleTab;
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        const slotBtn = event.target.closest('[data-battle-slot]');
        if (slotBtn) {
          const key = slotBtn.dataset.battleSlot;
          if (state.searched[key]) delete state.searched[key];
          else state.searched[key] = state.activePlayer || '已搜';
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        const roundStepBtn = event.target.closest('[data-battle-round-step]');
        if (roundStepBtn) {
          const delta = Number(roundStepBtn.dataset.battleRoundStep);
          state.round = Math.max(1, state.round + delta);
          save();
          paintBattleBoard(stepIdx);
          return;
        }
        if (event.target.closest('[data-battle-add-kill]')) {
          const killer = battleNode.querySelector('[data-battle-killer]')?.value;
          const weapon = battleNode.querySelector('[data-battle-weapon]')?.value;
          const target = battleNode.querySelector('[data-battle-target]')?.value;
          if (killer && weapon && target) {
            const rKey = String(state.round);
            const list = Array.isArray(state.kills[rKey]) ? [...state.kills[rKey]] : [];
            list.push({ killer, weapon, target });
            state.kills[rKey] = list;
            save();
            paintBattleBoard(stepIdx);
          }
          return;
        }
        const delKillBtn = event.target.closest('[data-battle-del-kill]');
        if (delKillBtn) {
          const idx = Number(delKillBtn.dataset.battleDelKill);
          const rKey = String(state.round);
          const list = Array.isArray(state.kills[rKey]) ? [...state.kills[rKey]] : [];
          if (Number.isInteger(idx) && idx >= 0 && idx < list.length) {
            list.splice(idx, 1);
            state.kills[rKey] = list;
            save();
            paintBattleBoard(stepIdx);
          }
          return;
        }
        const resolveBtn = event.target.closest('[data-battle-resolve]');
        if (resolveBtn) {
          const [target, mode] = resolveBtn.dataset.battleResolve.split(':');
          const resKey = `${state.round}:${target}`;
          if (state.resolved[resKey] === mode) {
            delete state.resolved[resKey];
            if (mode === 'killed') state.dead[target] = false;
          } else {
            state.resolved[resKey] = mode;
            if (mode === 'killed') state.dead[target] = true;
          }
          save();
          paintBattleBoard(stepIdx);
          return;
        }
      }
    }
    const stoneNode = event.target.closest('[data-run-stone]');
    if (stoneNode) {
      const stepIdx = Number(stoneNode.dataset.runStone);
      const cfg = stoneConfigs.get(stepIdx);
      const state = stones[stepIdx];
      if (cfg && state) {
        const groupSize = Number(cfg.groupSize) || 3;
        const roundBtn = event.target.closest('[data-stone-round]');
        if (roundBtn) {
          const nextRound = Number(roundBtn.dataset.stoneRound);
          if (Number.isInteger(nextRound) && nextRound >= 0 && nextRound < state.rounds.length) {
            state.activeRound = nextRound;
            save();
            paintStoneCheck(stepIdx);
          }
          return;
        }
        const cur = state.rounds[state.activeRound];
        const pickerBtn = event.target.closest('[data-stone-picker]');
        if (pickerBtn && cur && state.activeRound > 0) {
          const name = pickerBtn.dataset.stonePicker;
          if (cur.picker !== name) {
            const oldPicker = cur.picker;
            cur.picker = name;
            const others = cur.members.filter((m) => m !== oldPicker && m !== name);
            cur.members = [name, ...others].slice(0, groupSize);
            cur.locked = false;
            save();
            paintStoneCheck(stepIdx);
          }
          return;
        }
        const memberBtn = event.target.closest('[data-stone-member]');
        if (memberBtn && cur) {
          const name = memberBtn.dataset.stoneMember;
          const pos = cur.members.indexOf(name);
          if (pos >= 0) {
            if (state.activeRound > 0 && cur.picker === name) return;
            cur.members.splice(pos, 1);
            cur.locked = false;
          } else if (cur.members.length < groupSize) {
            cur.members.push(name);
            cur.locked = false;
          }
          save();
          paintStoneCheck(stepIdx);
          return;
        }
        if (event.target.closest('[data-stone-clear]') && cur) {
          cur.members = state.activeRound > 0 && cur.picker ? [cur.picker] : [];
          cur.locked = false;
          save();
          paintStoneCheck(stepIdx);
          return;
        }
        if (event.target.closest('[data-stone-lock]') && cur && cur.members.length === groupSize) {
          cur.locked = !cur.locked;
          if (cur.locked && state.activeRound + 1 < state.rounds.length) {
            const nextIdx = state.activeRound + 1;
            const nextRound = state.rounds[nextIdx];
            if (!nextRound.picker) {
              const r1 = state.rounds[0]?.members || [];
              const used = new Set(state.rounds.slice(1).map((r) => r.picker).filter(Boolean));
              const nextPicker = cfg.players.map((p) => p.name).find((n) => !r1.includes(n) && !used.has(n));
              if (nextPicker) {
                nextRound.picker = nextPicker;
                if (!nextRound.members.includes(nextPicker)) nextRound.members = [nextPicker];
              }
            }
            state.activeRound = nextIdx;
          }
          save();
          paintStoneCheck(stepIdx);
          return;
        }
      }
    }
    const worldNode = event.target.closest('[data-run-world]');
    if (worldNode) {
      const stepIdx = Number(worldNode.dataset.runWorld);
      const state = boards[stepIdx];
      if (state) {
        const playerBtn = event.target.closest('[data-world-player]');
        if (playerBtn) {
          state.activePlayer = playerBtn.dataset.worldPlayer;
          save();
          paintWorldBoard(stepIdx);
          return;
        }
        const placeBtn = event.target.closest('[data-world-place], [data-world-jump]');
        if (placeBtn) {
          state.selectedPlace = placeBtn.dataset.worldPlace || placeBtn.dataset.worldJump;
          save();
          paintWorldBoard(stepIdx);
          worldNode.querySelector('[data-world-card]')?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
          return;
        }
        const visitBtn = event.target.closest('[data-world-toggle-visit]');
        if (visitBtn && state.activePlayer) {
          const pid = visitBtn.dataset.worldToggleVisit;
          const list = Array.isArray(state.visits[state.activePlayer]) ? [...state.visits[state.activePlayer]] : [];
          const pos = list.indexOf(pid);
          if (pos >= 0) list.splice(pos, 1);
          else list.push(pid);
          state.visits[state.activePlayer] = list;
          save();
          paintWorldBoard(stepIdx);
          return;
        }
        const actionBtn = event.target.closest('[data-world-use-action]');
        if (actionBtn && state.activePlayer) {
          const cur = Number(state.actionsUsed[state.activePlayer]) || 0;
          state.actionsUsed[state.activePlayer] = cur ? 0 : 1;
          save();
          paintWorldBoard(stepIdx);
          return;
        }
        const excBtn = event.target.closest('[data-world-toggle-exclusive]');
        if (excBtn) {
          const pid = excBtn.dataset.worldToggleExclusive;
          state.exclusives[pid] = !state.exclusives[pid];
          save();
          paintWorldBoard(stepIdx);
          return;
        }
        const quickBtn = event.target.closest('[data-world-quick]');
        if (quickBtn) {
          const input = worldNode.querySelector('[data-world-input]');
          if (input) {
            input.value = input.value ? `${input.value}；${quickBtn.dataset.worldQuick}` : quickBtn.dataset.worldQuick;
            input.focus();
          }
          return;
        }
        const addChangeBtn = event.target.closest('[data-world-add-change]');
        if (addChangeBtn) {
          const pid = addChangeBtn.dataset.worldAddChange;
          const input = worldNode.querySelector('[data-world-input]');
          const costBox = worldNode.querySelector('[data-world-cost]');
          const text = input?.value.trim();
          if (!text) { input?.focus(); return; }
          const cost = Boolean(costBox?.checked);
          const list = Array.isArray(state.changes[pid]) ? [...state.changes[pid]] : [];
          list.push({ by: state.activePlayer || '玩家', note: text, cost });
          state.changes[pid] = list;
          if (cost && state.activePlayer) {
            state.actionsUsed[state.activePlayer] = (Number(state.actionsUsed[state.activePlayer]) || 0) + 1;
          }
          save();
          paintWorldBoard(stepIdx);
          return;
        }
        const delChangeBtn = event.target.closest('[data-world-del-change]');
        if (delChangeBtn) {
          const [pid, idxStr] = delChangeBtn.dataset.worldDelChange.split(':');
          const idx = Number(idxStr);
          const list = Array.isArray(state.changes[pid]) ? [...state.changes[pid]] : [];
          if (Number.isInteger(idx) && idx >= 0 && idx < list.length) {
            const [removed] = list.splice(idx, 1);
            state.changes[pid] = list;
            if (removed?.cost && removed.by && Number(state.actionsUsed[removed.by]) > 0) {
              state.actionsUsed[removed.by] -= 1;
            }
            save();
            paintWorldBoard(stepIdx);
          }
          return;
        }
      }
    }
    const action = event.target.closest('[data-run-clock]')?.dataset.runClock;
    if (!action) return;
    paint();
    const clock = clocks[index];
    if (action === 'toggle') clock.end = clock.end ? 0 : clock.left ? Date.now() + clock.left : 0;
    if (action === 'add') {
      if (clock.end) clock.end += 300_000;
      else clock.left += 300_000;
      clock.announced = false;
    }
    if (action === 'reset') {
      clock.left = Number(steps[index].dataset.minutes) * 60_000;
      clock.end = 0;
      clock.announced = false;
    }
    save();
    paint();
  });
  dialog.addEventListener('input', (event) => {
    const clueSearch = event.target.closest('[data-clue-search]');
    if (clueSearch) {
      const clueNode = clueSearch.closest('[data-run-clue]');
      if (clueNode) {
        const stepIdx = Number(clueNode.dataset.runClue);
        const state = clues[stepIdx];
        if (state) {
          state.query = clueSearch.value;
          paintClueBoard(stepIdx);
        }
      }
      return;
    }
    const searchInput = event.target.closest('[data-cheat-search]');
    if (!searchInput || !cheatConfig) return;
    cheatState.query = searchInput.value;
    paintCheatSheet();
  });
  dialog.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && event.target.closest('[data-clue-search]')) {
      const clueNode = event.target.closest('[data-run-clue]');
      const stepIdx = clueNode ? Number(clueNode.dataset.runClue) : -1;
      const state = clues[stepIdx];
      if (state?.query) {
        event.preventDefault();
        event.stopPropagation();
        state.query = '';
        paintClueBoard(stepIdx);
        return;
      }
    }
    if (event.key === 'Escape' && event.target.closest('[data-cheat-search]') && cheatState.query) {
      event.preventDefault();
      event.stopPropagation();
      cheatState.query = '';
      paintCheatSheet();
      return;
    }
    if (event.key !== 'Enter') return;
    const input = event.target.closest('[data-world-input]');
    if (!input) return;
    event.preventDefault();
    input.closest('.md-run-world-changes')?.querySelector('[data-world-add-change]')?.click();
  });
  paintChoices();
  paintAllWorldBoards();
  paintAllStoneChecks();
  paintAllBattleBoards();
  paintCheatSheet();
  goTo(index);
  if (autoOpen) open();
}

export function attachRunbookReferences(host, workspaces, { includeLive = true } = {}) {
  const steps = host.querySelectorAll('[data-run-step]');
  const cases = workspaces.find(({ deck }) => deck.classList.contains('md-case-workspace'))?.slides;
  const board = workspaces.find(({ deck }) => !deck.classList.contains('md-case-workspace'))?.slides;
  if (!steps.length) return;
  const doc = host.ownerDocument;

  function addReference(step, label, render) {
    const details = doc.createElement('details');
    details.className = 'md-run-reference';
    const summary = doc.createElement('summary');
    summary.textContent = label;
    details.append(summary);
    details.addEventListener('toggle', () => {
      if (details.open && details.children.length === 1) render(details);
    });
    (step.querySelector('.md-run-resources') || step).append(details);
  }

  function copyImage(slide, target) {
    const image = slide.querySelector('img')?.cloneNode();
    if (image) target.append(image);
  }

  for (const step of steps) {
    if (!step.dataset.runReference) continue;
    let reference;
    try { reference = JSON.parse(step.dataset.runReference); } catch { continue; }
    if (!reference || typeof reference !== 'object') continue;
    const { live, layout, boardStep, caseIndices } = reference;
    if (includeLive && Array.isArray(live) && live.length === 2 && live.every((value) => typeof value === 'string')) {
      const [title, update] = live;
      const panel = doc.createElement('aside');
      panel.className = 'md-run-live';
      const heading = doc.createElement('h5');
      heading.textContent = '现场整理与更新白板';
      const lead = doc.createElement('strong');
      lead.textContent = title;
      const notes = doc.createElement('p');
      notes.textContent = update;
      panel.append(heading, lead, notes);
      if (Array.isArray(layout)) {
        const grid = doc.createElement('ul');
        grid.className = 'md-run-layout';
        for (const label of layout) {
          const cell = doc.createElement('li');
          cell.textContent = label;
          grid.append(cell);
        }
        panel.append(grid);
      }
      (step.querySelector('.md-run-resources') || step.querySelector('dl')).before(panel);
    }
    if (Number.isInteger(boardStep) && board?.[boardStep - 1]) {
      addReference(step, `本步白板 · 第 ${boardStep} 笔`, (target) => {
        const slide = board[boardStep - 1];
        copyImage(slide, target);
        const notes = doc.createElement('p');
        notes.textContent = slide.querySelectorAll('dd')[1].textContent;
        target.append(notes);
      });
    }
    if (!Array.isArray(caseIndices) || !caseIndices.length || !caseIndices.every((i) => Number.isInteger(i) && cases?.[i])) continue;
    addReference(step, `本重案件卡 · ${caseIndices.length} 张`, (target) => {
      const select = doc.createElement('select');
      select.setAttribute('aria-label', '选择本重案件');
      const card = doc.createElement('div');
      for (const i of caseIndices) {
        const option = doc.createElement('option');
        option.value = String(i);
        option.textContent = cases[i].querySelector('h4').textContent;
        select.append(option);
      }
      const render = () => {
        const slide = cases[Number(select.value)];
        card.replaceChildren();
        copyImage(slide, card);
        const notes = slide.querySelector('.md-trace-notes').cloneNode(true);
        notes.className = 'md-run-case-notes';
        notes.removeAttribute('tabindex');
        notes.removeAttribute('aria-label');
        notes.querySelector('.md-linked-board')?.remove();
        card.append(notes);
      };
      select.addEventListener('change', render);
      target.append(select, card);
      render();
    });
  }
}
