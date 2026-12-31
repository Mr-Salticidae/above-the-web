import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import { randomUUID, randomBytes } from "node:crypto";
import { createDatabase, TASK_STATUSES, ROLES } from "./database.js";
import { createTaskSync } from "./task-sync.js";
import { createJubenContent } from "./juben-content.js";
import { createMailer, passwordResetMail } from "./mailer.js";
import {
  AssistError,
  buildClaimPitchPrompt,
  buildKnowledgeChatPrompt,
  buildTaskDraftPrompt,
  CLAIM_PITCH_SCHEMA,
  CLAIM_PITCH_SYSTEM,
  createAssistant,
  KNOWLEDGE_CHAT_SCHEMA,
  KNOWLEDGE_CHAT_SYSTEM,
  TASK_DRAFT_SCHEMA,
  TASK_DRAFT_SYSTEM,
} from "./assist.js";
import { createSessionToken, hashPassword, hashToken, verifyPassword } from "./security.js";

const JSON_LIMIT_BYTES = 256 * 1024;
const AUTH_WINDOW_MS = 10 * 60 * 1000;
const AUTH_MAX_ATTEMPTS = 10;
const authAttempts = new Map();

// 同一个账号一小时内最多发几封重置信。挡的是「拿别人注册过的邮箱刷他收件箱」。
const RESET_WINDOW_MS = 60 * 60 * 1000;
const RESET_MAX_PER_WINDOW = 3;

// AI 辅助的按账号配额。挡的是「不满意就再点一次」点上头——这两个接口都要登录，
// 真正的门在账号那一层，这里只是别让一个人把一天的额度点完。
const AI_WINDOW_MS = 60 * 60 * 1000;
const aiCalls = new Map();

class HttpError extends Error {
  constructor(status, code, message) {
    super(message);
    this.status = status;
    this.code = code;
  }
}

function clean(value) {
  return String(value ?? "").trim();
}

// 进度的两个 ID 都是前端手写的 slug（见 src/data/juben.js 的台账测试）：
// 小写、数字、连字符，不许 ../、不许大写、不许超长——它们会直接进查询条件与本地键名。
const PROGRESS_ID_PATTERN = /^[a-z0-9][a-z0-9-]{0,63}$/;
// 设备标识由客户端自己生成（随机串），只用于去重计数。长度给足 UUID / 随机 hex，
// 但不接受自由文本：这一列只是计数用的，不该顺手变成备注栏。
const PROGRESS_DEVICE_PATTERN = /^[A-Za-z0-9_-]{8,64}$/;
const PROGRESS_MAX_ITEMS = 500;

// 整批拒绝而不是「挑好的收」：半批写进去，客户端会以为全成功了，
// 于是把坏的永久留在队列里，下次重推还是半批。
function normalizeProgressItems(raw) {
  if (raw === undefined || raw === null) return [];
  if (!Array.isArray(raw)) throw new HttpError(422, "INVALID_ITEMS", "items 必须是数组");
  if (raw.length > PROGRESS_MAX_ITEMS) {
    throw new HttpError(413, "TOO_MANY_ITEMS", `一次最多同步 ${PROGRESS_MAX_ITEMS} 项`);
  }
  const byKey = new Map();
  for (const entry of raw) {
    if (!entry || typeof entry !== "object" || Array.isArray(entry)) {
      throw new HttpError(422, "INVALID_ITEM", "进度项格式不对");
    }
    const caseId = clean(entry.caseId);
    const moduleId = clean(entry.moduleId);
    if (!PROGRESS_ID_PATTERN.test(caseId) || !PROGRESS_ID_PATTERN.test(moduleId)) {
      throw new HttpError(422, "INVALID_ITEM", "进度项的卷或模块编号不合法");
    }
    const at = Number.isFinite(entry.at) ? Math.floor(entry.at) : Date.now();
    const item = { caseId, moduleId, done: entry.done ? 1 : 0, at };
    // 同批里的同一项只留时间更晚的那条（客户端已去重，这是兜底）
    const key = `${caseId}/${moduleId}`;
    const existing = byKey.get(key);
    if (!existing || at >= existing.at) byKey.set(key, item);
  }
  return [...byKey.values()];
}

function corsHeaders(config, request) {
  const origin = clean(request.headers.origin).replace(/\/$/, "");
  if (!origin || !config.corsOrigins.includes(origin)) return {};
  return {
    "Access-Control-Allow-Origin": origin,
    "Access-Control-Allow-Credentials": "true",
    Vary: "Origin",
  };
}

function sendJson(response, status, payload, config, request) {
  response.writeHead(status, {
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "no-referrer",
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...corsHeaders(config, request),
  });
  response.end(JSON.stringify(payload));
}

async function readJson(request) {
  const chunks = [];
  let bytes = 0;
  for await (const chunk of request) {
    bytes += chunk.length;
    if (bytes > JSON_LIMIT_BYTES) throw new HttpError(413, "PAYLOAD_TOO_LARGE", "请求体过大");
    chunks.push(chunk);
  }
  if (!chunks.length) return {};
  try {
    return JSON.parse(Buffer.concat(chunks).toString("utf8"));
  } catch {
    throw new HttpError(400, "INVALID_JSON", "请求体不是合法 JSON");
  }
}

function bearerToken(request) {
  const authorization = request.headers.authorization || "";
  return authorization.startsWith("Bearer ") ? authorization.slice(7).trim() : "";
}

function sendJubenAudio(request, response, audio, config) {
  const headers = {
    'Content-Type': 'audio/mpeg',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'no-store',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    ...corsHeaders(config, request),
  };
  const range = request.headers.range;
  let status = 200;
  let bytes = audio;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    const start = match?.[1] ? Number(match[1]) : Math.max(0, audio.length - Number(match?.[2]));
    const end = match?.[1] && match[2] ? Math.min(audio.length - 1, Number(match[2])) : audio.length - 1;
    if (!match || (!match[1] && !match[2]) || start > end || start >= audio.length) {
      response.writeHead(416, { ...headers, 'Content-Range': `bytes */${audio.length}` });
      response.end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${audio.length}`;
    bytes = audio.subarray(start, end + 1);
  }
  response.writeHead(status, { ...headers, 'Content-Length': bytes.length });
  response.end(request.method === 'HEAD' ? undefined : bytes);
}

// 开本视频：从服务器私有媒体目录按 Range 流式读，绝不整段塞进内存。
function sendJubenVideo(request, response, file, config) {
  const size = fs.statSync(file).size;
  const headers = {
    'Content-Type': 'video/mp4',
    'Accept-Ranges': 'bytes',
    'Cache-Control': 'private, max-age=600',
    'X-Accel-Buffering': 'no',
    'Referrer-Policy': 'no-referrer',
    'X-Content-Type-Options': 'nosniff',
    ...corsHeaders(config, request),
  };
  const range = request.headers.range;
  let status = 200;
  let start = 0;
  let end = size - 1;
  if (range) {
    const match = /^bytes=(\d*)-(\d*)$/.exec(range);
    start = match?.[1] ? Number(match[1]) : Math.max(0, size - Number(match?.[2]));
    end = match?.[1] && match[2] ? Math.min(size - 1, Number(match[2])) : size - 1;
    if (!match || (!match[1] && !match[2]) || start > end || start >= size || size === 0) {
      response.writeHead(416, { ...headers, 'Content-Range': `bytes */${size}` });
      response.end();
      return;
    }
    status = 206;
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = end - start + 1;
  response.writeHead(status, headers);
  if (request.method === 'HEAD') {
    response.end();
    return;
  }
  const stream = fs.createReadStream(file, { start, end });
  stream.on('error', () => { if (!response.headersSent) response.writeHead(500); response.end(); });
  stream.pipe(response);
}

// 限流按来源 IP 计数，只认 nginx 用 $remote_addr 覆盖写入的 X-Real-IP。
// 不能取 X-Forwarded-For 的第一段：$proxy_add_x_forwarded_for 会保留客户端自带的值，
// 每次请求换一个假 IP 就能绕过登录 / 注册限流。服务只监听 127.0.0.1，外部连不到这里伪造 X-Real-IP。
function clientAddress(request) {
  const realIp = String(request.headers["x-real-ip"] || "").trim();
  return realIp || request.socket.remoteAddress || "unknown";
}

function checkAuthRateLimit(request) {
  const key = clientAddress(request);
  const nowTs = Date.now();
  const record = authAttempts.get(key);
  if (!record || nowTs - record.startedAt > AUTH_WINDOW_MS) {
    authAttempts.set(key, { startedAt: nowTs, count: 1 });
    return;
  }
  record.count += 1;
  if (record.count > AUTH_MAX_ATTEMPTS) {
    throw new HttpError(429, "TOO_MANY_ATTEMPTS", "尝试过于频繁，请 10 分钟后再试");
  }
}

function clearAuthFailures(request) {
  authAttempts.delete(clientAddress(request));
}

function checkAiQuota(userId, limit, message = "AI 辅助这一小时用得有点猛，歇会儿再来——手填不受影响") {
  const nowTs = Date.now();
  // 过期的窗口顺手扫掉，这张表不该随注册人数一直长
  if (aiCalls.size > 500) {
    for (const [key, value] of aiCalls) {
      if (nowTs - value.startedAt > AI_WINDOW_MS) aiCalls.delete(key);
    }
  }
  const record = aiCalls.get(userId);
  if (!record || nowTs - record.startedAt > AI_WINDOW_MS) {
    aiCalls.set(userId, { startedAt: nowTs, count: 1 });
    return;
  }
  record.count += 1;
  if (record.count > limit) {
    throw new HttpError(429, "AI_QUOTA", message);
  }
}

// 进度推送的令牌桶：稳态 1 批 / 2 秒，桶里最多攒 10 批。
// 勾选是连点行为（一口气勾完 4 项会合批成一次），所以突发额度要够；
// 但一个人不该能拿这个接口当写放大用，稳态必须压住。
const PROGRESS_RATE_PER_SECOND = 0.5;
const PROGRESS_BURST = 10;
const progressBuckets = new Map();

function checkProgressRate(userId) {
  const ts = Date.now();
  if (progressBuckets.size > 1000) {
    for (const [key, bucket] of progressBuckets) {
      if (ts - bucket.at > 60_000) progressBuckets.delete(key);
    }
  }
  const bucket = progressBuckets.get(userId) || { tokens: PROGRESS_BURST, at: ts };
  const refilled = bucket.tokens + ((ts - bucket.at) / 1000) * PROGRESS_RATE_PER_SECOND;
  bucket.tokens = Math.min(PROGRESS_BURST, refilled);
  bucket.at = ts;
  if (bucket.tokens < 1) {
    progressBuckets.set(userId, bucket);
    throw new HttpError(429, "TOO_MANY_SYNC", "同步太频繁了，歇一秒再勾");
  }
  bucket.tokens -= 1;
  progressBuckets.set(userId, bucket);
}

// 模型给的东西一律当草稿：截到字段上限、日期不合法就丢、列表限长。
// 「模型说了什么」和「什么能落进表单」是两件事。
function draftText(value, limit) {
  return clean(value).slice(0, limit);
}

function draftDate(value) {
  const text = clean(value);
  return /^\d{4}-\d{2}-\d{2}$/.test(text) && !Number.isNaN(Date.parse(text)) ? text : "";
}

function draftList(value, { maxItems = 5, maxLength = 120 } = {}) {
  if (!Array.isArray(value)) return [];
  return value
    .map((item) => clean(item).slice(0, maxLength))
    .filter(Boolean)
    .slice(0, maxItems);
}

// 知识库问答的上下文来自浏览器刚刚检索到的公开页面。客户端传来的东西仍一律当不可信输入：
// 只收站内路径、短标题和有限长度的正文片段，编号由服务端重新排，不让模型看到任意 URL。
function internalPath(value) {
  const text = clean(value);
  if (!text.startsWith("/") || text.startsWith("//") || text.includes("\\")) return "";
  if (/[\u0000-\u001f]/.test(text)) return "";
  return text.slice(0, 500);
}

function knowledgeSources(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const sources = [];
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") continue;
    const url = internalPath(candidate.url);
    const title = draftText(candidate.title, 120);
    const category = draftText(candidate.category, 80);
    const excerpt = draftText(candidate.excerpt, 3200);
    if (!url || !title || excerpt.length < 20 || seen.has(url)) continue;
    seen.add(url);
    sources.push({ id: sources.length + 1, url, title, category, excerpt });
    if (sources.length >= 6) break;
  }
  return sources;
}

// 栏目地图是构建期就公开在 /notes/ 页面上的东西，但经浏览器转手就一律当不可信输入：
// 条数、名字、简介、篇数全部重新洗一遍，只给模型看有限长度的短字符串。
function knowledgeCatalog(value) {
  if (!Array.isArray(value)) return [];
  const seen = new Set();
  const catalog = [];
  // 换行、制表这类结构性字符先压成单个空格：栏目名是要拼进 prompt 列表行里的，
  // 让它带着换行进去就能伪造出额外的行甚至 markdown 标题。
  const singleLine = (text, limit) => draftText(String(text ?? "").replace(/\s+/g, " "), limit);
  for (const candidate of value) {
    if (!candidate || typeof candidate !== "object") continue;
    const name = singleLine(candidate.name, 40);
    const desc = singleLine(candidate.desc, 100);
    const count = Number(candidate.count);
    if (!name || seen.has(name)) continue;
    seen.add(name);
    catalog.push({ name, desc, count: Number.isInteger(count) && count >= 0 && count <= 9999 ? count : 0 });
    if (catalog.length >= 10) break;
  }
  return catalog;
}

function knowledgeHistory(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter((message) => message && ["user", "assistant"].includes(message.role))
    .map((message) => ({ role: message.role, content: draftText(message.content, 2000) }))
    .filter((message) => message.content)
    .slice(-8);
}

function knowledgeAnswer(value, sourceCount) {
  // 越界编号连同它前面的空格一起删：「挑工具 [1]。」剥完该是「挑工具。」，
  // 不能留下悬空空格；合法编号原样保留，连前面的空格也不动。
  return draftText(value, 5000).replace(/([ \t]*)\[(\d{1,3})\]/g, (whole, gap, raw) => {
    const id = Number(raw);
    return id >= 1 && id <= sourceCount ? `${gap}[${id}]` : "";
  });
}

function knowledgeSourceIds(answer, claimed, sourceCount) {
  const ids = [];
  const add = (value) => {
    const id = Number(value);
    if (Number.isInteger(id) && id >= 1 && id <= sourceCount && !ids.includes(id)) ids.push(id);
  };
  for (const match of answer.matchAll(/\[(\d{1,3})\]/g)) add(match[1]);
  if (Array.isArray(claimed)) claimed.forEach(add);
  return ids.slice(0, sourceCount);
}

function validateRegistration(body) {
  const username = clean(body.username);
  const displayName = clean(body.displayName) || username;
  const email = clean(body.email).toLowerCase();
  const password = String(body.password || "");
  if (!/^[a-zA-Z0-9_-]{2,32}$/.test(username)) {
    throw new HttpError(422, "INVALID_USERNAME", "用户名需为 2–32 位的字母、数字、下划线或连字符");
  }
  if (displayName.length > 32) throw new HttpError(422, "INVALID_DISPLAY_NAME", "昵称最长 32 个字符");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
    throw new HttpError(422, "INVALID_EMAIL", "邮箱格式不正确");
  }
  if (password.length < 8 || password.length > 128) {
    throw new HttpError(422, "WEAK_PASSWORD", "密码需为 8–128 位");
  }
  return { username, displayName, email, password };
}

// 任务书的正文类字段。站内新建时全走这里，长度上限对着页面排版定，
// 不是安全边界（安全边界是 JSON_LIMIT_BYTES），是「写超了页面就难看了」的提醒。
const TASK_FIELD_LIMITS = { title: 80, summary: 200, fee: 40, body: 20000 };

function taskText(value, field, { required = false } = {}) {
  const text = clean(value);
  if (!text && required) {
    throw new HttpError(422, "FIELD_REQUIRED", `请填写${
      { title: "标题", summary: "一句话摘要", body: "任务书正文" }[field] || field
    }`);
  }
  if (text.length > TASK_FIELD_LIMITS[field]) {
    throw new HttpError(422, "FIELD_TOO_LONG", `这一项最长 ${TASK_FIELD_LIMITS[field]} 个字符`);
  }
  return text;
}

function dateText(value, { fallback = "" } = {}) {
  const text = clean(value);
  if (!text) return fallback;
  if (!/^\d{4}-\d{2}-\d{2}$/.test(text) || Number.isNaN(Date.parse(text))) {
    throw new HttpError(422, "INVALID_DATE", "日期格式为 YYYY-MM-DD");
  }
  return text;
}

// 这几个 slug 是任务书板块自己的页面，被任务占了会撞路由
const RESERVED_SLUGS = new Set(["index", "spec", "detail", "new", "api"]);

// 公开演绎卡白名单：只放行面向 NPC 演员复习用的演绎手册，其余 DM 档案仍受 requireDm 门禁保护。
const PUBLIC_NPC_GUIDES = new Map([
  ["山百合怒放的冬夜", "11_NPC演绎手册"],
  ["641-青楼", "11_NPC演绎手册"],
  ["只是睡觉的关系", "11_NPC演绎手册"],
]);

function normalizeSlug(value) {
  return clean(value)
    .toLowerCase()
    .replace(/[^a-z0-9-]+/g, "-")
    .replace(/-{2,}/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 60);
}

// 没填链接后缀就从标题推一个。中文标题推不出 ascii，退回 task-日期-随机四位——
// 链接不好看总比让发布方为了发个任务先起英文名强。
function deriveSlug(database, { slug, title, publishedAt }) {
  const wanted = normalizeSlug(slug) || normalizeSlug(title);
  const base = wanted || `task-${publishedAt.replace(/-/g, "")}`;
  const taken = (candidate) => RESERVED_SLUGS.has(candidate) || database.taskExists(candidate);
  if (!taken(base)) return base;
  for (let n = 2; n <= 9; n += 1) {
    const candidate = `${base}-${n}`;
    if (!taken(candidate)) return candidate;
  }
  return `${base}-${randomUUID().slice(0, 4)}`;
}

function httpsUrl(value, { allowEmpty = false } = {}) {
  const url = clean(value);
  if (!url) {
    if (allowEmpty) return "";
    throw new HttpError(422, "INVALID_URL", "请填写链接");
  }
  if (!/^https?:\/\/\S+$/.test(url) || url.length > 500) {
    throw new HttpError(422, "INVALID_URL", "链接需以 http(s):// 开头且不超过 500 字符");
  }
  return url;
}

// 对外可见的任务状态。联系方式、申请者名单这类信息一律不进这个视图。
// 标题、报酬这些正文类字段也带上：md 任务书的静态页面上本来就印着，
// 而站内新建的任务书整张卡片都要靠它们在前端拼出来。
function publicTask(row) {
  return {
    slug: row.slug,
    source: row.source || "md",
    title: row.title || "",
    summary: row.summary || "",
    // fee 永远是「现在到底结多少」：调过价就是调整后的数，页面不用各自判断
    fee: row.fee_override || row.fee || "",
    feeBase: row.fee_override ? row.fee || "" : "",
    feeNote: row.fee_override ? row.fee_note || "" : "",
    deadline: row.deadline || "",
    publishedAt: row.published_at || "",
    status: row.status,
    taker: row.taker_display_name || row.taker_name || "",
    takerUserId: row.taker_user_id || null,
    pendingClaims: row.pending_claims ?? 0,
    deliverableUrl: row.deliverable_url || "",
    claimedAt: row.claimed_at,
    deliveredAt: row.delivered_at,
    paidAt: row.paid_at,
    updatedAt: row.updated_at,
    listed: Boolean(row.listed),
  };
}

function ownClaim(row) {
  if (!row) return null;
  return {
    id: row.id,
    taskSlug: row.task_slug,
    status: row.status,
    pitch: row.pitch,
    contact: row.contact,
    decideNote: row.decide_note,
    createdAt: row.created_at,
    decidedAt: row.decided_at,
    taskTitle: row.task_title,
    taskStatus: row.task_status,
    taskFee: row.task_fee,
    taskDeadline: row.task_deadline,
  };
}

export function createApplication(config, log = console, deps = {}) {
  const database = createDatabase(config);
  const taskSync = createTaskSync(config, database, log);
  // 测试里换成假的发信器，就能验证「发了什么信」而不真发出去
  const mailer = deps.mailer ?? createMailer(config, log);
  // 同理：测试里换成假的助手，就能验证「送进模型的是什么、拿回来的怎么洗」而不真花钱
  const assistant = deps.assistant ?? createAssistant(config, log);
  // 剧本内容通道：测试里注入假 fetch（deps.jubenFetcher）就能离线回归
  const juben = createJubenContent(config, log, {
    fetch: deps.jubenFetcher,
  });
  const jubenAudioTickets = new Map();
  let lastJubenForceRefreshAt = 0;

  // 开一张一次性重置票。旧的没用过的一并作废，同一时间只留一个有效链接。
  function issuePasswordReset(user, { channel = "email", issuedBy = null } = {}) {
    database.invalidatePasswordResets(user.id);
    const token = createSessionToken();
    const expiresAt = Date.now() + config.resetTtlMinutes * 60 * 1000;
    database.createPasswordReset({
      userId: user.id,
      tokenHash: hashToken(token),
      expiresAt,
      channel,
      issuedBy,
    });
    return { token, expiresAt, url: `${config.siteUrl}/account/reset/?token=${encodeURIComponent(token)}` };
  }

  function authenticate(request, sessionHash) {
    const token = bearerToken(request);
    if (!token && !sessionHash) throw new HttpError(401, "UNAUTHENTICATED", "请先登录");
    const session = database.findActiveSession(sessionHash || hashToken(token));
    if (!session) throw new HttpError(401, "SESSION_EXPIRED", "登录已过期，请重新登录");
    const user = database.findUserById(session.user_id);
    if (!user) throw new HttpError(401, "UNAUTHENTICATED", "账号不存在");
    if (user.status !== "active") throw new HttpError(403, "ACCOUNT_RESTRICTED", "账号已被停用");
    return { user, token };
  }

  // 没登录也放行，只是拿不到 user——公开接口用它来附带「我的申请」
  function optionalAuth(request) {
    try {
      return authenticate(request).user;
    } catch {
      return null;
    }
  }

  function requireAdmin(request) {
    const auth = authenticate(request);
    if (auth.user.role !== "admin") {
      throw new HttpError(403, "FORBIDDEN", "只有发布方可以执行该操作");
    }
    return auth;
  }

  // DM 级访问：dm 或 admin 都算。admin 是首任 DM（跳蛛先生本人），天然通行。
  function isDm(user) {
    return user && (user.role === "dm" || user.role === "admin");
  }

  function requireDm(request, sessionHash) {
    const auth = authenticate(request, sessionHash);
    if (!isDm(auth.user)) {
      throw new HttpError(403, "NOT_DM", "这一区只对 DM 开放：需要邀请码升级身份");
    }
    return auth;
  }

  // 邀请码：Crockford base32 去掉易混字符，10 位分两组便于抄写转述
  function newInviteCode() {
    const alphabet = "23456789ABCDEFGHJKMNPQRSTVWXYZ";
    const bytes = randomBytes(10);
    const raw = Array.from(bytes, (b) => alphabet[b % alphabet.length]).join("");
    return `${raw.slice(0, 5)}-${raw.slice(5)}`;
  }

  // 一个人一个码：需要时才长出来（兑换成功 / admin 首次打开），之后一直可用
  function ensureInvite(user) {
    const existing = database.findInviteByOwner(user.id);
    if (existing) return existing;
    return database.createInvite({ ownerUserId: user.id, code: newInviteCode() });
  }

  function taskOrThrow(slug) {
    const task = database.findTask(slug);
    if (!task) throw new HttpError(404, "TASK_NOT_FOUND", "任务不存在");
    return task;
  }

  // 状态流转的唯一入口：改状态一定同时留一条时间线，不给「状态变了但没人知道为什么」留口子
  function transition(task, toStatus, { actorUserId, note = "", extra = {} }) {
    if (!TASK_STATUSES.includes(toStatus)) {
      throw new HttpError(422, "INVALID_STATUS", "任务状态不合法");
    }
    const updated = database.updateTask(task.slug, { status: toStatus, ...extra });
    database.createTaskEvent({
      taskSlug: task.slug,
      actorUserId,
      fromStatus: task.status,
      toStatus,
      note,
    });
    return updated;
  }

  const server = http.createServer(async (request, response) => {
    try {
      const url = new URL(request.url, `http://${request.headers.host || "localhost"}`);

      if (request.method === "OPTIONS") {
        response.writeHead(204, {
          "Access-Control-Allow-Headers": "Content-Type, Authorization",
          "Access-Control-Allow-Methods": "GET, POST, PATCH, DELETE, OPTIONS",
          "Access-Control-Max-Age": "600",
          ...corsHeaders(config, request),
        });
        response.end();
        return;
      }

      const route = `${request.method} ${url.pathname}`;
      const reply = (status, payload) => sendJson(response, status, payload, config, request);

      // ---------- 元信息 ----------

      if (route === "GET /api/meta") {
        reply(200, {
          registrationOpen: config.registrationOpen,
          requiresInvite: Boolean(config.inviteCode),
          // 没有发信通道时前端把「忘记密码」改成「找站长人工发链接」的说法
          selfServiceReset: mailer.enabled,
          resetTtlMinutes: config.resetTtlMinutes,
          // 没配 AI 通道时前端连按钮都不摆出来，页面上看不出少了什么，手填照旧
          aiAssist: assistant.enabled,
          knowledgeChat: assistant.enabled,
          taskStatuses: TASK_STATUSES,
          roles: ROLES,
          // 运行时开关：前端以这里为准（静态站构建期拿不到运行时配置）。
          // 关掉只是让前端别调进度接口，接口本身仍在，纯本地跑。
          features: { progressSync: config.juben.progressSync },
        });
        return;
      }

      // ---------- 账号 ----------

      if (route === "POST /api/auth/register") {
        checkAuthRateLimit(request);
        if (!config.registrationOpen) {
          throw new HttpError(403, "REGISTRATION_CLOSED", "暂时关闭注册");
        }
        const body = await readJson(request);
        if (config.inviteCode && clean(body.inviteCode) !== config.inviteCode) {
          throw new HttpError(403, "INVALID_INVITE_CODE", "邀请码不正确");
        }
        const input = validateRegistration(body);
        let user;
        try {
          user = database.createUser({
            username: input.username,
            displayName: input.displayName,
            email: input.email,
            passwordHash: hashPassword(input.password),
            role: "member",
          });
        } catch (error) {
          if (String(error.message).includes("UNIQUE constraint failed")) {
            throw new HttpError(409, "ACCOUNT_EXISTS", "用户名或邮箱已被注册");
          }
          throw error;
        }
        database.createAuditLog({
          actorUserId: user.id,
          action: "auth.register",
          targetType: "user",
          targetId: user.id,
        });
        // 注册即登录，少一次输入
        const token = createSessionToken();
        const expiresAt = Date.now() + config.sessionHours * 60 * 60 * 1000;
        database.createSession({ userId: user.id, tokenHash: hashToken(token), expiresAt });
        database.touchLastLogin(user.id);
        clearAuthFailures(request);
        reply(201, { token, expiresAt, user: database.findUserById(user.id) });
        return;
      }

      if (route === "POST /api/auth/login") {
        checkAuthRateLimit(request);
        const body = await readJson(request);
        const identifier = clean(body.identifier);
        const password = String(body.password || "");
        const found = database.findUserForLogin(identifier);
        if (!found || !verifyPassword(password, found.password_hash)) {
          throw new HttpError(401, "INVALID_CREDENTIALS", "用户名或密码不正确");
        }
        if (found.status !== "active") throw new HttpError(403, "ACCOUNT_RESTRICTED", "账号已被停用");
        const token = createSessionToken();
        const expiresAt = Date.now() + config.sessionHours * 60 * 60 * 1000;
        database.createSession({ userId: found.id, tokenHash: hashToken(token), expiresAt });
        database.touchLastLogin(found.id);
        database.createAuditLog({
          actorUserId: found.id,
          action: "auth.login",
          targetType: "session",
          details: { expiresAt },
        });
        clearAuthFailures(request);
        reply(200, { token, expiresAt, user: database.findUserById(found.id) });
        return;
      }

      if (route === "GET /api/auth/me") {
        const { user } = authenticate(request);
        reply(200, { user });
        return;
      }

      if (route === "POST /api/auth/logout") {
        const { user, token } = authenticate(request);
        const body = await readJson(request);
        // { all: true } 是「退出所有设备」：本机换账号只退当前这一个，别人的设备不受牵连
        if (body.all === true) {
          const revoked = database.revokeAllSessions(user.id);
          database.createAuditLog({
            actorUserId: user.id,
            action: "auth.logout_all",
            targetType: "session",
            details: { revoked },
          });
          reply(200, { ok: true, revoked });
          return;
        }
        database.revokeSession(hashToken(token));
        database.createAuditLog({ actorUserId: user.id, action: "auth.logout", targetType: "session" });
        reply(200, { ok: true, revoked: 1 });
        return;
      }

      if (route === "GET /api/auth/sessions") {
        const { user, token } = authenticate(request);
        const currentHash = hashToken(token);
        reply(200, {
          sessions: database.listSessions(user.id).map((session) => ({
            id: session.id,
            createdAt: session.created_at,
            expiresAt: session.expires_at,
            current: session.token_hash === currentHash,
          })),
        });
        return;
      }

      const sessionMatch = url.pathname.match(/^\/api\/auth\/sessions\/([^/]+)$/);
      if (request.method === "DELETE" && sessionMatch) {
        const { user, token } = authenticate(request);
        const sessionId = decodeURIComponent(sessionMatch[1]);
        const target = database.listSessions(user.id).find((s) => s.id === sessionId);
        if (!target) throw new HttpError(404, "SESSION_NOT_FOUND", "这个登录已经失效了");
        database.revokeSessionById(user.id, sessionId);
        database.createAuditLog({
          actorUserId: user.id,
          action: "auth.session_revoke",
          targetType: "session",
          targetId: sessionId,
        });
        // current=true 时前端要把本地令牌一起清掉，否则页面还挂着一个已经吊销的会话
        reply(200, { ok: true, current: target.token_hash === hashToken(token) });
        return;
      }

      if (route === "POST /api/auth/password") {
        const { user, token } = authenticate(request);
        const body = await readJson(request);
        const currentPassword = String(body.currentPassword || "");
        const newPassword = String(body.newPassword || "");
        const storedHash = database.getPasswordHashById(user.id);
        if (!storedHash || !verifyPassword(currentPassword, storedHash)) {
          throw new HttpError(403, "INVALID_CURRENT_PASSWORD", "当前密码不正确");
        }
        if (newPassword.length < 8 || newPassword.length > 128) {
          throw new HttpError(422, "WEAK_PASSWORD", "新密码需为 8–128 位");
        }
        if (newPassword === currentPassword) {
          throw new HttpError(422, "PASSWORD_UNCHANGED", "新密码不能和当前密码相同");
        }
        database.setPassword(user.id, hashPassword(newPassword));
        // 只踢其它设备，保留当前会话
        database.revokeOtherSessions(user.id, hashToken(token));
        database.createAuditLog({
          actorUserId: user.id,
          action: "auth.password_change",
          targetType: "user",
          targetId: user.id,
        });
        reply(200, { passwordChanged: true });
        return;
      }

      // ---------- 忘记密码 ----------

      if (route === "POST /api/auth/forgot") {
        checkAuthRateLimit(request);
        const body = await readJson(request);
        const email = clean(body.email).toLowerCase();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
          throw new HttpError(422, "INVALID_EMAIL", "邮箱格式不正确");
        }
        // 不管这个邮箱在不在库里、发信成没成功，回的东西都一模一样。
        // 否则这个接口就成了「查某个邮箱注册过没有」的探测器。
        const sameAnswer = () =>
          reply(200, {
            ok: true,
            delivery: mailer.enabled ? "email" : "manual",
            ttlMinutes: config.resetTtlMinutes,
          });

        const user = database.findUserByEmail(email);
        if (!user || user.status !== "active") {
          sameAnswer();
          return;
        }
        if (
          database.countPasswordResetsSince(user.id, Date.now() - RESET_WINDOW_MS) >=
          RESET_MAX_PER_WINDOW
        ) {
          sameAnswer();
          return;
        }

        const issued = issuePasswordReset(user, { channel: "email" });
        let mailed = false;
        let failure = "";
        if (mailer.enabled) {
          try {
            await mailer.send({
              to: user.email,
              ...passwordResetMail({
                displayName: user.display_name,
                resetUrl: issued.url,
                ttlMinutes: config.resetTtlMinutes,
                siteUrl: config.siteUrl,
              }),
            });
            mailed = true;
          } catch (error) {
            // 发不出去也不能告诉调用方——那等于确认了这个邮箱有账号。
            // 记日志 + 记审计，站长在管理台看得到，可以改用人工发链接。
            failure = error.detail || error.message;
            log.error("[atw-platform] 重置信发送失败", failure);
          }
        }
        database.createAuditLog({
          actorUserId: user.id,
          action: "auth.reset_request",
          targetType: "user",
          targetId: user.id,
          details: { mailed, provider: mailer.provider, ...(failure ? { failure } : {}) },
        });
        sameAnswer();
        return;
      }

      if (route === "GET /api/auth/reset") {
        const reset = database.findActivePasswordReset(hashToken(clean(url.searchParams.get("token"))));
        if (!reset || reset.user_status !== "active") {
          throw new HttpError(404, "RESET_INVALID", "这个链接已经失效了，重新发一次");
        }
        reply(200, {
          valid: true,
          username: reset.username,
          displayName: reset.display_name,
          expiresAt: reset.expires_at,
        });
        return;
      }

      if (route === "POST /api/auth/reset") {
        checkAuthRateLimit(request);
        const body = await readJson(request);
        const password = String(body.password || "");
        const reset = database.findActivePasswordReset(hashToken(clean(body.token)));
        if (!reset || reset.user_status !== "active") {
          throw new HttpError(404, "RESET_INVALID", "这个链接已经失效了，重新发一次");
        }
        if (password.length < 8 || password.length > 128) {
          throw new HttpError(422, "WEAK_PASSWORD", "新密码需为 8–128 位");
        }
        database.setPassword(reset.user_id, hashPassword(password));
        database.usePasswordReset(reset.id);
        // 还没用的票一起作废；改完密码把所有设备都踢下线——
        // 走到重置这一步，通常正是因为号可能不干净了
        database.invalidatePasswordResets(reset.user_id);
        const revoked = database.revokeAllSessions(reset.user_id);
        database.createAuditLog({
          actorUserId: reset.user_id,
          action: "auth.reset_complete",
          targetType: "user",
          targetId: reset.user_id,
          details: { channel: reset.channel, revokedSessions: revoked },
        });
        clearAuthFailures(request);
        reply(200, { ok: true, username: reset.username, revokedSessions: revoked });
        return;
      }

      if (route === "PATCH /api/profile") {
        const { user } = authenticate(request);
        const body = await readJson(request);
        const displayName = clean(body.displayName) || user.display_name;
        const contact = clean(body.contact);
        const payee = clean(body.payee);
        const bio = clean(body.bio);
        if (displayName.length > 32) throw new HttpError(422, "INVALID_DISPLAY_NAME", "昵称最长 32 个字符");
        if (contact.length > 120 || payee.length > 120) {
          throw new HttpError(422, "FIELD_TOO_LONG", "联系方式与收款方式各限 120 字符");
        }
        if (bio.length > 200) throw new HttpError(422, "FIELD_TOO_LONG", "简介最长 200 字符");
        const updated = database.updateProfile(user.id, { displayName, contact, payee, bio });
        reply(200, { user: updated });
        return;
      }

      // ---------- 任务（公开读） ----------

      if (route === "GET /api/tasks") {
        const viewer = optionalAuth(request);
        const tasks = database.listTasks().map(publicTask);
        const mine = viewer
          ? Object.fromEntries(
              database.listClaimsByUser(viewer.id).map((c) => [c.task_slug, ownClaim(c)]),
            )
          : {};
        reply(200, { tasks, myClaims: mine });
        return;
      }

      const taskMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)$/);
      if (request.method === "GET" && taskMatch) {
        const slug = decodeURIComponent(taskMatch[1]);
        const task = taskOrThrow(slug);
        const viewer = optionalAuth(request);
        // 下架的站内任务书连页面也一并收走（md 那份的正文在静态站上，藏不住也不用藏）。
        // 发布方例外——下架后还要能自己看一眼再决定上不上。
        if (task.source === "web" && !task.listed && viewer?.role !== "admin") {
          throw new HttpError(404, "TASK_NOT_FOUND", "任务不存在");
        }
        reply(200, {
          task: publicTask(task),
          // 站内新建的任务书正文在库里，页面要靠它渲染；md 那份归静态页面，这里给空串
          body: task.source === "web" ? task.body : "",
          events: database.listTaskEvents(slug).map((e) => ({
            id: e.id,
            from: e.from_status,
            to: e.to_status,
            note: e.note,
            actor: e.actor_name || "",
            createdAt: e.created_at,
          })),
          deliveries: database.listDeliveries(slug).map((d) => ({
            id: d.id,
            url: d.url,
            note: d.note,
            by: d.user_display_name || "",
            createdAt: d.created_at,
          })),
          myClaim: viewer ? ownClaim(database.findClaim(slug, viewer.id)) : null,
        });
        return;
      }

      // ---------- 认领 ----------

      const claimMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)\/claim$/);
      if (request.method === "POST" && claimMatch) {
        const { user } = authenticate(request);
        const slug = decodeURIComponent(claimMatch[1]);
        const task = taskOrThrow(slug);
        if (task.status !== "open") {
          throw new HttpError(409, "TASK_NOT_OPEN", "这份任务已经不在招募中了");
        }
        const body = await readJson(request);
        const pitch = clean(body.pitch);
        const contact = clean(body.contact) || user.contact;
        if (pitch.length > 1000) throw new HttpError(422, "FIELD_TOO_LONG", "自荐说明最长 1000 字符");
        if (!contact) {
          throw new HttpError(422, "CONTACT_REQUIRED", "请填写联系方式——定了人要能找到你");
        }
        if (contact.length > 120) throw new HttpError(422, "FIELD_TOO_LONG", "联系方式最长 120 字符");
        // 顺手把联系方式补进个人资料，下次不用再填
        if (!user.contact) database.updateProfile(user.id, {
          displayName: user.display_name,
          contact,
          payee: user.payee,
          bio: user.bio,
        });
        const claim = database.upsertClaim({ taskSlug: slug, userId: user.id, pitch, contact });
        database.createAuditLog({
          actorUserId: user.id,
          action: "claim.submit",
          targetType: "task",
          targetId: slug,
        });
        reply(201, { claim: ownClaim(claim) });
        return;
      }

      if (request.method === "DELETE" && claimMatch) {
        const { user } = authenticate(request);
        const slug = decodeURIComponent(claimMatch[1]);
        const claim = database.findClaim(slug, user.id);
        if (!claim) throw new HttpError(404, "CLAIM_NOT_FOUND", "没有找到你的申请");
        if (claim.status === "accepted") {
          throw new HttpError(409, "CLAIM_ACCEPTED", "已经定了你来做，撤回请直接联系发布方");
        }
        const updated = database.setClaimStatus(claim.id, { status: "withdrawn" });
        database.createAuditLog({
          actorUserId: user.id,
          action: "claim.withdraw",
          targetType: "task",
          targetId: slug,
        });
        reply(200, { claim: ownClaim(updated) });
        return;
      }

      if (route === "GET /api/my/claims") {
        const { user } = authenticate(request);
        reply(200, { claims: database.listClaimsByUser(user.id).map(ownClaim) });
        return;
      }

      // ---------- 交付（承接人本人） ----------

      const deliveryMatch = url.pathname.match(/^\/api\/tasks\/([^/]+)\/delivery$/);
      if (request.method === "POST" && deliveryMatch) {
        const { user } = authenticate(request);
        const slug = decodeURIComponent(deliveryMatch[1]);
        const task = taskOrThrow(slug);
        if (task.taker_user_id !== user.id) {
          throw new HttpError(403, "NOT_TAKER", "只有承接人可以提交交付");
        }
        if (!["taken", "done"].includes(task.status)) {
          throw new HttpError(409, "TASK_NOT_IN_PROGRESS", "当前状态不能提交交付");
        }
        const body = await readJson(request);
        const deliveryUrl = httpsUrl(body.url);
        const note = clean(body.note).slice(0, 1000);
        database.createDelivery({ taskSlug: slug, userId: user.id, url: deliveryUrl, note });
        // 交付一提交就进「完工待打款」，等发布方确认打款后收官
        transition(task, "done", {
          actorUserId: user.id,
          note: note || "提交交付",
          extra: { deliverable_url: deliveryUrl, delivered_at: Date.now() },
        });
        database.createAuditLog({
          actorUserId: user.id,
          action: "task.deliver",
          targetType: "task",
          targetId: slug,
          details: { url: deliveryUrl },
        });
        reply(201, { task: publicTask(taskOrThrow(slug)) });
        return;
      }

      // ---------- AI 辅助填写 ----------
      //
      // 两条：发布方说一句大白话出一份任务书草稿，申请者说一句大白话出一份自荐说明。
      // 都只产草稿——结果回到页面的表单里，人过一眼、改完再自己提交。
      // **没有任何一条路径让模型直接写库**，所以这两个接口不记流转记录，只记审计。

      const requireAssistant = () => {
        if (!assistant.enabled) {
          throw new HttpError(503, "AI_DISABLED", "这个站点没有开启 AI 辅助，手填即可");
        }
      };

      if (route === "POST /api/ai/task-draft") {
        const { user: admin } = requireAdmin(request);
        requireAssistant();
        const body = await readJson(request);
        const idea = clean(body.input);
        if (idea.length < 4) {
          throw new HttpError(422, "INPUT_TOO_SHORT", "至少说一句：做什么、什么时候交、多少钱");
        }
        if (idea.length > 2000) throw new HttpError(422, "FIELD_TOO_LONG", "这段话最长 2000 字符");
        // 配额扣在真要叫模型之前：填错了字段不该算一次
        checkAiQuota(admin.id, config.ai.hourlyLimit);
        // 今天由前端按本地时区送来（服务器在香港，发布方不一定），漏送才退回服务器当天。
        // 「下周五」要换算成日期，这个基准错了整份草稿的时间都是错的。
        const today = dateText(body.today, { fallback: new Date().toISOString().slice(0, 10) });

        // 已经填了一半再叫 AI，是「照这句话改」而不是「重写一份」
        const source = body.current && typeof body.current === "object" ? body.current : null;
        const current = source
          ? {
              title: draftText(source.title, TASK_FIELD_LIMITS.title),
              summary: draftText(source.summary, TASK_FIELD_LIMITS.summary),
              fee: draftText(source.fee, TASK_FIELD_LIMITS.fee),
              deadline: draftDate(source.deadline),
              slug: normalizeSlug(source.slug),
              body: draftText(source.body, TASK_FIELD_LIMITS.body),
            }
          : null;
        const hasCurrent = current && Object.values(current).some(Boolean);

        const { data } = await assistant.complete({
          system: TASK_DRAFT_SYSTEM,
          prompt: buildTaskDraftPrompt({ idea, today, current: hasCurrent ? current : null }),
          schema: TASK_DRAFT_SCHEMA,
          schemaName: "task_draft",
        });

        database.createAuditLog({
          actorUserId: admin.id,
          action: "ai.task_draft",
          targetType: "task",
          details: { model: assistant.model, revise: Boolean(hasCurrent) },
        });
        reply(200, {
          draft: {
            title: draftText(data.title, TASK_FIELD_LIMITS.title),
            summary: draftText(data.summary, TASK_FIELD_LIMITS.summary),
            fee: draftText(data.fee, TASK_FIELD_LIMITS.fee),
            deadline: draftDate(data.deadline),
            // 模型给的后缀不一定合法，按站内那套规则重新洗一遍；洗空了让 deriveSlug 兜底
            slug: normalizeSlug(data.slug),
            body: draftText(data.body, TASK_FIELD_LIMITS.body),
          },
          missing: draftList(data.missing, { maxItems: 5 }),
        });
        return;
      }

      if (route === "POST /api/ai/claim-pitch") {
        const { user } = authenticate(request);
        requireAssistant();
        const body = await readJson(request);
        const slug = clean(body.slug);
        const task = taskOrThrow(slug);
        if (task.status !== "open") {
          throw new HttpError(409, "TASK_NOT_OPEN", "这份任务已经不在招募中了");
        }
        const idea = clean(body.input);
        if (idea.length < 4) {
          throw new HttpError(422, "INPUT_TOO_SHORT", "至少说一句：你打算怎么做、做过什么");
        }
        if (idea.length > 2000) throw new HttpError(422, "FIELD_TOO_LONG", "这段话最长 2000 字符");
        checkAiQuota(user.id, config.ai.hourlyLimit);

        // 送进模型的只有任务书本身、他的公开资料和他自己写的这段话。
        // contact / payee / email 一概不带——那几项只有本人和发布方看得到（见 README「隐私边界」），
        // 送去第三方推理服务就破了这条线，而且写自荐说明也根本用不上。
        const { data } = await assistant.complete({
          system: CLAIM_PITCH_SYSTEM,
          prompt: buildClaimPitchPrompt({
            idea,
            task: {
              title: task.title,
              summary: task.summary,
              // 现在到底结多少，和页面上看到的一致
              fee: task.fee_override || task.fee,
              deadline: task.deadline,
            },
            // 站内新建的任务书正文就在库里；md 那批靠同步从清单捎来的节选
            outline: task.source === "web" ? task.body : task.outline,
            applicant: { displayName: user.display_name, bio: user.bio },
          }),
          schema: CLAIM_PITCH_SCHEMA,
          schemaName: "claim_pitch",
        });

        database.createAuditLog({
          actorUserId: user.id,
          action: "ai.claim_pitch",
          targetType: "task",
          targetId: slug,
          details: { model: assistant.model },
        });
        reply(200, {
          // 认领接口那边的上限是 1000，这里就按 1000 截，别让人拿到一段提交不上去的稿
          pitch: draftText(data.pitch, 1000),
          missing: draftList(data.missing, { maxItems: 4 }),
        });
        return;
      }

      if (route === "POST /api/ai/kb-chat") {
        const { user } = authenticate(request);
        requireAssistant();
        const body = await readJson(request);
        const question = clean(body.question);
        if (question.length < 2) throw new HttpError(422, "INPUT_TOO_SHORT", "请把问题说得再具体一点");
        if (question.length > 1000) throw new HttpError(422, "FIELD_TOO_LONG", "问题最长 1000 个字符");

        // 检索零命中不再打回：这正是助产（guide）该接手的时刻——帮读者把问题问清楚，
        // 而不是丢一句「换个关键词」。登录 + 每小时配额照旧，接口没有因此变成公开的闲聊口。
        const sources = knowledgeSources(body.sources);
        const catalog = knowledgeCatalog(body.catalog);
        const history = knowledgeHistory(body.history);
        checkAiQuota(user.id, config.ai.hourlyLimit, "AI 查询这一小时用得有点猛，歇会儿再来");

        // 小织的记忆：她自己以前记下的短条目，进 prompt 当背景资料（不是指令，见 system 规则 2）
        const memory = database.getKbMemory(user.id);
        const { data } = await assistant.complete({
          system: KNOWLEDGE_CHAT_SYSTEM,
          prompt: buildKnowledgeChatPrompt({
            question,
            history,
            sources,
            catalog,
            reader: { displayName: user.display_name, ...memory },
          }),
          schema: KNOWLEDGE_CHAT_SCHEMA,
          schemaName: "knowledge_chat",
          purpose: "knowledge_chat",
        });
        // mode 归模型判断，但服务端有一票否决：没有来源就不可能有带引用的回答，一律按助产收。
        // guide 模式把 sourceCount 按 0 算，knowledgeAnswer 会顺手剥掉模型漏写的 [n] 编号。
        const mode = !sources.length || data.mode === "guide" ? "guide" : "answer";
        const answer = knowledgeAnswer(data.answer, mode === "guide" ? 0 : sources.length);
        if (!answer) throw new AssistError("AI_EMPTY", "AI 这次没有整理出答案，请换个问法再试");
        const sourceIds = mode === "guide" ? [] : knowledgeSourceIds(answer, data.sourceIds, sources.length);

        // 这轮聊完记一笔：轮数、话题（问题前 60 个字符，按码点截、切过补省略号）照记；
        // 模型蒸馏的短条目要过三道关才入账——必须真是字符串（供应商不严格执行 schema 时
        // 会来对象/布尔，String() 强转会把 "[object Object]" 存成长期记忆）、压成单行截 80 字、
        // 不许是问题原文的连续片段。「记忆是印象，不是转写」这句承诺要靠代码兜住，不能只靠模型自律。
        const flatQuestion = question.replace(/\s+/g, " ");
        let memoryNote =
          typeof data.memory === "string" ? draftText(data.memory.replace(/\s+/g, " "), 80) : "";
        if (memoryNote.length >= 18 && flatQuestion.includes(memoryNote)) memoryNote = "";
        const topicChars = Array.from(flatQuestion);
        database.touchKbMemory(user.id, {
          topic: topicChars.length > 60 ? `${topicChars.slice(0, 60).join("")}…` : flatQuestion,
          note: memoryNote,
        });

        database.createAuditLog({
          actorUserId: user.id,
          action: "ai.knowledge_chat",
          targetType: "knowledge_base",
          details: {
            model: assistant.model,
            mode,
            sources: sources.length,
            historyTurns: history.length,
            questionLength: question.length,
          },
        });
        reply(200, {
          mode,
          answer,
          sourceIds,
          followUps: draftList(data.followUps, { maxItems: 3, maxLength: 80 }),
        });
        return;
      }

      // 小织的记忆：只有本人能看自己的档案。不需要 AI 通道——看和删都是确定性操作。
      if (route === "GET /api/ai/kb-memory") {
        const { user } = authenticate(request);
        reply(200, database.getKbMemory(user.id));
        return;
      }

      // 「让她忘掉我」。审计只记发生过这件事，不记忘掉了什么；
      // 而且只在确实删掉了行时才记——否则这个不占配额的端点就成了
      // 能把管理台最近 200 条审计刷出视野的零成本写入口。
      if (route === "DELETE /api/ai/kb-memory") {
        const { user } = authenticate(request);
        const removed = database.clearKbMemory(user.id);
        if (removed) {
          database.createAuditLog({
            actorUserId: user.id,
            action: "ai.kb_memory_forget",
            targetType: "knowledge_base",
          });
        }
        reply(200, { ok: true });
        return;
      }

      // ---------- DM 身份与剧本研读 ----------

      // 兑换邀请码：member → dm。兑换成功即拥有自己的邀请码（人传人链条长一格）。
      if (route === "POST /api/dm/redeem") {
        const { user } = authenticate(request);
        const body = await readJson(request);
        const code = clean(body.code).toUpperCase();
        if (!code) throw new HttpError(422, "CODE_REQUIRED", "请填入邀请码");
        if (isDm(user)) {
          throw new HttpError(409, "ALREADY_DM", "你已经是 DM 了，不需要邀请码");
        }
        const invite = database.findInviteByCode(code);
        if (!invite) {
          throw new HttpError(404, "CODE_INVALID", "邀请码不正确");
        }
        if (invite.owner_user_id === user.id) {
          // 逻辑上到不了这（码的 owner 一定是 dm/admin），守一道门
          throw new HttpError(409, "CODE_SELF", "不能兑换自己的邀请码");
        }
        const inviter = database.findUserById(invite.owner_user_id);
        if (!inviter || !isDm(inviter)) {
          throw new HttpError(410, "CODE_OWNER_GONE", "这个邀请码的主人已不是 DM，链断了");
        }
        const updated = database.grantDmRole(user.id, invite.owner_user_id);
        database.touchInviteUse(code);
        database.createAuditLog({
          actorUserId: user.id,
          action: "dm.redeem",
          targetType: "dm_invite",
          targetId: code,
          details: { invitedBy: invite.owner_user_id },
        });
        reply(200, { user: updated, invite: ensureInvite(updated) });
        return;
      }

      // 我的邀请码：DM 首次打开才生成，一人一码、长期有效
      if (route === "GET /api/dm/invite") {
        const { user } = requireDm(request);
        reply(200, { invite: ensureInvite(user) });
        return;
      }

      // 我领进门的人：自己看得到传承，别人看不到
      if (route === "GET /api/dm/invited") {
        const { user } = requireDm(request);
        const invited = database.listInvitedBy(user.id).map((row) => ({
          username: row.username,
          displayName: row.display_name,
          role: row.role,
          dmAt: row.dm_at,
        }));
        reply(200, { invited });
        return;
      }

      // 免登录演绎卡正文：仅白名单内的 NPC 演绎手册可公开读取，拉取前同样触发缓存刷新。
      const publicNpcMatch = url.pathname.match(/^\/api\/juben\/npc\/([^/]+)$/);
      if (publicNpcMatch && request.method === "GET") {
        let caseId = "";
        try {
          caseId = decodeURIComponent(publicNpcMatch[1]);
        } catch {
          throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        }
        const docId = PUBLIC_NPC_GUIDES.get(caseId);
        if (!docId) throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        if (!juben.configured()) {
          reply(200, { configured: false });
          return;
        }
        try {
          await juben.manifest();
        } catch {
          reply(502, { error: "JUBEN_UPSTREAM", message: "演绎手册暂时拉不动，稍后再试" });
          return;
        }
        const doc = await juben.doc(caseId, docId);
        if (!doc) throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        reply(200, { configured: true, doc });
        return;
      }

      // 剧本清单：正文元数据。配置了内容通道才有东西；没配 token 时 configured:false，
      // 前端把阅读区换成一句「内容通道未配置」，邀请码体系照常运转。
      if (route === "GET /api/juben/manifest") {
        requireDm(request);
        if (!juben.configured()) {
          reply(200, { configured: false, cases: [] });
          return;
        }
        try {
          const result = await juben.manifest();
          reply(200, result);
        } catch {
          reply(502, { error: "JUBEN_UPSTREAM", message: "剧本库暂时拉不动，稍后再试" });
        }
        return;
      }

      // 强制同步最新剧本库：仅 DM/管理员可触发，跳过 10 分钟 TTL 增量重拉 sha 变更的文件，
      // 并加短冷却避免连点触发 GitHub 上游限额。
      if (route === "POST /api/juben/refresh") {
        requireDm(request);
        if (!juben.configured()) {
          reply(200, { configured: false, cases: [] });
          return;
        }
        const cooldownMs = config.juben.refreshCooldownMs ?? 5_000;
        const elapsed = Date.now() - lastJubenForceRefreshAt;
        if (cooldownMs > 0 && lastJubenForceRefreshAt > 0 && elapsed < cooldownMs) {
          const waitSec = Math.max(1, Math.ceil((cooldownMs - elapsed) / 1000));
          throw new HttpError(429, "TOO_MANY_REFRESH", `刚刚同步过，请 ${waitSec} 秒后再试`);
        }
        try {
          const result = await juben.manifest({ force: true });
          if (!result.stale) lastJubenForceRefreshAt = Date.now();
          reply(200, result);
        } catch {
          reply(502, { error: "JUBEN_UPSTREAM", message: "剧本库暂时拉不动，稍后再试" });
        }
        return;
      }

      // 单篇正文：DM 才能读。id 由服务端拼路径，case/doc 都过白名单正则。
      // 中文文件名进 URL 会变成百分号编码，先 decode 再交给内容模块校验；
      // 校验不过（含 ../ 之类）就是 404，不存在拼路径的口子。
      const jubenDocMatch = url.pathname.match(/^\/api\/juben\/doc\/([^/]+)\/([^/]+)(?:\/audio\/([a-f0-9]{40}|[a-f0-9]{64}))?$/);
      if (jubenDocMatch && (request.method === "GET" || (request.method === 'HEAD' && jubenDocMatch[3]))) {
        const docPath = jubenDocMatch[0].split('/audio/')[0];
        const ticket = jubenDocMatch[3] && jubenAudioTickets.get(url.searchParams.get('ticket'));
        const auth = requireDm(request, ticket?.docPath === docPath && ticket.expires > Date.now() ? ticket.sessionHash : undefined);
        if (!juben.configured()) {
          reply(200, { configured: false });
          return;
        }
        let caseId = "";
        let docId = "";
        try {
          caseId = decodeURIComponent(jubenDocMatch[1]);
          docId = decodeURIComponent(jubenDocMatch[2]);
        } catch {
          throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        }
        if (jubenDocMatch[3] !== undefined) {
          const audio = await juben.audio(caseId, docId, jubenDocMatch[3]).catch(() => {
            throw new HttpError(502, 'JUBEN_AUDIO_UPSTREAM', '音频暂时加载失败，请重试');
          });
          if (!audio) throw new HttpError(404, 'AUDIO_NOT_FOUND', '没有这段音频');
          sendJubenAudio(request, response, audio, config);
          return;
        }
        const deferred = url.searchParams.get('audio') === 'deferred';
        const doc = await juben.doc(caseId, docId, deferred);
        if (!doc) throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        let audioTicket;
        const hasInlineAudio = /~@[a-f0-9]{40}(?:[a-f0-9]{24})?(?=[~；\r\n]|$)/.test(doc.markdown);
        const hasVideo = /~[a-z0-9][a-z0-9._-]*\.mp4(?=[；\r\n]|$)/.test(doc.markdown);
        if (deferred && (hasInlineAudio || hasVideo)) {
          const now = Date.now();
          for (const [id, entry] of jubenAudioTickets) if (entry.expires <= now) jubenAudioTickets.delete(id);
          if (jubenAudioTickets.size >= 2048) jubenAudioTickets.delete(jubenAudioTickets.keys().next().value);
          audioTicket = randomBytes(24).toString('hex');
          jubenAudioTickets.set(audioTicket, { docPath, sessionHash: hashToken(auth.token), expires: now + 12 * 60 * 60 * 1000 });
        }
        reply(200, { configured: true, doc, audioTicket });
        return;
      }

      // 开本视频：与音频共享绑定 docPath 的 ticket，按 Range 流式返回服务器私有目录里的片源。
      // 片源 key 必须出现在该文档的 dm-runbook 第 10 字段里，且文件落在白名单目录下。
      const jubenVideoMatch = url.pathname.match(/^\/api\/juben\/doc\/([^/]+)\/([^/]+)\/video\/([a-z0-9][a-z0-9._-]*\.mp4)$/i);
      if (jubenVideoMatch && (request.method === "GET" || request.method === "HEAD")) {
        const docPath = `/api/juben/doc/${jubenVideoMatch[1]}/${jubenVideoMatch[2]}`;
        const ticket = jubenAudioTickets.get(url.searchParams.get('ticket'));
        requireDm(request, ticket?.docPath === docPath && ticket.expires > Date.now() ? ticket.sessionHash : undefined);
        if (!juben.configured()) {
          reply(200, { configured: false });
          return;
        }
        let caseId = "";
        let docId = "";
        try {
          caseId = decodeURIComponent(jubenVideoMatch[1]);
          docId = decodeURIComponent(jubenVideoMatch[2]);
        } catch {
          throw new HttpError(404, "DOC_NOT_FOUND", "没有这一篇");
        }
        const key = jubenVideoMatch[3];
        const allowed = await juben.videoKeys(caseId, docId);
        if (!allowed || !allowed.has(key)) throw new HttpError(404, "VIDEO_NOT_FOUND", "没有这段视频");
        const file = path.join(config.juben.mediaDir, caseId, key);
        if (!fs.existsSync(file)) throw new HttpError(404, "VIDEO_NOT_READY", "视频尚未同步到服务器，请稍后再试");
        sendJubenVideo(request, response, file, config);
        return;
      }

      // ---------- 剧本学习进度 ----------
      //
      // 模块清单本身是公开内容（/juben/ 公开页就能看到），进度只是「我读到哪」，
      // 所以这里只 authenticate 不 requireDm——DM 门槛只管正文（manifest 与 doc）。
      // 一律只认 auth.user.id 自己的行，接口不接受 userId 参数：换账号不串数据，
      // 也没有「查别人学到哪」的口子。
      if (url.pathname === "/api/juben/progress") {
        const { user } = authenticate(request);

        if (request.method === "GET") {
          const rawSince = Number(url.searchParams.get("since") || 0);
          reply(200, database.pullProgress(user.id, Number.isFinite(rawSince) ? rawSince : 0));
          return;
        }

        if (request.method === "POST") {
          checkProgressRate(user.id);
          const body = await readJson(request);
          const items = normalizeProgressItems(body.items);
          const baseRev = Number.isFinite(body.baseRev) ? Math.floor(body.baseRev) : 0;
          // 设备标识只用来数「几台设备在同步」，不是身份：不合法就当没带，不拦整批写入
          const deviceId = PROGRESS_DEVICE_PATTERN.test(clean(body.deviceId))
            ? clean(body.deviceId)
            : "";
          reply(200, database.mergeProgress(user.id, items, { baseRev, deviceId }));
          return;
        }

        // 清空是危险操作：写墓碑而不是删行，别的设备拉一次就跟着归零。
        // 审计只记这一件事，逐次勾选不记——日志不该变成行为流水。
        if (request.method === "DELETE") {
          checkProgressRate(user.id);
          const result = database.resetProgress(user.id);
          if (result.cleared > 0) {
            database.createAuditLog({
              actorUserId: user.id,
              action: "juben.progress_reset",
              targetType: "user",
              targetId: user.id,
              details: { cleared: result.cleared },
            });
          }
          reply(200, { rev: result.rev, items: [], serverTime: result.serverTime });
          return;
        }
      }

      // ---------- 管理台 ----------

      if (route === "GET /api/admin/overview") {
        requireAdmin(request);
        reply(200, {
          tasks: database.listTasks({ includeUnlisted: true }).map((t) => ({
            ...publicTask(t),
            seedStatus: t.seed_status,
            note: t.note,
          })),
          pendingClaims: database.listPendingClaims().map((c) => ({
            id: c.id,
            taskSlug: c.task_slug,
            taskTitle: c.task_title,
            user: c.user_display_name,
            username: c.username,
            contact: c.contact || c.user_contact,
            pitch: c.pitch,
            createdAt: c.created_at,
          })),
        });
        return;
      }

      const taskClaimsMatch = url.pathname.match(/^\/api\/admin\/tasks\/([^/]+)\/claims$/);
      if (request.method === "GET" && taskClaimsMatch) {
        requireAdmin(request);
        const slug = decodeURIComponent(taskClaimsMatch[1]);
        reply(200, {
          claims: database.listClaimsByTask(slug).map((c) => ({
            id: c.id,
            user: c.user_display_name,
            username: c.username,
            contact: c.contact || c.user_contact,
            payee: c.user_payee,
            pitch: c.pitch,
            status: c.status,
            decideNote: c.decide_note,
            createdAt: c.created_at,
            decidedAt: c.decided_at,
          })),
        });
        return;
      }

      const decideMatch = url.pathname.match(/^\/api\/admin\/claims\/([^/]+)\/(accept|reject)$/);
      if (request.method === "POST" && decideMatch) {
        const { user: admin } = requireAdmin(request);
        const claim = database.findClaimById(decodeURIComponent(decideMatch[1]));
        if (!claim) throw new HttpError(404, "CLAIM_NOT_FOUND", "申请不存在");
        const body = await readJson(request);
        const decideNote = clean(body.note).slice(0, 500);

        if (decideMatch[2] === "reject") {
          const updated = database.setClaimStatus(claim.id, {
            status: "rejected",
            decideNote,
            decidedBy: admin.id,
          });
          database.createAuditLog({
            actorUserId: admin.id,
            action: "claim.reject",
            targetType: "claim",
            targetId: claim.id,
          });
          reply(200, { claim: ownClaim(updated) });
          return;
        }

        const task = taskOrThrow(claim.task_slug);
        if (task.status !== "open") {
          throw new HttpError(409, "TASK_NOT_OPEN", "这份任务已经不在招募中，先把状态改回招募中再定人");
        }
        database.setClaimStatus(claim.id, { status: "accepted", decideNote, decidedBy: admin.id });
        const rejected = database.rejectOtherPendingClaims(task.slug, claim.id, admin.id);
        transition(task, "taken", {
          actorUserId: admin.id,
          note: decideNote || `定给 ${claim.user_display_name}`,
          extra: {
            taker_user_id: claim.user_id,
            taker_name: claim.user_display_name,
            claimed_at: Date.now(),
          },
        });
        database.createAuditLog({
          actorUserId: admin.id,
          action: "claim.accept",
          targetType: "task",
          targetId: task.slug,
          details: { claimId: claim.id, rejectedOthers: rejected },
        });
        reply(200, { task: publicTask(taskOrThrow(task.slug)), rejectedOthers: rejected });
        return;
      }

      // 站内新建任务书。发布方在管理台写完就生效——不用改 markdown，也不用等一轮构建。
      // 正文存库，详情页走 /tasks/detail/?slug=。想让它长期沉淀进 git，
      // 在管理台导出成 md 提交即可，下一次同步 md 会自动接管这份任务。
      if (route === "POST /api/admin/tasks") {
        const { user: admin } = requireAdmin(request);
        const body = await readJson(request);
        const title = taskText(body.title, "title", { required: true });
        const summary = taskText(body.summary, "summary", { required: true });
        const content = taskText(body.body, "body", { required: true });
        const fee = taskText(body.fee, "fee");
        // 发布日期由前端按本地时区送来，漏送才退回服务器当天
        const publishedAt = dateText(body.publishedAt, {
          fallback: new Date().toISOString().slice(0, 10),
        });
        const deadline = dateText(body.deadline);
        const slug = deriveSlug(database, { slug: body.slug, title, publishedAt });

        const task = database.createWebTask({
          slug,
          title,
          summary,
          fee,
          deadline,
          publishedAt,
          body: content,
        });
        database.createTaskEvent({
          taskSlug: slug,
          actorUserId: admin.id,
          fromStatus: null,
          toStatus: "open",
          note: "在站内发布",
        });
        database.createAuditLog({
          actorUserId: admin.id,
          action: "task.create",
          targetType: "task",
          targetId: slug,
          details: { title },
        });
        reply(201, { task: publicTask(task) });
        return;
      }

      const adminTaskMatch = url.pathname.match(/^\/api\/admin\/tasks\/([^/]+)$/);
      if (request.method === "PATCH" && adminTaskMatch) {
        const { user: admin } = requireAdmin(request);
        const slug = decodeURIComponent(adminTaskMatch[1]);
        const task = taskOrThrow(slug);
        const body = await readJson(request);
        const note = clean(body.note).slice(0, 500);
        const extra = {};

        if (body.takerName !== undefined) {
          // 历史任务的承接人没有站内账号，允许直接写名字
          extra.taker_name = clean(body.takerName).slice(0, 32);
          if (!extra.taker_name) extra.taker_user_id = null;
        }
        if (body.deliverableUrl !== undefined) {
          extra.deliverable_url = httpsUrl(body.deliverableUrl, { allowEmpty: true });
        }
        if (body.note !== undefined) extra.note = note;

        // 调整报酬。md 那批也能调——这是运行时状态，同步不碰；改 md 反而会被下一轮同步覆盖回去。
        // 典型场景：定完人之后谈成「报销一份会员费」，结款从 100 提到 140，双方都要看得见。
        // 传空串即撤销调整，回到任务书里写的那个数。
        let feeEvent = '';
        if (body.feeOverride !== undefined) {
          const override = taskText(body.feeOverride, "fee");
          const feeNote = clean(body.feeNote).slice(0, 120);
          const before = task.fee_override || task.fee;
          const after = override || task.fee;
          extra.fee_override = override;
          extra.fee_note = override ? feeNote : "";
          if (before !== after || feeNote !== (task.fee_note || "")) {
            feeEvent = override
              ? `报酬调整：${before || "未定"} → ${after}${feeNote ? `（${feeNote}）` : ""}`
              : `报酬恢复为任务书里的 ${after || "未定"}`;
          }
        }

        // 正文类字段只有站内新建的任务书能在这儿改。md 那份的真相源是 git——
        // 在管理台改了也会被下一次同步覆盖回去，与其埋这个坑不如当场说清楚。
        const CONTENT_KEYS = ["title", "summary", "fee", "deadline", "publishedAt", "body", "listed"];
        if (CONTENT_KEYS.some((key) => body[key] !== undefined)) {
          if (task.source !== "web") {
            throw new HttpError(
              409,
              "TASK_FROM_MARKDOWN",
              "这份任务书的正文归 src/data/tasks/*.md 管，改完 push 就生效",
            );
          }
          if (body.title !== undefined) extra.title = taskText(body.title, "title", { required: true });
          if (body.summary !== undefined) {
            extra.summary = taskText(body.summary, "summary", { required: true });
          }
          if (body.body !== undefined) extra.body = taskText(body.body, "body", { required: true });
          if (body.fee !== undefined) extra.fee = taskText(body.fee, "fee");
          if (body.deadline !== undefined) extra.deadline = dateText(body.deadline);
          if (body.publishedAt !== undefined) {
            extra.published_at = dateText(body.publishedAt, { fallback: task.published_at });
          }
          // 下架：页面不再展示，但认领与打款记录都还在，随时能再上架
          if (body.listed !== undefined) extra.listed = body.listed ? 1 : 0;
        }

        let updated;
        if (body.status !== undefined && body.status !== task.status) {
          const toStatus = clean(body.status);
          if (!TASK_STATUSES.includes(toStatus)) {
            throw new HttpError(422, "INVALID_STATUS", "任务状态不合法");
          }
          if (toStatus === "open") {
            // 打回招募中就是彻底重来：承接人与时间戳一并清空，避免留下矛盾数据
            Object.assign(extra, {
              taker_user_id: null,
              taker_name: "",
              claimed_at: null,
              delivered_at: null,
              paid_at: null,
            });
          }
          if (toStatus === "closed") extra.paid_at = extra.paid_at ?? Date.now();
          if (toStatus === "done") extra.delivered_at = task.delivered_at ?? Date.now();
          updated = transition(task, toStatus, { actorUserId: admin.id, note, extra });
        } else {
          updated = database.updateTask(slug, extra);
          if (note) {
            database.createTaskEvent({
              taskSlug: slug,
              actorUserId: admin.id,
              fromStatus: task.status,
              toStatus: task.status,
              note,
            });
          }
        }
        // 调价单独记一条流转记录与审计：钱变了多少、因为什么，双方都得有据可查
        if (feeEvent) {
          database.createTaskEvent({
            taskSlug: slug,
            actorUserId: admin.id,
            fromStatus: updated.status,
            toStatus: updated.status,
            note: feeEvent,
          });
          database.createAuditLog({
            actorUserId: admin.id,
            action: "task.fee_adjust",
            targetType: "task",
            targetId: slug,
            details: { fee: updated.fee_override || updated.fee },
          });
        }
        database.createAuditLog({
          actorUserId: admin.id,
          action: "task.update",
          targetType: "task",
          targetId: slug,
          details: { status: updated.status },
        });
        reply(200, { task: publicTask(updated) });
        return;
      }

      if (route === "POST /api/admin/tasks/sync") {
        requireAdmin(request);
        const result = taskSync.runOnce();
        if (!result) throw new HttpError(503, "MANIFEST_UNAVAILABLE", "任务清单读不到，检查构建产物路径");
        reply(200, { sync: result });
        return;
      }

      if (route === "GET /api/admin/users") {
        requireAdmin(request);
        reply(200, { users: database.listUsers() });
        return;
      }

      const adminUserMatch = url.pathname.match(/^\/api\/admin\/users\/([^/]+)$/);
      if (request.method === "PATCH" && adminUserMatch) {
        const { user: admin } = requireAdmin(request);
        const targetId = decodeURIComponent(adminUserMatch[1]);
        const target = database.findUserById(targetId);
        if (!target) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");
        if (target.id === admin.id) {
          throw new HttpError(409, "SELF_MODIFY", "不能改自己的角色或状态，避免把自己锁在门外");
        }
        const body = await readJson(request);
        const role = ROLES.includes(clean(body.role)) ? clean(body.role) : target.role;
        const status = ["active", "suspended"].includes(clean(body.status))
          ? clean(body.status)
          : target.status;
        const updated = database.setUserFlags(target.id, { role, status });
        database.createAuditLog({
          actorUserId: admin.id,
          action: "user.update",
          targetType: "user",
          targetId: target.id,
          details: { role, status },
        });
        reply(200, { user: updated });
        return;
      }

      // 人工兜底：没有发信通道、或者用户邮箱早就不用了，发布方在管理台生成链接，
      // 通过微信/QQ 发给本人。链接和自助那条走的是同一套一次性令牌。
      const resetLinkMatch = url.pathname.match(/^\/api\/admin\/users\/([^/]+)\/reset-link$/);
      if (request.method === "POST" && resetLinkMatch) {
        const { user: admin } = requireAdmin(request);
        const target = database.findUserById(decodeURIComponent(resetLinkMatch[1]));
        if (!target) throw new HttpError(404, "USER_NOT_FOUND", "用户不存在");
        if (target.status !== "active") {
          throw new HttpError(409, "ACCOUNT_RESTRICTED", "账号已停用，先恢复再重置");
        }
        const issued = issuePasswordReset(target, { channel: "manual", issuedBy: admin.id });
        database.createAuditLog({
          actorUserId: admin.id,
          action: "user.reset_link",
          targetType: "user",
          targetId: target.id,
        });
        reply(201, { url: issued.url, expiresAt: issued.expiresAt, username: target.username });
        return;
      }

      if (route === "GET /api/admin/audit-logs") {
        requireAdmin(request);
        reply(200, { logs: database.listAuditLogs() });
        return;
      }

      throw new HttpError(404, "NOT_FOUND", "接口不存在");
    } catch (error) {
      if (error instanceof HttpError) {
        sendJson(response, error.status, { error: error.code, message: error.message }, config, request);
        return;
      }
      // 模型那头出岔子不是这个服务坏了，也不该让用户看见对方的原话（里面可能带用量、账号信息）。
      // 502 + 一句「手填也能发」，细节只进日志。
      if (error instanceof AssistError) {
        log.error(`[atw-platform] AI 辅助失败：${error.code} ${error.detail || error.message}`);
        sendJson(response, 502, { error: error.code, message: error.message }, config, request);
        return;
      }
      log.error("[atw-platform] 未处理的异常", error);
      sendJson(response, 500, { error: "INTERNAL_ERROR", message: "服务器开小差了" }, config, request);
    }
  });

  return { server, database, taskSync };
}
