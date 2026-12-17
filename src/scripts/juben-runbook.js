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

const isBgm = (track) => track.startsWith('BGM · ');

const runChoices = {
  edition: ['本场开法', { standard: '普通版（首次带本建议）', classic: '经典版' }],
  verdict: ['首轮处决名单是否包含简清', { yes: '包含简清', no: '不包含简清' }],
  ending: ['玩家最终向警方汇报了什么', { reveal: '说出徐光骗保或多层虚拟', conceal: '只汇报两人已死，隐去骗保和多层虚拟' }],
};

function runDecision(reference) {
  try { return JSON.parse(reference)?.decision; } catch { return null; }
}

function runWorldBoard(reference) {
  try {
    const board = JSON.parse(reference)?.worldBoard;
    return board && typeof board === 'object' && Array.isArray(board.groups) && board.groups.length ? board : null;
  } catch {
    return null;
  }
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

export function renderRunbook(rows, { id = 'virtual-game', title = '虚拟游戏' } = {}) {
  const steps = rows.map((row) => row.split('|'));
  if (!steps.length || steps.some((fields) => fields.length < 6 || fields.length > 9 || fields.slice(0, 6).some((value) => !value)
    || !/^\d{1,2}$/.test(fields[1]))) return '<p>现场流程暂时无法显示。</p>';
  const bgm = [...new Set(steps.flatMap((step) => (step[8] || '').split('；').filter(isBgm)))];
  const heading = `《${escapeHtml(title)}》现场带本`;
  return `<div class="md-runbook-entry" data-run-case="${escapeHtml(id)}"><button type="button" data-run-open>打开现场带本 · ${steps.length} 步</button>
    <dialog class="md-whiteboard-cards md-trace-workspace md-runbook" aria-label="${heading}">
      <header class="md-trace-heading md-run-header"><h3>${heading}</h3><div><button type="button" data-run-new>新开一场</button><button type="button" data-run-close>返回档案</button></div></header>
      <div class="md-run-position">
        <select aria-label="跳到步骤" data-run-select>${steps.map(([title], index) => `<option value="${index}">${index + 1}. ${escapeHtml(title)}</option>`).join('')}</select>
        <progress aria-label="带本进度" value="1" max="${steps.length}"></progress>
      </div>
      ${bgm.length ? `<details class="md-run-bgm"><summary>背景音乐 · 独立播放</summary><div class="md-run-bgm-tracks">${bgm.map(renderAudioTrack).join('')}</div></details>` : ''}
      <div class="md-run-body">
        ${steps.map(([title, minutes, say, actions, supplies, check, scene, reference, audio], index) => `<section data-run-step data-minutes="${minutes}"${reference ? ` data-run-reference="${escapeHtml(reference)}"` : ''}${index ? ' hidden' : ''}>
          <h4>${escapeHtml(title)}</h4>
          ${Number(minutes) ? `<div class="md-run-timer"><output>${minutes}:00</output><span role="status"></span>
            <button type="button" data-run-clock="toggle">开始</button><button type="button" data-run-clock="add">＋5 分钟</button><button type="button" data-run-clock="reset">重置</button></div>` : ''}
          <dl><div class="md-run-say"><dt>对玩家说</dt><dd>${highlightRunbookText(say)}</dd></div></dl>
          ${renderRunDecision(runDecision(reference))}
          ${renderWorldBoard(runWorldBoard(reference), index)}
          ${scene ? renderScene(scene, runDecision(reference)?.scenes) : ''}
          <dl class="md-run-actions"><div><dt>DM 操作</dt><dd><ol>${actions.split('；').map((item) => `<li>${highlightRunbookText(item)}</li>`).join('')}</ol></dd></div></dl>
          <div class="md-run-resources">
            <details class="md-run-reference md-run-material"><summary>物料与判定 <small>仅 DM 查看</small></summary><ul>${supplies.split('↵').map((item) => `<li>${highlightRunbookText(item)}</li>`).join('')}</ul></details>
            ${audio && !audio.split('；').every(isBgm) ? `<details class="md-run-reference md-run-audio"><summary>现场音频</summary>${audio.split('；').filter((track) => !isBgm(track)).map(renderAudioTrack).join('')}</details>` : ''}
          </div>
          <dl class="md-run-check"><div><dt>进入下一步前</dt><dd>${highlightRunbookText(check)}</dd></div></dl>
        </section>`).join('')}
      </div>
      <nav class="md-run-footer" aria-label="现场步骤">
        <button type="button" data-run-prev disabled>← 上一步</button>
        <span data-run-count aria-live="polite"></span>
        <button type="button" data-run-next>下一步 →</button>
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

export function mountRunbook(host, autoOpen = false, fetchAudio, audioUrl) {
  const entry = host.querySelector('.md-runbook-entry');
  if (!entry) return;
  const dialog = entry.querySelector('dialog');
  const audioInputs = [...dialog.querySelectorAll('[data-run-audio]')];
  if (audioInputs.length) mountRunbookAudio(audioInputs, fetchAudio, audioUrl);
  const steps = [...dialog.querySelectorAll('[data-run-step]')];
  const select = dialog.querySelector('[data-run-select]');
  const progress = dialog.querySelector('progress');
  const count = dialog.querySelector('[data-run-count]');
  const prev = dialog.querySelector('[data-run-prev]');
  const next = dialog.querySelector('[data-run-next]');
  const opener = entry.querySelector('[data-run-open]');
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
    try { localStorage.setItem(key, JSON.stringify({ clocks, index, choices, boards })); } catch { /* 仅保存在当前页面。 */ }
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
  function paintChoices() {
    for (const input of choiceInputs) input.value = choices[input.dataset.runChoice];
    for (const note of branchNotes) {
      note.hidden = !note.dataset.runBranch.split(' ').every((condition) => {
        const [name, value] = condition.split('=');
        return choices[name] === value;
      });
    }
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
    steps.forEach((step, i) => { step.hidden = i !== target; });
    index = target;
    select.value = String(index);
    progress.value = index + 1;
    count.textContent = `${index + 1} / ${steps.length}`;
    prev.disabled = index === 0;
    next.disabled = index === steps.length - 1;
    dialog.querySelector('.md-run-body').scrollTop = 0;
    save();
    paint();
  }
  const open = () => {
    if (dialog.open) return;
    dialog.showModal();
    paint();
    interval = setInterval(() => {
      if (!dialog.isConnected) { clearInterval(interval); return; }
      paint();
    }, 250);
  };
  opener.addEventListener('click', open);
  dialog.querySelector('[data-run-close]').addEventListener('click', () => dialog.close());
  dialog.querySelector('[data-run-new]').addEventListener('click', () => {
    if (!window.confirm('新开一场会重置本场步骤、计时和已选选项。继续吗？')) return;
    for (const name of Object.keys(choices)) choices[name] = '';
    for (const player of dialog.querySelectorAll('audio')) {
      player.pause();
      if (player.readyState) player.currentTime = 0;
    }
    steps.forEach((step, i) => {
      clocks[i] = { left: Number(step.dataset.minutes) * 60_000, end: 0, announced: false };
    });
    for (const [stepIdx, cfg] of worldConfigs) boards[stepIdx] = createEmptyBoardState(cfg);
    paintChoices();
    paintAllWorldBoards();
    goTo(0);
  });
  dialog.addEventListener('close', () => { clearInterval(interval); opener.focus({ preventScroll: true }); });
  prev.addEventListener('click', () => goTo(index - 1));
  next.addEventListener('click', () => goTo(index + 1));
  select.addEventListener('change', () => goTo(Number(select.value)));
  for (const input of choiceInputs) input.addEventListener('change', () => {
    choices[input.dataset.runChoice] = input.value;
    paintChoices();
    save();
  });
  dialog.addEventListener('click', (event) => {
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
  dialog.addEventListener('keydown', (event) => {
    if (event.key !== 'Enter') return;
    const input = event.target.closest('[data-world-input]');
    if (!input) return;
    event.preventDefault();
    input.closest('.md-run-world-changes')?.querySelector('[data-world-add-change]')?.click();
  });
  paintChoices();
  paintAllWorldBoards();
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
