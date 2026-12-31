// 卷宗正文是浏览器侧渲染的（数据在私有仓库里，构建期看不到），
// 所以「表格被压成一行横杠」「frontmatter 裸奔成乱码」这类事故只能在运行时暴露。
// 这里把渲染器单独拎出来跑单测，把这两条钉死。
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';

// account-core.js 在模块顶层就读 document/location，Node 里得先铺个最小地板
globalThis.document = { querySelector: () => null };
globalThis.location = { hostname: 'example.com' };

const { renderMarkdown } = await import('../src/scripts/mini-markdown.js');

test('白板图片组仅在档案渲染时启用，替代文字保留且转义', () => {
  const markdown = ['```whiteboard-images', '林家 <人物>|PHN2Zy8+', '玩家席|PHN2Zy8+', '```'].join('\n');
  assert.doesNotMatch(renderMarkdown(markdown), /<img/);
  const html = renderMarkdown(markdown, { whiteboardImages: true });
  assert.match(html, /<div class="md-whiteboard-images">/);
  assert.equal((html.match(/<img src="data:image\/svg\+xml;base64,PHN2Zy8\+"/g) ?? []).length, 2);
  assert.match(html, /alt="林家 &lt;人物&gt;"/);
});

test('白板图片组不接受外部地址或 HTML 属性', () => {
  const markdown = ['```whiteboard-images', '白板|https://example.com/diagram.svg', '```'].join('\n');
  const html = renderMarkdown(markdown, { whiteboardImages: true });
  assert.doesNotMatch(html, /<img/);
  assert.match(html, /白板图暂时无法显示/);
});

test('白板和案件卡只在 DM 阅读器中解析，后续卡片初始收起', () => {
  const row = '开场|发本后|画六席|手册 §5|PHN2Zy8+';
  const board = ['```whiteboard-cards', row, row, '```'].join('\n');
  assert.doesNotMatch(renderMarkdown(board), /data-whiteboard-slide/);
  const html = renderMarkdown(board, { whiteboardImages: true });
  assert.equal((html.match(/data-whiteboard-slide/g) ?? []).length, 2);
  assert.match(html, /data-whiteboard-slide hidden/);
  assert.match(html, /更新依据.*手册 §5/);

  const caseDoc = ['```case-cards', '旧案|先问谁？|结论|手册|一 → <二> → 三', '```'].join('\n');
  const caseHtml = renderMarkdown(caseDoc, { whiteboardImages: true });
  assert.match(caseHtml, /<li>一<\/li><li>&lt;二&gt;<\/li><li>三<\/li>/);
  assert.match(caseHtml, /data-whiteboard-next disabled/);
});

test('逐笔白板用独立工作区，步骤可跳转，说明与整图在同一张卡内', () => {
  const markdown = ['```whiteboard-trace', '开场|发本后|画六席|手册 §5|PHN2Zy8+', '```'].join('\n');
  assert.doesNotMatch(renderMarkdown(markdown), /<dialog/);
  const html = renderMarkdown(markdown, { whiteboardImages: true });
  assert.match(html, /<dialog class="md-whiteboard-cards md-trace-workspace"/);
  assert.match(html, /data-whiteboard-select[^>]*><option value="0">1\. 开场/);
  assert.match(html, /md-whiteboard-pan[\s\S]*?md-trace-notes[\s\S]*?照着画[\s\S]*?更新依据/);
});

test('案件工作区使用示意图与文字证据，并隔离公开渲染', () => {
  const markdown = ['```case-workspace', '旧案|先问谁？|本轮判断|手册 §9|PHN2Zy8+|物证 → <时间>', '```'].join('\n');
  assert.doesNotMatch(renderMarkdown(markdown), /<dialog/);
  const html = renderMarkdown(markdown, { whiteboardImages: true });
  assert.match(html, /md-case-workspace/);
  assert.doesNotMatch(html, /data-whiteboard-zoom|放大示意图/);
  assert.match(html, /alt="物证 → &lt;时间&gt;"/);
  assert.match(html, /先问玩家[\s\S]*核对证据[\s\S]*本轮结论/);
});

test('案件卡能展开时间线、物证与揭晓顺序，正文中的 HTML 继续转义', () => {
  const row = '旧案|先问谁？|结论|§9|PHN2Zy8+|证据链|先发生；后发生|<物证>；另一件|先问；再揭晓';
  const html = renderMarkdown(['```case-workspace', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /事件还原<\/summary><ol><li>先发生<\/li><li>后发生<\/li>/);
  assert.match(html, /逐条核对物证<\/summary><ul><li>&lt;物证&gt;<\/li>/);
  assert.match(html, /DM 提示与揭晓顺序/);
});

test('现场带本只在 DM 阅读器解析，混排时只有案件组件属于白板控制器', async () => {
  const source = ['```dm-runbook', '准备|0|<开场>|发本；停页|角色本|齐了', '公聊|30|开始|计时|白板|到点', '```'].join('\n');
  assert.doesNotMatch(renderMarkdown(source), /data-run-open/);
  const cases = ['```case-workspace', '旧案|先问谁？|结论|§9|PHN2Zy8+|证据链', '```'].join('\n');
  const html = renderMarkdown(source + '\n\n' + cases, { whiteboardImages: true });
  assert.match(html, /&lt;开场&gt;/);
  assert.match(html, /<ol><li>发本<\/li><li>停页<\/li><\/ol>/);
  assert.equal((html.match(/<output>/g) ?? []).length, 1);
  assert.match(html, /<output>30:00<\/output>/);
  assert.match(html, /<dialog[^>]*md-case-workspace" data-whiteboard-deck/);
  assert.doesNotMatch(html, /<dialog[^>]*md-runbook"[^>]*data-whiteboard-deck/);
  const { mountWhiteboardCards } = await import('../src/scripts/whiteboard-cards.js');
  assert.deepEqual(mountWhiteboardCards({
    querySelectorAll(selector) {
      assert.equal(selector, '[data-whiteboard-deck]');
      return [];
    },
  }), []);
});

test('带本重点区分数字、物料和停读，正文仍然转义', () => {
  const row = '搜证|0|读到不要翻开下一页|每人 4 AP；公开虚拟轨 32/33|<物料>|强制公开不能藏';
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /is-gate">不要翻开下一页<\/mark>/);
  assert.match(html, /is-number">4 AP<\/mark>/);
  assert.match(html, /is-material">虚拟轨 32\/33<\/mark>/);
  assert.match(html, /仅 DM 查看/);
  assert.match(html, /&lt;物料&gt;/);
});

test('小剧场只突出明确标记为 DM 念的台词', () => {
  const row = '剧场|0|开场|入座|角色本|齐了|【DM 念 · 旁白】<台词>；【DM 动作】发卡；【玩家接话】介绍自己';
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /md-run-scene-speak"><strong>DM 念 · 旁白<\/strong><div>&lt;台词&gt;/);
  assert.match(html, /md-run-scene-cue"><strong>DM 动作<\/strong>/);
  assert.match(html, /md-run-scene-player"><strong>玩家接话<\/strong>/);
});

test('现场音频为各音轨生成本地选档和播放控件', () => {
  const row = '搜证|0|开始|发卡|物料|齐了|||线索一；线索二';
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.equal((html.match(/<audio controls/g) ?? []).length, 2);
  assert.match(html, /type="file"[^>]*data-run-audio="线索一"/);
  assert.doesNotMatch(html, /<audio[^>]+src=/);
});

test('BGM 位于步骤外，线索录音在对应步骤内', () => {
  const row = '搜证|0|开始|发卡|物料|齐了|||BGM · 曲目~~https://example.com/track；线索一~SUQz';
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  const body = html.indexOf('class="md-run-body"');
  assert.ok(html.indexOf('data-run-audio="BGM · 曲目"') < body);
  assert.ok(html.indexOf('data-run-audio="线索一"') > body);
  assert.match(html, /src="data:audio\/mpeg;base64,SUQz"/);
});

test('带本可在步骤里自定义分支选项，选项与台词按分支隐藏且转义', () => {
  const reference = JSON.stringify({ decision: { inputs: ['claim'], choices: { claim: ['是否索赔 <x>', { no: '无人', yes: '有人' }] }, scenes: ['claim=yes'], notes: [['claim=no', '每人奖 1']] } });
  const scene = JSON.stringify([['开庭', [['DM 念 · 法官', '开庭']]]]);
  const row = ['院长|5|还有人追究吗？|收选择|私账|账清', scene, reference].join('|');
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /是否索赔 &lt;x&gt;<select data-run-choice="claim">/);
  assert.match(html, /<option value="yes">有人<\/option>/);
  assert.match(html, /data-run-branch="claim=no" hidden>每人奖/);
  assert.match(html, /md-run-scene" data-run-branch="claim=yes" hidden/);
  assert.doesNotMatch(html, /data-run-cheat-toggle/);
});

test('带本配置开本小抄后，生成独立入口、顶栏分支按钮与单步直达条并转义', () => {
  const ref0 = JSON.stringify({
    cheatSheet: {
      title: '开本小抄 <测试>',
      subtitle: '逐级解锁防剧透',
      groups: [{ id: 'g1', label: '核心真相' }, { id: 'qa', label: '防杠' }],
      roles: ['甲', '乙'],
      items: [
        { id: 't1', group: 'g1', title: '第一案', roles: ['甲'], holders: ['甲：《卷宗》'], steps: ['轻推', '兜底'], answer: '底牌' },
        { id: 'q1', group: 'qa', kind: 'qa', title: '防杠一', steps: ['口径'] },
      ],
    },
    cheatIds: ['t1'],
  });
  const ref1 = JSON.stringify({ cheatIds: ['t1', 'q1'] });
  const row0 = ['开场|0|欢迎|发本|角色本|齐了|', ref0].join('|');
  const row1 = ['复盘|10|盘案|引导|白板|盘清|', ref1].join('|');
  const html = renderMarkdown(['```dm-runbook', row0, row1, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /data-run-open-cheat>打开开本小抄 · 1 真相<\/button>/);
  assert.match(html, /data-run-cheat-toggle aria-pressed="false">开本小抄 · 0\/1<\/button>/);
  assert.match(html, /<section class="md-run-cheat" data-run-cheat hidden aria-label="开本小抄 &lt;测试&gt;">/);
  assert.match(html, /data-run-cheat-links="0"[\s\S]*?展开本步全部 \(1\)/);
  assert.match(html, /data-run-cheat-links="1"[\s\S]*?展开本步全部 \(2\)/);
  assert.match(html, /data-run-cheat-footer hidden/);
});

test('带本配置发卡记录板后，生成步骤内发卡面板与查漏抽屉并转义标题', () => {
  const ref = JSON.stringify({
    clueBoard: {
      title: '一轮搜证发卡板 <测试>',
      subtitle: '说准位置才发',
      groups: [
        {
          id: 'p1',
          label: '角色甲',
          cards: [
            { id: 'c1', code: '01', name: '线索一', mode: '报点', trigger: '末页起点' },
            { id: 'c2', code: '02', name: '线索二', mode: '直发', starter: true, court: true },
          ],
        },
        {
          id: 'p2',
          label: '角色乙',
          cards: [
            { id: 'c3', code: '03', name: '线索三', mode: '可埋', exception: 'buried' },
            { id: 'c4', code: '04', name: '线索四', count: 2, mode: '报点' },
          ],
        },
      ],
    },
  });
  const row = ['搜证|0|开始搜证|发卡|调查笔记|齐了|', ref].join('|');
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /<section class="md-run-clue" data-run-clue="0" aria-label="一轮搜证发卡板 &lt;测试&gt;">/);
  assert.match(html, /data-clue-pending-toggle/);
  assert.match(html, /data-clue-tabs/);
  assert.match(html, /data-clue-audit/);
  assert.doesNotMatch(html, /data-clue-search/);
});

test('GFM 表格渲染成真正的 table，而不是一行管道横杠', () => {
  const html = renderMarkdown(
    ['| 文件 | 用途 |', '| --- | --- |', '| 00_对外学习包/ | 可直接转发 |', '| 07_归纳卡片.md | 五维归纳 |'].join('\n'),
  );
  assert.match(html, /<div class="md-table">/);
  assert.match(html, /<th>文件<\/th>/);
  assert.match(html, /<td>00_对外学习包\/<\/td>/);
  assert.equal((html.match(/<tr>/g) ?? []).length, 3, '表头一行 + 数据两行');
  assert.ok(!/\|\s*---/.test(html), '分隔行不该漏进正文');
});

test('表格对齐标记转成 text-align，且列数不齐时补空格子', () => {
  const html = renderMarkdown(['| 左 | 中 | 右 |', '| :-- | :-: | --: |', '| a | b |', '| 1 | 2 | 3 |'].join('\n'));
  assert.match(html, /<th style="text-align:left">左<\/th>/);
  assert.match(html, /<th style="text-align:center">中<\/th>/);
  assert.match(html, /<th style="text-align:right">右<\/th>/);
  assert.match(html, /<td style="text-align:right"><\/td>/, '缺列补空 td，列数不塌');
});

test('转义管道留在单元格里，不当列分隔', () => {
  const html = renderMarkdown(['| 语法 | 说明 |', '| --- | --- |', '| a \\| b | 或 |'].join('\n'));
  assert.match(html, /<td>a \| b<\/td>/);
});

test('表格单元格里的行内语法照常生效', () => {
  const html = renderMarkdown(['| 项 | 备注 |', '| --- | --- |', '| **必看** | `00_读我` |'].join('\n'));
  assert.match(html, /<strong>必看<\/strong>/);
  assert.match(html, /<code>00_读我<\/code>/);
});

test('表格之后的正文不被吞进表格', () => {
  const html = renderMarkdown(['| a | b |', '| --- | --- |', '| 1 | 2 |', '', '表格后的段落'].join('\n'));
  assert.match(html, /<\/table><\/div>/);
  assert.match(html, /<p>表格后的段落<\/p>/);
});

test('frontmatter 整块剥掉，不当正文渲染', () => {
  const html = renderMarkdown(
    ['---', 'id: "247"', 'name: "窗边的女人"', 'players: 6', '---', '', '## 正文标题', '', '正文。'].join('\n'),
  );
  assert.ok(!html.includes('id:'), 'frontmatter 不该出现在正文里');
  assert.ok(!html.includes('players:'), 'frontmatter 不该出现在正文里');
  assert.equal((html.match(/<hr \/>/g) ?? []).length, 0, '分隔线也被一并吃掉');
  assert.match(html, /<h2>正文标题<\/h2>/);
});

test('单个 | 开头的普通行不误判成表格', () => {
  const html = renderMarkdown('| 这只是正文里的一根竖线，没有分隔行');
  assert.ok(!html.includes('md-table'));
  assert.match(html, /<p>/);
});

test('表格里的 HTML 仍然被转义', () => {
  const html = renderMarkdown(['| x | y |', '| --- | --- |', '| <img src=x onerror=1> | ok |'].join('\n'));
  assert.ok(!html.includes('<img src=x'));
  assert.match(html, /&lt;img/);
});

// 白板示意图是 DM 照着手抄到现场白板上的施工图：中文框线一旦折行或被
// 当成表格解析，整张图就废了。渲染器给它单独挂 class，CSS 负责等宽与横滚。
test('whiteboard 代码块单独挂 md-whiteboard class，语言标记不漏进正文', () => {
  const html = renderMarkdown(['```whiteboard', '┌───┐', '└───┘', '```'].join('\n'));
  assert.match(html, /<pre class="md-whiteboard"><code>/);
  assert.match(html, /┌───┐\n└───┘/);
  assert.doesNotMatch(html, />whiteboard</);
  assert.doesNotMatch(html, /```/);
});

test('普通代码块仍是不带 class 的 pre，语言标记同样不渲染', () => {
  const html = renderMarkdown(['```js', 'const x = 1;', '```'].join('\n'));
  assert.match(html, /<pre><code>const x = 1;<\/code><\/pre>/);
  assert.ok(!html.includes('md-whiteboard'));
  assert.ok(!html.includes('>js<'));
});

test('whiteboard 保留缩进与换行，且照样转义 HTML', () => {
  const html = renderMarkdown(
    ['```whiteboard', '  第一行', '    缩进行 <b>粗</b>', '```'].join('\n'),
  );
  assert.match(html, /  第一行\n    缩进行 &lt;b&gt;粗&lt;\/b&gt;/);
  assert.ok(!html.includes('<b>'));
});

test('whiteboard 行尾对齐空格原样保留，画框不会被压歪', () => {
  // 白板图靠「每行显示宽度一致」对齐：ASCII 1 列、汉字 2 列，行尾补空格。
  // 渲染器若做 trim / 合并软换行，右边框就会参差不齐。
  const line = '|  A. 林家血缘（左上）        |  B. 孟德制药（右上）        |';
  const html = renderMarkdown(['```whiteboard', line, '```'].join('\n'));
  assert.ok(html.includes(line), '整行（含行尾空格）必须逐字保留');
  assert.doesNotMatch(html, /<p>/, '围栏内容不该被包成段落');
});

test('whiteboard 里的管道语法不被当成表格', () => {
  const html = renderMarkdown(
    ['```whiteboard', '| a | b |', '| --- | --- |', '```'].join('\n'),
  );
  assert.ok(!html.includes('md-table'), '围栏内的管道只是画框字符，不该生成表格');
  assert.match(html, /\| a \| b \|\n\| --- \| --- \|/);
});

test('白板样式保证等宽、不折行、可横滚，并压得住档案库的 scoped 规则', () => {
  const css = readFileSync(new URL('../src/styles/global.css', import.meta.url), 'utf8');
  assert.match(css, /pre\.md-whiteboard[\s\S]*?white-space:\s*pre/);
  assert.match(css, /pre\.md-whiteboard[\s\S]*?overflow-x:\s*auto/);
  assert.match(css, /pre\.md-whiteboard[\s\S]*?word-break:\s*normal/);
  // scoped 的 .juben-vault-doc-body pre / code 与全局规则同优先级，必须有抬优先级的伴随选择器
  assert.match(css, /\.juben-vault-doc-body pre\.md-whiteboard/);
  assert.match(css, /\.juben-vault-doc-body pre\.md-whiteboard code/);
});


// 关系图同样是多卷共用：分区、层级按钮、图例文字都能由 spec 覆盖
test('关系图沿用默认四区，但允许各卷自定义分区、层级与图例', () => {
  const base = JSON.stringify({
    title: '测试关系图',
    nodes: [{ id: 'a', name: '甲', x: 100, y: 200 }],
    edges: [],
  });
  const defaultHtml = renderMarkdown(['```relation-graph', base, '```'].join('\n'), { whiteboardImages: true });
  assert.match(defaultHtml, /A · 林家主干与旧案人/);
  assert.match(defaultHtml, /data-rg-layer="3"/);
  assert.match(defaultHtml, /viewBox="0 0 1400 790"/);
  assert.match(defaultHtml, /默认全开；点「第一重」起可照着逐层补线/);

  const spec = {
    ...JSON.parse(base),
    zones: [{ id: 'A', x: 24, y: 80, w: 700, h: 430, title: 'A · 吴家大院与六席', note: '六位玩家' }],
    layers: [{ value: 0, label: '开场' }, { value: 1, label: '第三幕' }, { value: 2, label: '第四幕' }],
    viewBox: '0 0 1200 760',
    legend: ['亲缘', '同一人', '纠葛', '冤魂', '师承', '杀害'],
    legendHint: '按这六种线型抄',
    layerTip: '默认全开；点「开场」起逐层补线',
    listPos: { dead: { x: 60, y: 600, cols: 3, gapX: 160, gapY: 30 } },
    textPos: { conclusion: { x: 780, y: 690, dy: 18 } },
    dead: ['蒸羊羔', '荷叶鸡'],
    conclusion: ['四层真相'],
  };
  const html = renderMarkdown(['```relation-graph', JSON.stringify(spec), '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /A · 吴家大院与六席/);
  assert.doesNotMatch(html, /林家主干与旧案人/);
  assert.match(html, /data-rg-layer="2" data-rg-max-layer="2"/);
  assert.match(html, /viewBox="0 0 1200 760"/);
  assert.match(html, /同一人/);
  assert.match(html, /按这六种线型抄/);
  assert.match(html, /点「开场」起逐层补线/);
  assert.match(html, /x="60" y="600"/);
  assert.match(html, /<text x="780" y="690">四层真相<\/text>/);
});

// 三本共用白板卡片：工作区标题不能写死某一本的书名
test('逐笔白板工作区标题通用，不写死《虚拟游戏》', async () => {
  const { renderWhiteboardCards } = await import('../src/scripts/whiteboard-cards.js');
  const svg = Buffer.from('<svg xmlns="http://www.w3.org/2000/svg"></svg>').toString('base64');
  const row = ['① 开场 · 立五列', '玩家分享时', '写五列短词', '官方第 1 张', svg].join('|');
  const html = renderWhiteboardCards([row], 'trace');
  assert.match(html, /<h3>逐笔白板跟画<\/h3>/);
  assert.match(html, /打开逐笔白板 · 1 步/);
  assert.ok(!html.includes('《虚拟游戏》'), '第三卷不能顶着第一卷的书名');
});

// 第 10 字段是本机视频放映位：支持一键全屏，不入库、不上传
test('现场带本第 10 字段优先官网片源，保留全屏与本机兜底', () => {
  const row = ['播视频 1', '5', '订婚宴', '全屏放映', '视频 1', '播完', '', '', '', '视频 1《订婚宴》~约 4:41~v1.mp4；视频 2~约 0:47'].join('|');
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), {
    whiteboardImages: true,
    videoUrl: (key) => `/api/juben/doc/c/d/video/${key}?ticket=T`,
  });
  assert.match(html, /现场视频 · 全屏放映/);
  assert.equal((html.match(/data-run-video-fullscreen/g) ?? []).length, 2);
  assert.equal((html.match(/data-run-video="/g) ?? []).length, 2);
  assert.equal((html.match(/data-run-video-src=/g) ?? []).length, 1, '只有带片源 key 的视频挂官网 URL');
  assert.match(html, /data-run-video-src="\/api\/juben\/doc\/c\/d\/video\/v1\.mp4\?ticket=T"/);
  assert.match(html, /<video controls playsinline preload="metadata" data-run-video-src=/);
  assert.match(html, /视频 1《订婚宴》/);
  assert.match(html, /约 0:47/);
  assert.match(html, /官网片源可直接播放/);
  assert.match(html, /本机视频不入库、不上传/);
});

// 第 11 字段是仅 DM 查看的承前启后串场参考，不混进对玩家说的话
test('现场带本第 11 字段渲染承前启后串场参考', () => {
  const row = ['播视频 1', '5', '订婚宴口播', '全屏放映', '视频 1', '播完', '', '', '', '', '承前：上一步收完账。↵启后：播完点主吵位破冰。'].join('|');
  const html = renderMarkdown(['```dm-runbook', row, '```'].join('\n'), { whiteboardImages: true });
  assert.match(html, /承前启后 · 串场参考/);
  assert.match(html, /仅 DM 查看/);
  assert.match(html, /<p>承前：上一步收完账。<\/p>/);
  assert.match(html, /<p>启后：播完点主吵位破冰。<\/p>/);
  assert.match(html, /<dd>订婚宴口播<\/dd>/);
  assert.ok(!html.includes('现场流程暂时无法显示'));
});
