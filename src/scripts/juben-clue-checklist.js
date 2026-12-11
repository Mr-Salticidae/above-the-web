const PHASES = [
  ['一轮', '一轮'],
  ['二轮', '二轮'],
  ['转场', '二审转场后'],
];

const STATUS_LABELS = { buried: '埋掉', missed: '没搜到' };

function readCardLabels(text) {
  return [...text.matchAll(/□\s*(\d{2})(?:–(\d{2}))?\s*([^□]+?)(?=□|$)/g)].flatMap(([, first, last, title]) => {
    const name = title.trim().replace(/、$/, '');
    if (!last) return [{ number: first, name }];
    return Array.from({ length: Number(last) - Number(first) + 1 }, (_, index) => ({
      number: String(Number(first) + index).padStart(2, '0'),
      name: name.replace(/Ⅰ／Ⅱ$/, '') + ['Ⅰ', 'Ⅱ'][index],
    }));
  });
}

export function mountClueChecklist(host, { owner, caseId, signal }) {
  const document = host.ownerDocument;
  const window = document.defaultView;
  const key = `atw-juben-clues:v1:${JSON.stringify([owner, caseId])}`;
  const create = (tag, text) => {
    const node = document.createElement(tag);
    if (text) node.textContent = text;
    return node;
  };
  const button = (text, action) => {
    const node = create('button', text);
    node.type = 'button';
    node.addEventListener('click', action);
    return node;
  };
  const focusAt = (node) => {
    node.focus({ preventScroll: true });
    node.scrollIntoView({ behavior: 'instant', block: 'start' });
  };

  const cards = [];
  const roles = [];
  let role;
  let phase;
  for (const node of host.querySelectorAll('h2, h3, tbody tr, p')) {
    if (node.tagName === 'H2') {
      role = node.textContent.match(/^(.+?) · \d+ 张$/)?.[1];
      phase = '';
      if (role) roles.push({ heading: node, name: role });
    } else if (role && node.tagName === 'H3') {
      phase = node.textContent.match(/^(一轮|二轮) · /)?.[1];
    } else if (role && phase && node.tagName === 'TR') {
      const [cell, conditions] = node.cells;
      const marker = conditions?.querySelector('strong')?.textContent;
      const exception = { 可埋: 'buried', 搜到才给: 'missed' }[marker];
      for (const card of readCardLabels(cell?.textContent || '')) {
        cards.push({ ...card, role, phase, target: cell, exception });
      }
    } else if (role && node.tagName === 'P' && node.querySelector('strong')?.textContent === '二审转场后') {
      const cardText = node.textContent.match(/□[^。]+/)?.[0];
      for (const card of readCardLabels(cardText || '')) {
        cards.push({ ...card, role, phase: '转场', target: node });
      }
    }
  }
  if (!cards.length) return;

  const status = create('p');
  status.className = 'juben-clue-status';
  status.setAttribute('role', 'status');
  let unsaved = false;
  function read(previous = {}) {
    if (unsaved) return previous;
    try {
      const parsed = JSON.parse(window.localStorage.getItem(key) || '{}');
      return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
    } catch {
      status.textContent = '暂时读不到浏览器里的发卡进度。';
      return previous;
    }
  }
  let progress = read();

  const dashboard = create('section');
  dashboard.className = 'juben-clue-dashboard';
  dashboard.setAttribute('aria-label', '轮次发卡进度');
  dashboard.tabIndex = -1;
  const nav = create('nav');
  nav.className = 'juben-clue-nav';
  nav.setAttribute('aria-label', '跳到角色发卡表');
  for (const { heading, name } of roles) {
    heading.tabIndex = -1;
    nav.append(button(name, () => focusAt(heading)));
  }
  const jump = button('轮次查漏', () => {
    dashboard.querySelectorAll('details[open]').forEach((details) => { details.open = false; });
    focusAt(dashboard);
  });
  jump.className = 'juben-clue-jump';
  nav.append(jump);

  const summaries = PHASES.map(([id, label]) => {
    const details = create('details');
    const heading = create('summary');
    const body = create('div');
    details.append(heading, body);
    dashboard.append(details);
    return { id, label, heading, body };
  });
  dashboard.append(status, button('新开一车 · 清空勾选', () => {
    if (window.confirm('清空本账号在这台设备上的本局发卡进度？')) save({});
  }));
  host.prepend(nav, dashboard);

  function cardStatus(card) {
    const value = progress[card.id];
    return value === 'sent' || (card.exception && value === card.exception) ? value : '';
  }

  function save(next) {
    progress = next;
    try {
      window.localStorage.setItem(key, JSON.stringify(progress));
      unsaved = false;
      status.textContent = '发卡进度已保存到当前浏览器。';
    } catch {
      unsaved = true;
      status.textContent = '浏览器未能保存进度，刷新可能丢失本次改动。';
    }
    render();
  }

  function set(card, value) {
    const next = { ...read(progress) };
    if (value) next[card.id] = value;
    else delete next[card.id];
    save(next);
  }

  const cardGroups = new Map();
  for (const target of new Set(cards.map((card) => card.target))) {
    const list = create('div');
    if (target.tagName === 'TD') target.replaceChildren(list);
    else target.after(list);
    cardGroups.set(target, list);
  }
  for (const card of cards) {
    card.id = `${card.role}/${card.number}`;
    const group = create('div');
    group.className = 'juben-clue-card';
    const check = create('input');
    check.type = 'checkbox';
    check.setAttribute('aria-label', `${card.role} ${card.number} ${card.name} 已发`);
    check.addEventListener('change', () => set(card, check.checked ? 'sent' : ''));
    const label = create('label');
    label.append(check, create('span', `${card.number} ${card.name}`));
    group.append(label);
    if (card.exception) {
      card.exceptionButton = button(`标记${STATUS_LABELS[card.exception]}`, () =>
        set(card, cardStatus(card) === card.exception ? '' : card.exception));
      group.append(card.exceptionButton);
    }
    cardGroups.get(card.target).append(group);
    card.check = check;
    card.group = group;
  }

  function render() {
    for (const card of cards) {
      const value = cardStatus(card);
      card.check.checked = value === 'sent';
      card.group.dataset.status = value;
      card.exceptionButton?.setAttribute('aria-pressed', String(value === card.exception));
    }
    for (const { id, label, heading, body } of summaries) {
      const round = cards.filter((card) => card.phase === id);
      const pending = round.filter((card) => !cardStatus(card));
      const required = pending.filter((card) => !card.exception);
      const optional = pending.filter((card) => card.exception);
      const exceptions = round.filter((card) => STATUS_LABELS[cardStatus(card)]);
      const sent = round.filter((card) => cardStatus(card) === 'sent').length;
      const parts = [label, `已发 ${sent}`, required.length ? `待发 ${required.length}` : '必发已齐'];
      if (optional.length) parts.push(`待判定 ${optional.length}`);
      if (exceptions.length) parts.push(`已标记例外 ${exceptions.length}`);
      heading.textContent = parts.join(' · ');
      heading.dataset.pending = String(pending.length > 0);
      body.replaceChildren();
      for (const [caption, list] of [['这些卡还该发', required], ['这些卡还要判定', optional], ['已标记的例外', exceptions]]) {
        if (!list.length) continue;
        body.append(create('h4', caption));
        const items = create('ul');
        for (const card of list) {
          const item = create('li');
          const state = STATUS_LABELS[cardStatus(card)];
          item.append(button(`${card.role} · ${card.number} ${card.name}${state ? ` · ${state}` : ''}`, () => focusAt(card.check)));
          items.append(item);
        }
        body.append(items);
      }
      if (!pending.length) body.append(create('p', '本阶段发卡已核齐。'));
    }
  }

  if (!status.textContent) status.textContent = '进度保存在当前浏览器。';
  window.addEventListener('storage', (event) => {
    if (event.key !== key && event.key !== null) return;
    progress = read(progress);
    render();
  }, { signal });
  render();
}
