import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { jubenCases } from '../src/data/juben.js';
import { resolveVaultMission } from '../src/scripts/juben-journey.js';

const page = readFileSync(new URL('../src/pages/juben/index.astro', import.meta.url), 'utf8');

function pageFunction(name) {
  const start = page.indexOf(`function ${name}(`);
  assert.notEqual(start, -1, `missing page function ${name}`);
  const end = page.indexOf('\n    }', start);
  assert.notEqual(end, -1, `unterminated page function ${name}`);
  return page.slice(start, end + '\n    }'.length);
}

test('an explicit valid case deep link ignores a different remote last-reading spot', () => {
  const transitions = [];
  const store = {
    lastReading: () => ({ caseId: 'remote-case', at: Date.now() }),
    markReading: (caseId) => transitions.push(['mark', caseId]) && false,
  };
  const settleSpot = new Function(
    'store', 'selected', 'explicitCase', 'userPicked', 'sync', 'spotSettled',
    'selectCase', 'showResume', 'RESUME_MAX_AGE',
    `${pageFunction('settleSpot')}; return settleSpot;`,
  )(
    store, 'explicit-case', true, false, null, false,
    (...args) => transitions.push(['select', ...args]),
    () => transitions.push(['resume']),
    60 * 24 * 60 * 60_000,
  );

  settleSpot(true);
  assert.deepEqual(transitions, [['mark', 'explicit-case']]);
});

test('remote last-reading shows a resume hint without auto-opening when no case is selected', () => {
  const transitions = [];
  const store = {
    lastReading: () => ({ caseId: 'remote-case', at: Date.now() }),
    markReading: (caseId) => transitions.push(['mark', caseId]) && false,
  };
  const settleSpot = new Function(
    'store', 'selected', 'explicitCase', 'userPicked', 'sync', 'spotSettled',
    'selectCase', 'showResume', 'RESUME_MAX_AGE',
    `${pageFunction('settleSpot')}; return settleSpot;`,
  )(
    store, null, false, false, null, false,
    (...args) => transitions.push(['select', ...args]),
    (spot) => transitions.push(['resume', spot.caseId]),
    60 * 24 * 60 * 60_000,
  );

  settleSpot(true);
  assert.deepEqual(transitions, [['resume', 'remote-case']]);
});

test('default /juben/ view does not hardcode virtual-game or auto-open any case', () => {
  assert.doesNotMatch(page, /item\.id === 'virtual-game'/);
  assert.doesNotMatch(page, /const first = jubenCases\[0\]/);
  assert.match(page, /<section class="juben-detail-wrap" id="juben-detail-wrap" aria-label="当前剧本" hidden>/);
  assert.doesNotMatch(page, /caseId:\s*query\.get\('case'\)\s*\|\|\s*jubenCases\[0\]/);
  assert.match(page, /if \(!pendingMission\?\.caseId\) return null;/);
  assert.match(page, /if \(!byId\.has\(requestedCase\)\) \{\r?\n\s*clearSelection\(\);/);
});

test('history writer pushes explicit navigation, replaces canonicalization, and preserves hash when asked', () => {
  const calls = [];
  const location = new URL('https://example.test/juben/?case=first&module=one#dm-vault');
  const history = {
    pushState: (...args) => calls.push(['push', ...args]),
    replaceState: (...args) => calls.push(['replace', ...args]),
  };
  const updateHistory = new Function(
    'location', 'history',
    `${pageFunction('updateHistory')}; return updateHistory;`,
  )(location, history);

  updateHistory('second', 'two', 'push', 'dm-vault');
  assert.equal(calls[0][0], 'push');
  assert.equal(calls[0][3].searchParams.get('case'), 'second');
  assert.equal(calls[0][3].searchParams.get('module'), 'two');
  assert.equal(calls[0][3].hash, '#dm-vault');

  updateHistory('second', 'canonical', 'replace', null);
  assert.equal(calls[1][0], 'replace');
  assert.equal(calls[1][3].hash, '#dm-vault');
  updateHistory('ignored', 'ignored', false);
  assert.equal(calls.length, 2);

  assert.match(page, /window\.addEventListener\('popstate'/);
  assert.match(page, /selectCase\(requestedCase, false, true, params\.get\('module'\) \|\| ''\)/);
  assert.match(page, /function selectMission\(slug, historyMode = 'push'/);
});

test('failed draft persistence keeps the page-session draft and records a persistent warning', () => {
  const localStorage = {
    getItem: () => null,
    setItem: () => { throw new Error('quota'); },
  };
  const drafts = new Function(
    'localStorage', 'draftOwner', 'DRAFT_KEY',
    `const draftMemory = new Map();
     const failedDrafts = new Set();
     const draftKey = (caseId, slug) => \`${'${draftOwner}'}/${'${caseId}'}/${'${slug}'}\`;
     ${pageFunction('readDrafts')}
     ${pageFunction('loadDraft')}
     ${pageFunction('saveDraft')}
     return { loadDraft, saveDraft, failedDrafts };`,
  )(localStorage, 'guest', 'atw-juben-training-drafts-v1');

  assert.equal(drafts.saveDraft('case-a', 'mission-a', 'still usable'), false);
  assert.equal(drafts.loadDraft('case-a', 'mission-a'), 'still usable');
  assert.equal(drafts.failedDrafts.has('guest/case-a/mission-a'), true);
  assert.match(page, /id="trainer-draft-warning" role="alert" hidden/);
  assert.match(page, /updateDraftWarning\(selected, selectedMissionSlug\)/);
});

test('vault continuations are generation and identity guarded and never select the first manifest fallback', () => {
  assert.match(page, /const generation = beginVaultRender\(\)/);
  assert.match(page, /if \(!isCurrentVault\(generation, identity\) \|\| !isDm\(user\)\) return;\r?\n        manifest = loadedManifest/);
  assert.match(page, /requestId === docRequest[\s\S]*?isCurrentVault\(generation, identity\)[\s\S]*?document\.getElementById\('vault-reader-doc'\) === host/);
  assert.match(page, /api\('GET', '\/dm\/invite'\)\.then[\s\S]*?if \(!isCurrentVault\(generation, identity\) \|\| !isDm\(user\)\) return/);
  assert.doesNotMatch(page, /activeCase = manifest\?\.cases\?\.\[0\]/);
  assert.match(page, /directPrivateCase = entry\.id;\r?\n\s*renderReader\(\)/);
  assert.match(page, /未打开其他卷宗代替/);

  const requested = jubenCases[0];
  const other = jubenCases[1];
  const target = resolveVaultMission(
    jubenCases,
    [{ id: other.vaultCaseId, docs: [{ id: 'other-doc', title: 'Other' }] }],
    requested.id,
    requested.modules[0].slug,
  );
  assert.equal(target.manifestCase, null);
  assert.equal(target.vaultCaseId, requested.vaultCaseId);
  assert.equal(target.docId, null);
});

test('已有 DM 会话直接读受保护的目录，普通会话先确认身份', async () => {
  async function start(user, token, changeWhileRefreshing = false) {
    const calls = [];
    const boot = new Function(
      'user', 'sessionToken', 'vaultGeneration', 'isCurrentVault', 'isDm',
      'renderAnonymous', 'renderForUser', 'refreshUser',
      `async ${pageFunction('boot')}; return boot;`,
    )(
      user, token, 0, () => !changeWhileRefreshing, (value) => value?.role === 'dm',
      () => calls.push('guest'), () => calls.push('directory'),
      async () => { calls.push('auth'); },
    );
    await boot();
    return calls;
  }
  assert.deepEqual(await start(null, ''), ['guest']);
  assert.deepEqual(await start({ role: 'dm' }, 'token'), ['directory', 'auth']);
  assert.deepEqual(await start({ role: 'member' }, 'token'), ['auth', 'directory']);
  assert.deepEqual(await start({ role: 'member' }, 'token', true), ['auth']);
});

test('vault document loading recovers from an incomplete response and preserves access errors', async () => {
  class ApiError extends Error {
    constructor(status, code, message) {
      super(message);
      Object.assign(this, { status, code });
    }
  }
  const doc = { id: '线索/档案', markdown: '# 档案正文' };
  const path = `/juben/doc/${encodeURIComponent('954-虚拟游戏')}/${encodeURIComponent(doc.id)}`;

  function loader(replies) {
    const calls = [];
    const loadVaultDoc = new Function('api', 'ApiError', 'vaultDocPath', 'recentDocs', `async ${pageFunction('loadVaultDoc')}; return loadVaultDoc;`)(
      async (...args) => {
        calls.push(args);
        const reply = replies.shift();
        if (reply instanceof Error) throw reply;
        return reply;
      }, ApiError, () => path, new Map(),
    );
    return { calls, load: (current = () => true) => loadVaultDoc('954-虚拟游戏', doc.id, current) };
  }

  for (const invalid of [{}, { doc: { id: doc.id } }, new ApiError(200, 'INVALID_JSON')]) {
    const recovered = loader([invalid, { configured: true, doc }]);
    assert.deepEqual(await recovered.load(), doc);
    assert.deepEqual(recovered.calls, Array.from({ length: 2 }, () => [
      'GET', `${path}?audio=deferred`, undefined, { cache: 'no-store', requireJson: true, signal: undefined },
    ]));
    assert.deepEqual(await recovered.load(), doc);
    assert.equal(recovered.calls.length, 2);
  }

  const incomplete = loader([{}, {}]);
  await assert.rejects(incomplete.load(), { code: 'JUBEN_INCOMPLETE' });
  assert.equal(incomplete.calls.length, 2);

  const forbidden = loader([new ApiError(403, 'DM_REQUIRED')]);
  await assert.rejects(forbidden.load(), { code: 'DM_REQUIRED' });
  assert.equal(forbidden.calls.length, 1);

  const unconfigured = loader([{ configured: false }]);
  await assert.rejects(unconfigured.load(), { code: 'JUBEN_UNCONFIGURED' });
  assert.equal(unconfigured.calls.length, 1);

  const superseded = loader([{}]);
  assert.equal(await superseded.load(() => superseded.calls.length === 0), null);
  assert.equal(superseded.calls.length, 1);
});

test('training rerenders retain checks and focus, scrolling honors reduced motion, and resume copy follows sync state', () => {
  assert.match(page, /const selfCheckState = new Map\(\)/);
  assert.match(page, /input\.checked = Boolean\(savedChecks\[checkIndex\]\)/);
  assert.match(page, /selfCheckState\.set\(checkKey, values\)/);
  assert.match(page, /focus\(\{ preventScroll: true \}\)/);
  assert.match(page, /prefers-reduced-motion: reduce/);
  assert.doesNotMatch(page, /behavior:\s*'smooth'/);
  assert.match(page, /sync\.status\(\)\.state === 'synced'/);
  assert.match(page, /这条续读记录仅保证保留在本机/);
});

test('NPC 演绎资料目录统一收纳于 /juben/npc/，涵盖出逃连体村、山百合、青楼与只是睡觉的关系', () => {
  const npcIndex = readFileSync(new URL('../src/pages/juben/npc/index.astro', import.meta.url), 'utf8');
  const escapeNpc = readFileSync(new URL('../src/pages/juben/npc/escape-conjoined-village.astro', import.meta.url), 'utf8');
  const yamayuriNpc = readFileSync(new URL('../src/pages/juben/npc/yamayuri-winter-night.astro', import.meta.url), 'utf8');
  const qinglouNpc = readFileSync(new URL('../src/pages/juben/npc/qinglou.astro', import.meta.url), 'utf8');
  const sleepingNpc = readFileSync(new URL('../src/pages/juben/npc/just-sleeping-together.astro', import.meta.url), 'utf8');
  const legacyYamayuriNpc = readFileSync(new URL('../src/pages/juben/yamayuri-npc.astro', import.meta.url), 'utf8');
  const deckComponent = readFileSync(new URL('../src/components/NpcRehearsalDeck.astro', import.meta.url), 'utf8');

  assert.match(npcIndex, /出逃连体村/);
  assert.match(npcIndex, /juben\/npc\/escape-conjoined-village\//);
  assert.match(npcIndex, /山百合怒放的冬夜/);
  assert.match(npcIndex, /juben\/npc\/yamayuri-winter-night\//);
  assert.match(npcIndex, /青楼/);
  assert.match(npcIndex, /juben\/npc\/qinglou\//);
  assert.match(npcIndex, /只是睡觉的关系/);
  assert.match(npcIndex, /juben\/npc\/just-sleeping-together\//);
  assert.doesNotMatch(npcIndex, /需 DM 登录/);
  assert.match(escapeNpc, /juben\/npc\//);
  assert.match(yamayuriNpc, /caseId="yamayuri-winter-night"/);
  assert.match(qinglouNpc, /caseId="qinglou"/);
  assert.match(sleepingNpc, /caseId="just-sleeping-together"/);
  assert.match(legacyYamayuriNpc, /juben\/npc\/yamayuri-winter-night\//);
  assert.match(deckComponent, /juben\/npc\//);
  assert.match(deckComponent, /'\/juben\/npc\/'/);
  assert.doesNotMatch(deckComponent, /rehearsal-login|getToken|requireDm/);
  assert.match(deckComponent, /#rehearsal-dots :global\(button\)/);
  assert.match(deckComponent, /data-cue="role"/);
  assert.match(deckComponent, /\['角色定位', 'role'\]/);
  assert.match(deckComponent, /\['防穿帮红线', 'stop'\]/);
  assert.match(deckComponent, /\['怎么答（不穿帮）', 'line'\]/);
  assert.match(deckComponent, /\['背后真话与红线', 'stop'\]/);
  assert.match(page, /juben\/npc\//);
  assert.match(page, /juben\/npc\/escape-conjoined-village\//);
});

test('DM 档案库提供强制同步最新剧本库按钮，清客户端缓存并保留身份守卫', () => {
  assert.match(page, /id="vault-sync-btn"/);
  assert.match(page, /api\('POST', '\/juben\/refresh'/);
  assert.match(page, /recentDocs\.clear\(\)/);
  assert.match(page, /if \(!isCurrentVault\(startGen, startId\) \|\| !isDm\(user\)\) return;/);
});
