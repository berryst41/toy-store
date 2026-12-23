// AI 비서 — 구글 계정 여러 개 연결 + 캘린더 + 지메일 + (v0.7) 구글 할 일·드라이브·시트·설문·유튜브·새 문서 (Supabase Edge Function, 프로젝트 couple)
// 비밀값(코드에 없음, Supabase 비밀 설정에만): GOOGLE_CLIENT_ID, GOOGLE_CLIENT_SECRET
// (선택) AI_TOKEN_KEY(32바이트 base64). 없으면 서버 비밀키(service role)에서 잠금 열쇠를 만들어요 — 그 키를 바꾸면 구글 계정을 다시 연결해야 해요.
// 구글 열쇠(refresh token)는 AES-GCM으로 잠가서 ai_google_accounts.token_enc에 두고, 브라우저로는 절대 내보내지 않아요.
import { createClient } from 'npm:@supabase/supabase-js@2.45.4';
import webpush from 'npm:web-push@3.6.7';
import { fcmAccount, sendFcm } from './fcm.ts';

const CORS = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
  'Access-Control-Allow-Methods': 'POST, OPTIONS'
};
const json = (b: unknown, status = 200) => new Response(JSON.stringify(b), { status, headers: { ...CORS, 'Content-Type': 'application/json' } });

const CID = Deno.env.get('GOOGLE_CLIENT_ID') || '';
const CSECRET = Deno.env.get('GOOGLE_CLIENT_SECRET') || '';
const TKEY = Deno.env.get('AI_TOKEN_KEY') || '';
const SB_URL = Deno.env.get('SUPABASE_URL')!;
const SB_ANON = Deno.env.get('SUPABASE_ANON_KEY')!;
const SB_SERVICE = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY')!;
const admin = createClient(SB_URL, SB_SERVICE, { auth: { persistSession: false } });
const TZ = 'Asia/Seoul';

const SCOPES: Record<string, string[]> = {
  // v0.7.3: calendarlist.readonly = 내 캘린더 목록(학교·공유 캘린더 포함)을 알아야 그 일정도 읽을 수 있어요
  calendar: ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.calendarlist.readonly'],
  mail_read: ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.calendarlist.readonly', 'https://www.googleapis.com/auth/gmail.readonly'],
  mail_send: ['https://www.googleapis.com/auth/calendar.events', 'https://www.googleapis.com/auth/calendar.calendarlist.readonly', 'https://www.googleapis.com/auth/gmail.readonly', 'https://www.googleapis.com/auth/gmail.send'],
  // v0.7: 체크하면 위에 더해서 받는 허락 (구글 할 일·드라이브·시트·설문·유튜브·새 문서 만들기)
  extra: ['https://www.googleapis.com/auth/tasks', 'https://www.googleapis.com/auth/drive.readonly', 'https://www.googleapis.com/auth/documents', 'https://www.googleapis.com/auth/spreadsheets', 'https://www.googleapis.com/auth/forms.body.readonly', 'https://www.googleapis.com/auth/forms.responses.readonly'],
  youtube: ['https://www.googleapis.com/auth/youtube.readonly'], // 따로 체크 (구글이 일부 허락과 같이 못 받게 막는 경우가 있어서)
  // v0.10: 지메일 정리(라벨 붙이기·광고 보관). 지우기는 하지 않아요
  tidy: ['https://www.googleapis.com/auth/gmail.modify']
};

/* ---------- 잠그기 / 풀기 ---------- */
const b64 = (u: Uint8Array) => { let s = ''; for (let i = 0; i < u.length; i += 8192) s += String.fromCharCode(...u.subarray(i, i + 8192)); return btoa(s); };
const unb64 = (s: string) => Uint8Array.from(atob(s), c => c.charCodeAt(0));
let keyP: Promise<CryptoKey> | null = null;
const aesKey = () => keyP ??= (async () => crypto.subtle.importKey('raw', TKEY ? unb64(TKEY) : new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(SB_SERVICE + ':ai-google-tokens'))), 'AES-GCM', false, ['encrypt', 'decrypt']))();
async function seal(text: string) {
  const iv = crypto.getRandomValues(new Uint8Array(12));
  const ct = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await aesKey(), new TextEncoder().encode(text)));
  return b64(iv) + '.' + b64(ct);
}
async function open(s: string) {
  const [iv, ct] = s.split('.');
  return new TextDecoder().decode(await crypto.subtle.decrypt({ name: 'AES-GCM', iv: unb64(iv) }, await aesKey(), unb64(ct)));
}

/* ---------- 구글 ---------- */
async function tokenCall(params: Record<string, string>) {
  const r = await fetch('https://oauth2.googleapis.com/token', { method: 'POST', headers: { 'Content-Type': 'application/x-www-form-urlencoded' }, body: new URLSearchParams({ client_id: CID, client_secret: CSECRET, ...params }) });
  const d = await r.json();
  if (!r.ok) throw new Error('google_token: ' + (d.error_description || d.error || r.status));
  return d;
}
type Acct = { id: string; email: string; label: string; color: string; level: string; token_enc: string; is_default: boolean; scopes?: string };
const access = new Map<string, string>();
async function at(a: Acct) {
  if (access.has(a.id)) return access.get(a.id)!;
  const d = await tokenCall({ grant_type: 'refresh_token', refresh_token: await open(a.token_enc) });
  access.set(a.id, d.access_token); return d.access_token as string;
}
async function g(a: Acct, url: string, init: RequestInit = {}) {
  const r = await fetch(url, { ...init, headers: { ...(init.headers || {}), Authorization: 'Bearer ' + await at(a), 'Content-Type': 'application/json' } });
  if (r.status === 204) return {};
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(`google ${r.status}: ${d.error?.message || ''}`.slice(0, 200));
  return d;
}
const has = (a: Acct, sc: string) => (a.scopes || '').split(' ').some(x => x === 'https://www.googleapis.com/auth/' + sc);
const caps = (a: Acct) => ({ tasks: has(a, 'tasks'), drive: has(a, 'drive.readonly'), make: has(a, 'documents'), sheets: has(a, 'spreadsheets'), forms: has(a, 'forms.responses.readonly'), youtube: has(a, 'youtube.readonly'), allcal: has(a, 'calendar.calendarlist.readonly'), tidy: has(a, 'gmail.modify') });
type Cap = keyof ReturnType<typeof caps>;
const pub = (a: Acct) => ({ id: a.id, email: a.email, label: a.label, color: a.color, level: a.level, is_default: a.is_default, caps: caps(a) });
const canMail = (a: Acct) => a.level === 'mail_read' || a.level === 'mail_send';

/* ---------- 구글 할 일 (Tasks) ---------- */
const TK = 'https://tasks.googleapis.com/tasks/v1/lists/@default/tasks';
async function taskList(a: Acct) {
  const d = await g(a, TK + '?' + new URLSearchParams({ showCompleted: 'false', showHidden: 'false', maxResults: '100' }));
  return (d.items || []).filter((t: any) => t.title).map((t: any) => ({ id: t.id, account: a.id, label: a.label || a.email, color: a.color, title: t.title, due: (t.due || '').slice(0, 10), notes: (t.notes || '').slice(0, 200) }));
}
async function taskAdd(a: Acct, title: string, due: string) {
  const body: any = { title: String(title || '').slice(0, 200) };
  if (/^\d{4}-\d{2}-\d{2}$/.test(due || '')) body.due = due + 'T00:00:00.000Z';
  const t = await g(a, TK, { method: 'POST', body: JSON.stringify(body) });
  const back = await g(a, `${TK}/${encodeURIComponent(t.id)}`).catch(() => null);
  return { id: t.id, verified: !!back && back.title === body.title };
}
async function taskDone(a: Acct, id: string) {
  await g(a, `${TK}/${encodeURIComponent(id)}`, { method: 'PATCH', body: JSON.stringify({ status: 'completed' }) });
  const back = await g(a, `${TK}/${encodeURIComponent(id)}`).catch(() => null);
  return { verified: back?.status === 'completed' };
}

/* ---------- 드라이브·문서·시트·설문·유튜브 ---------- */
const KIND: Record<string, string> = { 'application/vnd.google-apps.document': '문서', 'application/vnd.google-apps.spreadsheet': '시트', 'application/vnd.google-apps.presentation': '슬라이드', 'application/vnd.google-apps.form': '설문', 'application/vnd.google-apps.folder': '폴더', 'application/pdf': 'PDF' };
const fileId = (s: string) => (String(s || '').match(/\/d\/([\w-]{20,})/) || [])[1] || (String(s || '').match(/[?&]id=([\w-]{20,})/) || [])[1] || String(s || '').trim();
async function gText(a: Acct, url: string) {
  const r = await fetch(url, { headers: { Authorization: 'Bearer ' + await at(a) } });
  if (!r.ok) throw new Error(`google ${r.status}: ${(await r.text()).slice(0, 150)}`);
  return await r.text();
}
async function driveFind(a: Acct, q: string, max = 8) {
  const w = String(q || '').replace(/\\/g, '\\\\').replace(/'/g, "\\'").trim();
  const p: Record<string, string> = { pageSize: String(max), fields: 'files(id,name,mimeType,modifiedTime,webViewLink)', q: w ? `(name contains '${w}' or fullText contains '${w}') and trashed = false` : 'trashed = false' };
  if (!w) p.orderBy = 'modifiedTime desc';
  const d = await g(a, 'https://www.googleapis.com/drive/v3/files?' + new URLSearchParams(p));
  return (d.files || []).map((x: any) => ({ id: x.id, account: a.id, label: a.label || a.email, name: x.name, kind: KIND[x.mimeType] || '파일', modified: (x.modifiedTime || '').slice(0, 10), link: x.webViewLink || '' }));
}
async function formRead(a: Acct, id: string) {
  const f = await g(a, `https://forms.googleapis.com/v1/forms/${encodeURIComponent(id)}`);
  const qs: [string, string][] = [];
  for (const it of f.items || []) {
    const qid = it.questionItem?.question?.questionId; if (qid) qs.push([qid, it.title || '(질문)']);
    for (const q of it.questionGroupItem?.questions || []) qs.push([q.questionId, `${it.title || ''} - ${q.rowQuestion?.title || ''}`]);
  }
  const r = await g(a, `https://forms.googleapis.com/v1/forms/${encodeURIComponent(id)}/responses?pageSize=1000`);
  const resp = r.responses || [], vals: Record<string, string[]> = {};
  for (const x of resp) for (const [qid, ans] of Object.entries<any>(x.answers || {})) (vals[qid] ??= []).push(...(ans.textAnswers?.answers || []).map((y: any) => String(y.value)));
  let out = `설문 "${f.info?.title || ''}" — 응답 ${resp.length}개\n`;
  for (const [qid, title] of qs) {
    const v = vals[qid] || [], cnt = new Map<string, number>(); v.forEach(x => cnt.set(x, (cnt.get(x) || 0) + 1));
    out += `\n■ ${title} (${v.length}개 답)\n` + (cnt.size <= 15 ? [...cnt].sort((p, q) => q[1] - p[1]).map(([k, n]) => `- ${k}: ${n}명`).join('\n') : v.slice(0, 40).map(x => '- ' + x.slice(0, 200)).join('\n'));
  }
  return out;
}
async function fileRead(a: Acct, raw: string) {
  const id = fileId(raw);
  const f = await g(a, `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}?fields=id,name,mimeType,webViewLink`);
  const m = f.mimeType as string, base = `https://www.googleapis.com/drive/v3/files/${encodeURIComponent(id)}`;
  let text = '';
  if (m === 'application/vnd.google-apps.document' || m === 'application/vnd.google-apps.presentation') text = await gText(a, base + '/export?mimeType=text/plain');
  else if (m === 'application/vnd.google-apps.spreadsheet') {
    if (has(a, 'spreadsheets')) {
      const meta = await g(a, `https://sheets.googleapis.com/v4/spreadsheets/${id}?fields=sheets.properties.title`);
      for (const sh of (meta.sheets || []).slice(0, 5)) {
        const t = sh.properties.title as string;
        const v = await g(a, `https://sheets.googleapis.com/v4/spreadsheets/${id}/values/${encodeURIComponent(`'${t.replace(/'/g, "''")}'!A1:Z300`)}`);
        text += `## 탭: ${t}\n` + (v.values || []).map((r: string[]) => r.join(' | ')).join('\n') + '\n\n';
      }
    } else text = await gText(a, base + '/export?mimeType=text/csv');
  } else if (m === 'application/vnd.google-apps.form') text = has(a, 'forms.responses.readonly') ? await formRead(a, id) : '(설문 결과를 읽는 허락이 없어요)';
  else if (/^text\/|json|csv|xml/.test(m)) text = await gText(a, base + '?alt=media');
  else text = `(이 파일 종류(${KIND[m] || m})는 내용을 읽을 수 없어요. 파일을 받아서 📎로 붙여 주면 읽을 수 있어요)`;
  return { id, name: f.name, kind: KIND[m] || '파일', link: f.webViewLink || '', text: text.slice(0, 15000), cut: text.length > 15000 };
}
const unent = (s: string) => String(s || '').replace(/&#39;/g, "'").replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&');
async function ytFind(a: Acct, q: string) {
  const d = await g(a, 'https://www.googleapis.com/youtube/v3/search?' + new URLSearchParams({ part: 'snippet', q: String(q || '').slice(0, 100), type: 'video', maxResults: '6', regionCode: 'KR', relevanceLanguage: 'ko', safeSearch: 'moderate' }));
  return (d.items || []).filter((v: any) => v.id?.videoId).map((v: any) => ({ title: unent(v.snippet.title), channel: unent(v.snippet.channelTitle), date: (v.snippet.publishedAt || '').slice(0, 10), link: 'https://www.youtube.com/watch?v=' + v.id.videoId }));
}
async function sheetAppend(a: Acct, raw: string, values: unknown) {
  const id = fileId(raw), row = (Array.isArray(values) ? values : [values]).slice(0, 26).map(v => String(v ?? '').slice(0, 500));
  if (!row.length || !row.some(x => x)) throw new Error('더할 내용이 없어요');
  const d = await g(a, `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}/values/A1:append?valueInputOption=USER_ENTERED&insertDataOption=INSERT_ROWS`, { method: 'POST', body: JSON.stringify({ values: [row] }) });
  const meta = await g(a, `https://sheets.googleapis.com/v4/spreadsheets/${encodeURIComponent(id)}?fields=properties.title,spreadsheetUrl`).catch(() => ({} as any));
  return { verified: d.updates?.updatedRows === 1, range: d.updates?.updatedRange || '', name: meta.properties?.title || '', link: meta.spreadsheetUrl || '' };
}
// 새 구글 문서: Docs API(documents 허락)로 만들고 글을 넣어요. (drive.file 허락은 유튜브 허락과 같이 받을 수 없어서 안 써요)
async function docCreate(a: Acct, title: string, text: string) {
  const name = String(title || '새 문서').slice(0, 120), body = String(text || '').slice(0, 200000);
  const d = await g(a, 'https://docs.googleapis.com/v1/documents', { method: 'POST', body: JSON.stringify({ title: name }) });
  if (body) await g(a, `https://docs.googleapis.com/v1/documents/${d.documentId}:batchUpdate`, { method: 'POST', body: JSON.stringify({ requests: [{ insertText: { location: { index: 1 }, text: body } }] }) });
  const back = await g(a, `https://docs.googleapis.com/v1/documents/${d.documentId}?fields=title,body.content`).catch(() => null);
  const len = JSON.stringify(back?.body?.content || []).length;
  return { verified: !!back && back.title === name && (!body || len > 200), name, link: `https://docs.google.com/document/d/${d.documentId}/edit` };
}

/* ---------- 캘린더 ---------- */
function toEvent(a: Acct, e: any, cal?: { id: string; name: string }) {
  const s = e.start?.dateTime || e.start?.date || '', en = e.end?.dateTime || e.end?.date || '';
  return { id: e.id, account: a.id, ...(cal && cal.id !== 'primary' ? { cal: cal.id, calName: cal.name } : {}), label: (a.label || a.email) + (cal && cal.id !== 'primary' && cal.name ? '·' + cal.name : ''), color: a.color, title: e.summary || '(제목 없음)', date: s.slice(0, 10), time: e.start?.dateTime ? s.slice(11, 16) : '', end: e.end?.dateTime ? en.slice(11, 16) : '', allDay: !e.start?.dateTime, link: e.htmlLink || '', ...multiEnd(e) };
}
// (v0.35.1) 여러 날 이어지는 일정이면 마지막 날(그날 포함)을 endDate로 — 종일 일정의 end.date는 '다음 날'이라 하루 빼요
function multiEnd(e: any): { endDate?: string } {
  const sd = (e.start?.dateTime || e.start?.date || '').slice(0, 10);
  let ld = '';
  if (e.end?.date && !e.end?.dateTime) ld = addD(e.end.date, -1);
  else if (e.end?.dateTime) ld = String(e.end.dateTime).slice(0, 10);
  return ld && sd && ld > sd ? { endDate: ld } : {};
}
// v0.7.3: 기본 캘린더만이 아니라, 구글 캘린더 화면에 체크돼 보이는 캘린더를 모두 읽어요
async function calIds(a: Acct): Promise<{ id: string; name: string }[]> {
  const base = [{ id: 'primary', name: '' }];
  if (!has(a, 'calendar.calendarlist.readonly')) return base;
  try {
    const d = await g(a, 'https://www.googleapis.com/calendar/v3/users/me/calendarList?maxResults=50');
    const l = (d.items || []).filter((c: any) => c.selected || c.primary).map((c: any) => ({ id: c.primary ? 'primary' : c.id, name: c.primary ? '' : (c.summaryOverride || c.summary || '') }));
    return l.length ? l.slice(0, 15) : base;
  } catch (_) { return base; }
}
async function calList(a: Acct, from: string, to: string) {
  const q = new URLSearchParams({ timeMin: `${from}T00:00:00+09:00`, timeMax: `${to}T23:59:59+09:00`, singleEvents: 'true', orderBy: 'startTime', maxResults: '100', timeZone: TZ });
  const cals = await calIds(a), seen = new Set<string>();
  const lists = await Promise.all(cals.map(c => g(a, `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(c.id)}/events?${q}`)
    .then((d: any) => (d.items || []).filter((e: any) => e.status !== 'cancelled').map((e: any) => toEvent(a, e, c)))
    .catch((e: any) => { if (c.id === 'primary') throw e; return []; })));
  // 같은 일정이 두 캘린더에 있으면(초대받은 일정 등) 한 번만
  return lists.flat().filter((e: any) => { const k = e.date + e.time + e.title; if (seen.has(k)) return false; seen.add(k); return true; })
    .sort((x: any, y: any) => (x.date + (x.time || '00:00')).localeCompare(y.date + (y.time || '00:00')));
}
function addMin(date: string, time: string, min: number) {
  const d = new Date(`${date}T${time}:00+09:00`); d.setMinutes(d.getMinutes() + min);
  const k = new Date(d.getTime() + 9 * 3600e3).toISOString();
  return { date: k.slice(0, 10), time: k.slice(11, 16) };
}
async function calInsert(a: Acct, ev: { date: string; time?: string; end?: string; title: string; memo?: string }) {
  let body: any;
  if (ev.time) {
    const end = ev.end && ev.end > ev.time ? { date: ev.date, time: ev.end } : addMin(ev.date, ev.time, 60);
    body = { summary: ev.title, description: ev.memo || '', start: { dateTime: `${ev.date}T${ev.time}:00`, timeZone: TZ }, end: { dateTime: `${end.date}T${end.time}:00`, timeZone: TZ } };
  } else {
    const n = new Date(ev.date + 'T00:00:00Z'); n.setUTCDate(n.getUTCDate() + 1);
    body = { summary: ev.title, description: ev.memo || '', start: { date: ev.date }, end: { date: n.toISOString().slice(0, 10) } };
  }
  const made = await g(a, 'https://www.googleapis.com/calendar/v3/calendars/primary/events', { method: 'POST', body: JSON.stringify(body) });
  // 정말 들어갔는지 다시 읽어서 확인
  const back = await g(a, `https://www.googleapis.com/calendar/v3/calendars/primary/events/${encodeURIComponent(made.id)}`).catch(() => null);
  return { event: toEvent(a, made), verified: !!back && back.status !== 'cancelled' };
}
async function calDelete(a: Acct, id: string, cal = 'primary') {
  const base = `https://www.googleapis.com/calendar/v3/calendars/${encodeURIComponent(cal || 'primary')}/events/${encodeURIComponent(id)}`;
  await g(a, base, { method: 'DELETE' });
  const back = await g(a, base).catch(() => null);
  return { verified: !back || back.status === 'cancelled' };
}

/* ---------- 지메일 ---------- */
async function mailList(a: Acct, q: string, max: number) {
  const d = await g(a, `https://gmail.googleapis.com/gmail/v1/users/me/messages?${new URLSearchParams({ q, maxResults: String(max) })}`);
  const ids: string[] = (d.messages || []).map((m: any) => m.id);
  const out = await Promise.all(ids.map(async id => {
    const m = await g(a, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=metadata&metadataHeaders=From&metadataHeaders=Subject&metadataHeaders=Date`);
    const h = (n: string) => (m.payload?.headers || []).find((x: any) => x.name.toLowerCase() === n.toLowerCase())?.value || '';
    return { id, account: a.id, label: a.label || a.email, color: a.color, from: h('From'), subject: h('Subject'), date: new Date(+m.internalDate).toISOString(), snippet: (m.snippet || '').slice(0, 200), unread: (m.labelIds || []).includes('UNREAD') };
  }));
  return out;
}
/* ---------- 지메일 정리 (v0.10): AI 딸기가 나눈 대로 라벨을 붙이고, 광고는 받은편지함에서 빼서 보관(지우지 않음) ---------- */
const TIDY_LABEL: Record<string, string> = { reply: 'AI딸기/답장할 것', todo: 'AI딸기/할 일', event: 'AI딸기/일정', info: 'AI딸기/알림', ad: 'AI딸기/광고' };
async function labelId(a: Acct, name: string, cache: Map<string, string>) {
  if (!cache.size) { const d = await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/labels'); for (const l of d.labels || []) cache.set(l.name, l.id); }
  if (cache.has(name)) return cache.get(name)!;
  const parent = name.split('/')[0];
  if (name.includes('/') && !cache.has(parent)) { const p = await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/labels', { method: 'POST', body: JSON.stringify({ name: parent, labelListVisibility: 'labelShow', messageListVisibility: 'show' }) }); cache.set(parent, p.id); }
  const l = await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/labels', { method: 'POST', body: JSON.stringify({ name, labelListVisibility: 'labelShow', messageListVisibility: 'show' }) });
  cache.set(name, l.id); return l.id as string;
}
async function mailTidy(a: Acct, items: { id: string; cat: string }[], archiveAds: boolean) {
  const cache = new Map<string, string>(), ok: string[] = [];
  const byCat = new Map<string, string[]>();
  for (const it of items) if (TIDY_LABEL[it.cat] && /^[\w-]+$/.test(it.id)) byCat.set(it.cat, [...(byCat.get(it.cat) || []), it.id]);
  for (const [cat, ids] of byCat) {
    const lid = await labelId(a, TIDY_LABEL[cat], cache);
    const remove = cat === 'ad' && archiveAds ? ['INBOX'] : [];
    await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/batchModify', { method: 'POST', body: JSON.stringify({ ids, addLabelIds: [lid], removeLabelIds: remove }) });
    // 정말 붙었는지 다시 읽어서 확인
    for (const id of ids) {
      const m = await g(a, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=minimal`).catch(() => null);
      if (m && (m.labelIds || []).includes(lid) && !(remove.length && (m.labelIds || []).includes('INBOX'))) ok.push(id);
    }
  }
  return ok;
}
async function mailRead(a: Acct, id: string) {
  const m = await g(a, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${id}?format=full`);
  const dec = (s: string) => new TextDecoder().decode(Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0)));
  let text = '';
  const walk = (p: any) => { if (!p || text) return; if (p.mimeType === 'text/plain' && p.body?.data) text = dec(p.body.data); (p.parts || []).forEach(walk); };
  walk(m.payload);
  if (!text) { const html = (function f(p: any): string { if (!p) return ''; if (p.mimeType === 'text/html' && p.body?.data) return dec(p.body.data); for (const c of p.parts || []) { const r = f(c); if (r) return r; } return ''; })(m.payload); text = html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' '); }
  return { id, text: text.slice(0, 6000) };
}
const encH = (s: string) => /^[\x20-\x7e]*$/.test(s) ? s : `=?UTF-8?B?${b64(new TextEncoder().encode(s))}?=`;
async function mailSend(a: Acct, to: string, subject: string, body: string) {
  const raw = [`From: ${a.email}`, `To: ${to}`, `Subject: ${encH(subject)}`, 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=UTF-8', 'Content-Transfer-Encoding: base64', '', b64(new TextEncoder().encode(body))].join('\r\n');
  const r64 = b64(new TextEncoder().encode(raw)).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const sent = await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/messages/send', { method: 'POST', body: JSON.stringify({ raw: r64 }) });
  const back = await g(a, `https://gmail.googleapis.com/gmail/v1/users/me/messages/${sent.id}?format=minimal`).catch(() => null);
  return { id: sent.id, verified: !!back && (back.labelIds || []).includes('SENT') };
}

/* ---------- 아침 브리핑 (AI 없이 규칙으로 — 키가 없어도 돼요) ---------- */
const WD = ['일', '월', '화', '수', '목', '금', '토'];
const kst = () => new Date(Date.now() + 9 * 3600e3);
const kDate = () => kst().toISOString().slice(0, 10);
const addD = (s: string, n: number) => { const d = new Date(s + 'T00:00:00Z'); d.setUTCDate(d.getUTCDate() + n); return d.toISOString().slice(0, 10); };
const mins = (s: string) => +s.slice(0, 2) * 60 + +s.slice(3, 5);
// (v0.27) 학교 가는 날 / 쉬는 날: 앱이 올린 settings.sdays.off(나이스 방학·휴업일·공휴일)를 보고, 없으면 평일이면 학교 날
const schoolDayOf = (st: any, d: string) => { const w = new Date(d + 'T00:00:00Z').getUTCDay(); return w >= 1 && w <= 5 && !((st?.sdays?.off || []) as string[]).includes(d); };
type BEv = { time: string; title: string; m: string }; // m: 'school' | 'life' | '' (둘 다)
async function buildBrief(uid: string) {
  const t = kDate(), tm = addD(t, 1);
  const { data: pf } = await admin.from('ai_profile').select('settings,mail').eq('user_id', uid).maybeSingle();
  const st = pf?.settings || {}, use = (st.use || {}) as Record<string, string>;
  const sch = schoolDayOf(st, t), tmSch = schoolDayOf(st, tm);
  const { data: items } = await admin.from('ai_items').select('kind,data').eq('user_id', uid).eq('deleted', false).in('kind', ['event', 'todo']);
  const ev: BEv[] = (items || []).filter((i: any) => i.kind === 'event' && i.data.date === t).map((i: any) => ({ time: i.data.time || '', title: i.data.title, m: i.data.mode || '' }));
  const todos = (items || []).filter((i: any) => i.kind === 'todo' && !i.data.done && i.data.kind !== 'remember').map((i: any) => i.data);
  const { data: rows } = await admin.from('ai_google_accounts').select('*').eq('user_id', uid);
  let unread = 0;
  const unreadBy: Record<string, number> = { school: 0, life: 0 };
  if (CID && CSECRET) for (const a of (rows || []) as Acct[]) {
    const m = use['g:' + a.email.toLowerCase()] || '';
    try { (await calList(a, t, t)).forEach((e: any) => ev.push({ time: e.time, title: e.title, m })); } catch (_) { /* 계정 하나가 안 돼도 계속 */ }
    if (canMail(a) && (sch || m !== 'school')) try { const d = await g(a, 'https://gmail.googleapis.com/gmail/v1/users/me/messages?' + new URLSearchParams({ q: 'is:unread in:inbox newer_than:1d', maxResults: '50' })); const n = (d.messages || []).length; unread += n; unreadBy[m || (sch ? 'school' : 'life')] += n; } catch (_) { /* */ }
  }
  // 📱 캘린더 다리 앱이 올린 폰 캘린더(삼성·내 폰 등) 일정 (v0.8) — 이미 연결한 구글 계정 캘린더와 같은 일정은 한 번만
  const gmails = new Set(((rows || []) as Acct[]).map(a => a.email.toLowerCase()));
  const seen = new Set(ev.map(e => (e.time || '') + '|' + e.title.trim()));
  const sepEv: { cal: string; time: string; title: string }[] = []; // 👥 (v0.36.0) ⚙️에서 '다른 사람 것(따로)'로 고른 폰 캘린더 — 내 일정과 섞지 않아요
  const { data: phones } = await admin.from('ai_phone_cal').select('calendars,events').eq('user_id', uid);
  for (const p of phones || []) {
    const cals = new Map<string, any>((p.calendars || []).map((c: any) => [String(c.id), c]));
    for (const e of (p.events || []) as any[]) {
      const c = cals.get(String(e.cal));
      const onT = e.date === t || (!!e.end_date && e.date < t && e.end_date >= t); // (v0.35.1) 어제부터 이어지는 여러 날 일정도 오늘 것
      if (!onT || (c && c.visible === false)) continue;
      if (c && c.type === 'com.google' && gmails.has(String(c.account || '').toLowerCase())) continue;
      const k = (e.time || '') + '|' + String(e.title || '').trim(); if (seen.has(k)) continue; seen.add(k);
      if (use['p:' + e.cal] === 'sep') { sepEv.push({ cal: (c && c.name) || '다른 사람', time: e.time || '', title: e.title || '(제목 없음)' }); continue; }
      ev.push({ time: e.time || '', title: e.title || '(제목 없음)', m: use['p:' + e.cal] || '' });
    }
  }
  // 📨 쿨메신저 비서: 할 일(todo, 마감 있는 것) + 일정(note, 날짜 있는 것 — v0.15.1부터 앱은 일정으로 봐요)
  const { data: cool } = await admin.from('ai_cool').select('kind,text,due,time').eq('user_id', uid).in('kind', ['todo', 'note']).eq('done', false).eq('gone', false);
  for (const x of (cool || []) as any[]) {
    if (x.kind !== 'note' || x.due !== t) continue;
    const k = (x.time || '') + '|' + String(x.text || '').trim(); if (seen.has(k)) continue; seen.add(k);
    ev.push({ time: x.time || '', title: '📨 ' + String(x.text || '').slice(0, 30), m: 'school' });
  }
  ev.sort((x, y) => (x.time || '00:00').localeCompare(y.time || '00:00'));
  const now = sch ? 'school' : 'life', other = sch ? 'life' : 'school';
  // (v0.27.1) 학교 가는 날엔 '둘 다'인 일정도 학교 끝나는 시각(modeAuto.end, 기본 16:40) 뒤면 퇴근 뒤로
  const endT = /^\d{2}:\d{2}$/.test(st.modeAuto?.end || '') ? st.modeAuto.end : '16:40';
  const isSide = (e: BEv) => e.m === other || (sch && !e.m && !!e.time && e.time >= endT);
  const main = ev.filter(e => !isSide(e)), side = ev.filter(isSide);
  const evTxt = (l: BEv[], n: number) => l.slice(0, n).map(e => `${e.time || '종일'} ${e.title}`).join(', ') + (l.length > n ? ` 외 ${l.length - n}개` : '');
  const lines: string[] = [];
  lines.push(main.length ? `📅 오늘 일정 ${main.length}개: ` + evTxt(main, 5) : '📅 오늘 잡힌 일정 없음');
  if (side.length) lines.push((sch ? '🏠 퇴근 뒤: ' : '🏫 학교 일정도 있어요: ') + evTxt(side, 3));
  else if (sch) lines.push('🏠 퇴근 뒤: 일정 없음'); // (v0.28.2)
  const sepTxt: string[] = [];
  for (const n of [...new Set(sepEv.map(x => x.cal))]) { const l = sepEv.filter(x => x.cal === n).sort((a, b) => (a.time || '00:00').localeCompare(b.time || '00:00')); sepTxt.push(`👥 ${n}: ` + l.slice(0, 4).map(x => `${x.time || '종일'} ${x.title}`).join(', ') + (l.length > 4 ? ` 외 ${l.length - 4}개` : '')); }
  lines.push(...sepTxt);
  // 🏫 학교 가는 날: 시간표·급식 (앱이 나이스에서 받아 settings.sdays.days에 올려 둔 것)
  const nd = st.sdays?.days?.[t];
  if (sch && nd?.t?.some((x: string) => x)) lines.push('📚 ' + (nd.t as string[]).map((x, i) => x ? `${i + 1}.${x}` : '').filter(Boolean).join(' '));
  if (sch && nd?.m?.length) lines.push('🍱 ' + (nd.m as string[]).slice(0, 5).join(', '));
  // ✅ (v0.30) 오늘 출결: 앱 🏫 학급 → ✅ 출결에 적어 둔 것(체험학습처럼 미리 넣은 것 포함) — 사용자 결정으로 이름까지
  if (sch) {
    const { data: cl } = await admin.from('ai_items').select('id,data').eq('user_id', uid).eq('kind', 'class').eq('deleted', false).in('id', ['att_' + t, 'cls_roster']);
    const att = (cl || []).find((x: any) => x.id === 'att_' + t)?.data, ro = ((cl || []).find((x: any) => x.id === 'cls_roster')?.data?.list || []) as any[];
    const g: Record<string, string[]> = {};
    for (const [no, v] of Object.entries((att?.marks || {}) as Record<string, any>)) if (v?.k) (g[v.k] ||= []).push(`${ro.find(s => String(s.no) === no)?.name || no + '번'}${v.why ? '(' + v.why + ')' : ''}`);
    const ks = ['결석', '지각', '조퇴', '결과'].filter(k => g[k]);
    if (ks.length) lines.push('✅ 오늘 출결: ' + ks.map(k => `${k} ${g[k].length}명 ${g[k].join(', ')}`).join(' · '));
  }
  // 할 일: 쉬는 날엔 학교 할 일은 오늘 마감만 (지난 것·내일 것은 학교 가는 날에)
  const mine = (x: any) => sch || x.mode !== 'school';
  const late = todos.filter((x: any) => x.due && x.due < t && mine(x)), dueToday = todos.filter((x: any) => x.due === t), dueTom = todos.filter((x: any) => x.due === tm && (mine(x) || tmSch));
  if (dueToday.length) lines.push('⏰ 오늘 마감: ' + dueToday.slice(0, 3).map((x: any) => x.title).join(', '));
  if (late.length) lines.push(`⚠️ 마감 지난 할 일 ${late.length}개`);
  const cTodo = ((cool || []) as any[]).filter(x => x.kind === 'todo' && x.due);
  const cT = cTodo.filter(x => x.due === t), cLate = cTodo.filter(x => x.due < t), cTm = cTodo.filter(x => x.due === tm);
  if (cT.length) lines.push('📨 쿨메신저 오늘 마감: ' + cT.slice(0, 3).map(x => x.text.slice(0, 25)).join(', '));
  if (sch && cLate.length) lines.push(`📨 쿨메신저 마감 지남 ${cLate.length}개`);
  if (!sch && tmSch && cTm.length) lines.push('📨 내일(학교) 마감: ' + cTm.slice(0, 3).map(x => x.text.slice(0, 25)).join(', '));
  // 📬 메일 요약 (v0.11): AI 딸기 앱이 메일을 나눈 결과(ai_profile.mail)를 써요 — 36시간 안의 것만
  const mail = pf?.mail && Date.now() - new Date(pf.mail.at).getTime() < 36 * 3600e3 ? pf.mail : null;
  let replyN = 0;
  if (mail) {
    const rp = (mail.reply || []) as any[], tdm = (mail.todo || []) as any[];
    replyN = rp.length;
    if (rp.length) lines.push(`✍️ 답장할 메일 ${rp.length}통: ` + rp.slice(0, 2).map(x => `${x.f ? x.f + ' · ' : ''}${x.s}`).join(', '));
    if (tdm.length) lines.push(`✅ 할 일 있는 메일 ${tdm.length}통: ` + tdm.slice(0, 2).map(x => x.s + (x.due ? `(~${x.due.slice(5).replace('-', '/')})` : '')).join(', '));
  }
  if (unread) lines.push(`📬 안 읽은 메일 ${unread}통`);
  const tips: string[] = [];
  if (dueTom.length) tips.push(`내일 마감 ${dueTom.length}개 미리 챙기기`);
  if (late.length) tips.push('마감 지난 할 일 정리하기');
  if (replyN) tips.push('답장할 메일 먼저 보내기');
  else if (unread >= 3) tips.push('메일 요약 받아 보기');
  if (!sch && tmSch) tips.push('내일은 학교 가는 날 — 준비물 미리 보기');
  if (tips.length) lines.push('💡 ' + tips.join(' · '));
  const d = kst(), day = `${d.getUTCMonth() + 1}/${d.getUTCDate()}(${WD[d.getUTCDay()]})`;

  // 💬 (v0.31) 대화방용: 🏫 학교 브리핑 / 🏠 일상 브리핑을 따로 만들어요 (폰 알림은 위의 합친 것 그대로)
  // 꼬리표 없는 일정: 학교 가는 날 학교 끝나는 시각 전이면 학교, 아니면 일상. 꼬리표 없는 할 일·메일 요약은 오늘이 어떤 날인지로
  const evM = (e: BEv) => e.m || (sch && !(e.time && e.time >= endT) ? 'school' : 'life');
  const tdM = (x: any) => x.mode || now;
  const part = (m: 'school' | 'life') => {
    const L: string[] = [], S = m === 'school';
    const es = ev.filter(e => evM(e) === m);
    if (es.length) L.push(`📅 오늘 ${S ? '학교 ' : ''}일정 ${es.length}개: ` + evTxt(es, 6));
    else if (!S || sch) L.push(S ? '📅 오늘 학교 일정 없음' : sch ? '📅 퇴근 뒤 일정 없음' : '📅 오늘 잡힌 일정 없음');
    if (S) for (const x of lines) if (/^(📚|🍱|✅ 오늘 출결)/.test(x)) L.push(x);
    const td = todos.filter((x: any) => tdM(x) === m);
    const tT = td.filter((x: any) => x.due === t), tL = td.filter((x: any) => x.due && x.due < t), tM = td.filter((x: any) => x.due === tm);
    if (tT.length) L.push('⏰ 오늘 마감: ' + tT.slice(0, 3).map((x: any) => x.title).join(', '));
    if (tL.length && (sch || !S)) L.push(`⚠️ 마감 지난 할 일 ${tL.length}개`);
    if (S) {
      if (cT.length) L.push('📨 쿨메신저 오늘 마감: ' + cT.slice(0, 3).map(x => x.text.slice(0, 25)).join(', '));
      if (sch && cLate.length) L.push(`📨 쿨메신저 마감 지남 ${cLate.length}개`);
      if (cTm.length && (!sch ? tmSch : true)) L.push(`📨 내일${sch ? '' : '(학교)'} 마감: ` + cTm.slice(0, 3).map(x => x.text.slice(0, 25)).join(', '));
    }
    if (!S) L.push(...sepTxt); // 👥 다른 사람 일정은 일상 방에 따로 한 줄
    if (m === now) for (const x of lines) if (/^(✍️|✅ 할 일 있는 메일)/.test(x)) L.push(x);
    if (unreadBy[m]) L.push(`📬 안 읽은 메일 ${unreadBy[m]}통`);
    const tp: string[] = [];
    if (tM.length && (!S || sch || tmSch)) tp.push(`내일 마감 ${tM.length}개 미리 챙기기`);
    if (tL.length && (sch || !S)) tp.push('마감 지난 할 일 정리하기');
    if (m === now && replyN) tp.push('답장할 메일 먼저 보내기');
    if (S && !sch && tmSch) tp.push('내일은 학교 가는 날 — 준비물 미리 보기');
    if (tp.length) L.push('💡 ' + tp.join(' · '));
    return L;
  };
  const pS = part('school'), pL = part('life');
  const parts: { mode: string; title: string; body: string }[] = [];
  // 쉬는 날 학교 방은 챙길 게 있을 때만 (일정 없음 한 줄뿐이면 안 보내요)
  if (sch || pS.length) parts.push({ mode: 'school', title: `🏫 ${day} 학교 브리핑${sch ? '' : ' (쉬는 날)'}`, body: pS.join('\n') });
  parts.push({ mode: 'life', title: `🏠 ${day} ${sch ? '퇴근 뒤·일상' : '일상'} 브리핑`, body: pL.join('\n') });
  return { title: `${sch ? '🏫' : '🏠'} ${day} ${sch ? '학교 가는 날' : '쉬는 날'} 아침 브리핑`, body: lines.join('\n'), mode: now, parts };
}
// (v0.28) 아침 브리핑을 💬 대화창에도 남겨요 — (v0.31) 🏫 학교 방·🏠 일상 방에 따로
async function briefChat(uid: string, msg: { title: string; body: string; parts?: { mode: string; title: string; body: string }[] }, sent?: number) {
  // (v0.39.7) 폰 알림이 0곳에 갔으면 대화창에 그렇게 적어요 → 왜 안 왔는지 바로 알게
  const acts = ['☀️ 아침 브리핑', ...(sent === 0 ? ['⚠️ 폰 알림은 못 보냈어요(알림 받을 기기 0곳) — 앱을 열면 저절로 다시 연결돼요'] : [])];
  const list = msg.parts?.length ? msg.parts : [{ mode: '', title: msg.title, body: msg.body }];
  const ts = Date.now();
  await admin.from('ai_items').upsert(list.map((p, i) => ({
    id: 'c' + (ts + i).toString(36).slice(-4) + Math.random().toString(36).slice(2, 6), user_id: uid, kind: 'chat',
    data: { role: 'model', text: `☀️ **${p.title}**\n\n${p.body}`, acts, ts: ts + i, ...(p.mode ? { mode: p.mode } : {}) }, deleted: false
  })));
}
async function vapidKey() {
  const { data: cfg } = await admin.from('ai_push_config').select('*').eq('id', 1).single();
  if (cfg?.vapid_public) return cfg.vapid_public as string;
  const k = webpush.generateVAPIDKeys(); // 처음 한 번 서버 안에서 만들어 저장해요
  await admin.from('ai_push_config').update({ vapid_public: k.publicKey, vapid_private: k.privateKey }).eq('id', 1);
  return k.publicKey;
}
async function pushTo(uid: string, msg: { title: string; body: string; url?: string; tag?: string }) {
  const { data: cfg } = await admin.from('ai_push_config').select('*').eq('id', 1).single();
  if (!cfg?.vapid_public) return 0;
  webpush.setVapidDetails('mailto:noreply@ai-secretary.app', cfg.vapid_public, cfg.vapid_private);
  const { data: subs } = await admin.from('ai_push_subs').select('id,sub').eq('user_id', uid);
  let sent = 0;
  for (const s of subs || []) {
    try { await webpush.sendNotification(s.sub, JSON.stringify({ title: msg.title, body: msg.body, tag: msg.tag || 'ai-brief', url: msg.url || './?brief=1' }), { TTL: 6 * 3600 }); sent++; }
    catch (e) { const c = (e as { statusCode?: number }).statusCode; if (c === 404 || c === 410) await admin.from('ai_push_subs').delete().eq('id', s.id); }
  }
  return sent;
}

// 🔔 반복 알림: settings.routines 중 remind=true이고 기간·요일이 맞고, 정한 시각~2시간 안이고, 오늘 아직 안 했으면(rt_last) 보내요
// 앱·PC 일꾼과 같은 rt_last를 써서 한 번만 가요. AI가 필요한 반복 일(remind 아님)은 그대로 일꾼·앱이 해요.
async function routineReminders(uid: string, t: string, now: number) {
  const { data: p } = await admin.from('ai_profile').select('settings').eq('user_id', uid).maybeSingle();
  const st = p?.settings || {}, list = (st.routines || []) as { id: string; title: string; text: string; time: string; days: number[]; on?: boolean; from?: string; until?: string; remind?: boolean }[];
  const day = new Date(t + 'T00:00:00Z').getUTCDay(), out: unknown[] = [];
  // (v0.28) 기간 끝난 반복 일(끝나는 날이 지났거나, 끝나는 날 마지막 시각+2시간이 지남)은 지워요 — 앱을 안 열어도
  const over = (r: { until?: string; time: string }) => !!r.until && (r.until < t || (r.until === t && /^\d{2}:\d{2}$/.test(r.time || '') && now > mins(r.time) + 120));
  if (list.some(over)) {
    const { data: p0 } = await admin.from('ai_profile').select('settings').eq('user_id', uid).maybeSingle();
    const s0 = p0?.settings || {};
    await admin.from('ai_profile').update({ settings: { ...s0, routines: ((s0.routines || []) as any[]).filter(r => !over(r)) }, updated_at: new Date().toISOString() }).eq('user_id', uid);
    out.push({ removed: list.filter(over).map(r => r.id) });
  }
  for (const r of list) {
    if (!r.remind || r.on === false || !/^\d{2}:\d{2}$/.test(r.time || '') || !(r.days || []).includes(day)) continue;
    if ((r.from && r.from > t) || (r.until && r.until < t)) continue;
    const at = mins(r.time);
    if (now < at || now > at + 120) continue;
    // 보내기 직전에 다시 읽어서 다른 곳(앱·일꾼)이 이미 했는지 봐요 → 표시 먼저
    const { data: p2 } = await admin.from('ai_profile').select('settings').eq('user_id', uid).maybeSingle();
    const s2 = p2?.settings || {};
    if ((s2.rt_last || {})[r.id] === t) continue;
    await admin.from('ai_profile').update({ settings: { ...s2, rt_last: { ...(s2.rt_last || {}), [r.id]: t } }, updated_at: new Date().toISOString() }).eq('user_id', uid);
    const sent = await pushTo(uid, { title: '🔔 ' + r.title, body: r.text || r.title, tag: 'ai-rt-' + r.id, url: './' });
    const id = 'c' + Date.now().toString(36).slice(-4) + Math.random().toString(36).slice(2, 6);
    await admin.from('ai_items').upsert({ id, user_id: uid, kind: 'chat', data: { role: 'model', text: `🔔 **${r.title}** (${r.time})\n\n${r.text || r.title}`, acts: [`🔔 반복 알림 — 서버가 폰 ${sent}곳에 보냈어요`], ts: Date.now() }, deleted: false });
    out.push({ routine: r.id, sent });
  }
  return out;
}

/* ---------- 요청 처리 ---------- */
Deno.serve(async req => {
  if (req.method === 'OPTIONS') return new Response('ok', { headers: CORS });
  try {
    const body = await req.json().catch(() => ({}));
    const act = body.action as string;
    if (act === 'config') return json({ configured: !!(CID && CSECRET), client_id: CID, scopes: SCOPES });

    // 5분마다 예약 작업(pg_cron)이 불러요: 정한 시각이 지났고 오늘 아직 안 보냈으면 브리핑 알림
    if (act === 'cron_brief') {
      const { data: cfg } = await admin.from('ai_push_config').select('cron_secret, vapid_public').eq('id', 1).single();
      if (!cfg || req.headers.get('x-cron-secret') !== cfg.cron_secret) return json({ error: 'forbidden' }, 403);
      if (!cfg.vapid_public) return json({ skip: 'no subscribers yet' });
      const t = kDate(), now = mins(kst().toISOString().slice(11, 16)), out: unknown[] = [];
      const { data: owners } = await admin.from('ai_owner').select('user_id');
      for (const o of owners || []) {
        const { data: p } = await admin.from('ai_profile').select('settings, brief_sent').eq('user_id', o.user_id).maybeSingle();
        // 🔔 반복 알림(약 먹기 등, remind=true): PC 일꾼이 꺼져 있어도 서버가 정한 시각에 폰으로 보내요 (v0.24)
        try { out.push(...await routineReminders(o.user_id, t, now)); } catch (e) { out.push({ routine_error: String(e) }); }
        const b = p?.settings?.brief; if (!b?.on) continue;
        // (v0.27) 쉬는 날(주말·방학)엔 time_off 시각이 있으면 그때
        const bt = !schoolDayOf(p?.settings, t) && b.time_off ? b.time_off : b.time;
        const at = /^\d{2}:\d{2}$/.test(bt || '') ? mins(bt) : mins('07:30');
        if (p?.brief_sent === t || now < at || now > at + 180) continue;
        await admin.from('ai_profile').update({ brief_sent: t }).eq('user_id', o.user_id); // 먼저 표시 → 두 번 안 가게
        const bm = await buildBrief(o.user_id);
        const sent = await pushTo(o.user_id, bm);
        out.push(sent);
        try { await briefChat(o.user_id, bm, sent); } catch (_) { /* 대화창 남기기가 안 돼도 알림은 갔어요 */ }
      }
      return json({ ok: true, out });
    }

    // PC 일꾼 연결: 앱에서 만든 10분짜리 코드를 일꾼이 내면, 일꾼 전용 로그인 열쇠(한 번용)를 줘요
    if (act === 'pair_use') {
      const code = String(body.code || '').trim().toUpperCase();
      if (!/^[A-Z2-9]{8}$/.test(code)) return json({ error: '코드 모양이 이상해요' }, 400);
      const { data: row } = await admin.from('ai_pair').select('*').eq('code', code).gt('expires_at', new Date().toISOString()).maybeSingle();
      if (!row) return json({ error: '코드가 틀렸거나 10분이 지났어요. 앱에서 새 코드를 만들어 주세요' }, 400);
      await admin.from('ai_pair').delete().eq('code', code); // 한 번만 쓰기
      const { data: u } = await admin.auth.admin.getUserById(row.user_id);
      const email = u?.user?.email; if (!email) return json({ error: '주인 계정을 못 찾았어요' }, 400);
      const { data: link, error } = await admin.auth.admin.generateLink({ type: 'magiclink', email });
      if (error) throw error;
      return json({ token_hash: link.properties.hashed_token, email, gkey: row.gkey });
    }

    // 로그인한 주인만
    const auth = req.headers.get('Authorization') || '';
    const userDb = createClient(SB_URL, SB_ANON, { global: { headers: { Authorization: auth } }, auth: { persistSession: false } });
    const { data: { user } } = await userDb.auth.getUser();
    if (!user) return json({ error: '로그인이 필요해요' }, 401);
    const { data: isOwner } = await userDb.rpc('ai_is_owner');
    if (!isOwner) return json({ error: '이 AI 비서의 주인만 쓸 수 있어요' }, 403);
    // 알림·브리핑은 구글 설정이 없어도 돼요
    if (act === 'push_key') return json({ key: await vapidKey() });
    if (act === 'brief') return json(await buildBrief(user.id));
    if (act === 'pair_create') {
      const AB = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789', r = crypto.getRandomValues(new Uint8Array(8));
      const code = Array.from(r, x => AB[x % AB.length]).join('');
      const expires_at = new Date(Date.now() + 10 * 60e3).toISOString();
      await admin.from('ai_pair').delete().eq('user_id', user.id);
      await admin.from('ai_pair').insert({ code, user_id: user.id, gkey: String(body.gkey || '').slice(0, 200), expires_at });
      return json({ code, expires_at });
    }
    if (act === 'notify') return json({ sent: await pushTo(user.id, { title: String(body.title || 'AI 비서').slice(0, 60), body: String(body.body || '').slice(0, 300), url: './?tab=work', tag: String(body.tag || 'ai-work').slice(0, 40) }) });
    // ⚡ 캘린더 다리 바로 깨우기 (v0.11): 앱이 Firebase 설정을 받아 가고, PC에서 [허락]하면 조용한 신호를 보내요
    if (act === 'bridge_fcm') { const { data: cfg } = await admin.from('ai_push_config').select('bridge_fcm').eq('id', 1).single(); return json({ config: cfg?.bridge_fcm || null }); }
    if (act === 'phone_wake') {
      const sa = fcmAccount(); if (!sa) return json({ sent: 0, why: 'no_fcm_secret' });
      const { data: ph } = await admin.from('ai_phone_cal').select('device,fcm').eq('user_id', user.id).not('fcm', 'is', null);
      let sent = 0;
      for (const p of ph || []) {
        if (body.device && p.device !== body.device) continue;
        const r = await sendFcm(sa, p.fcm, { wake: '1' }, 900);
        if (r === 'ok') sent++; else if (r === 'gone') await admin.from('ai_phone_cal').update({ fcm: null }).eq('user_id', user.id).eq('device', p.device);
      }
      return json({ sent });
    }
    if (act === 'push_test') { await vapidKey(); const msg = await buildBrief(user.id); const sent = await pushTo(user.id, msg); await briefChat(user.id, msg, sent).catch(() => {}); return json({ sent, ...msg }); }
    if (!(CID && CSECRET)) return json({ error: 'not_configured' }, 400);

    const { data: rows } = await admin.from('ai_google_accounts').select('*').eq('user_id', user.id).order('created_at');
    const accts = (rows || []) as Acct[];
    const pick = (k?: string) => { const q = (k || '').trim().toLowerCase(); return (q && accts.find(a => a.id === k || a.email.toLowerCase() === q || a.label.toLowerCase() === q)) || accts.find(a => a.is_default) || accts[0]; };

    if (act === 'list') return json({ accounts: accts.map(pub) });

    if (act === 'exchange') {
      const { code, redirect_uri, label, color, level } = body;
      const d = await tokenCall({ grant_type: 'authorization_code', code, redirect_uri });
      const idp = JSON.parse(new TextDecoder().decode(unb64(d.id_token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(d.id_token.split('.')[1].length / 4) * 4, '='))));
      const email = idp.email as string;
      const old = accts.find(a => a.email === email);
      const refresh = d.refresh_token || (old ? await open(old.token_enc) : '');
      if (!refresh) return json({ error: '구글이 열쇠를 주지 않았어요. 한 번 더 시도해 주세요' }, 400);
      const granted = String(d.scope || '');
      const real = granted.includes('gmail.send') ? 'mail_send' : granted.includes('gmail.readonly') ? 'mail_read' : 'calendar';
      const row = { user_id: user.id, email, label: label || old?.label || email.split('@')[0], color: color || old?.color || '#5b4fd6', level: real, scopes: granted, token_enc: await seal(refresh), is_default: old ? old.is_default : accts.length === 0 };
      const { error } = await admin.from('ai_google_accounts').upsert(row, { onConflict: 'user_id,email' });
      if (error) throw error;
      return json({ ok: true, email, level: real, asked: level, accounts: ((await admin.from('ai_google_accounts').select('*').eq('user_id', user.id).order('created_at')).data || []).map(pub) });
    }

    if (act === 'update') {
      const a = accts.find(x => x.id === body.id); if (!a) return json({ error: '계정을 못 찾았어요' }, 404);
      const patch: any = {};
      if (typeof body.label === 'string') patch.label = body.label.slice(0, 20);
      if (typeof body.color === 'string') patch.color = body.color.slice(0, 9);
      if (body.is_default === true) { await admin.from('ai_google_accounts').update({ is_default: false }).eq('user_id', user.id); patch.is_default = true; }
      await admin.from('ai_google_accounts').update(patch).eq('id', a.id);
      return json({ ok: true });
    }

    if (act === 'remove') {
      const a = accts.find(x => x.id === body.id); if (!a) return json({ error: '계정을 못 찾았어요' }, 404);
      try { await fetch('https://oauth2.googleapis.com/revoke?token=' + encodeURIComponent(await open(a.token_enc)), { method: 'POST' }); } catch (_) { /* 이미 끊긴 경우 */ }
      await admin.from('ai_google_accounts').delete().eq('id', a.id);
      if (a.is_default) { const next = accts.find(x => x.id !== a.id); if (next) await admin.from('ai_google_accounts').update({ is_default: true }).eq('id', next.id); }
      return json({ ok: true });
    }

    // 모든 계정 합쳐서: 일정(from~to) + 최근 메일
    if (act === 'context') {
      const errors: string[] = [];
      const evs = (await Promise.all(accts.map(a => calList(a, body.from, body.to).catch(e => { errors.push(`${a.label || a.email}: ${e.message}`); return []; })))).flat();
      const mails = body.mail === false ? [] : (await Promise.all(accts.filter(canMail).map(a => mailList(a, body.q || 'in:inbox newer_than:3d', body.max || 10).catch(e => { errors.push(`${a.label || a.email}: ${e.message}`); return []; })))).flat();
      mails.sort((x, y) => y.date.localeCompare(x.date));
      const tasks = (await Promise.all(accts.filter(a => caps(a).tasks).map(a => taskList(a).catch(e => { errors.push(`${a.label || a.email} 할 일: ${e.message}`); return []; })))).flat();
      return json({ accounts: accts.map(pub), events: evs, mails, tasks, errors });
    }

    if (act === 'mail_read') { const a = pick(body.account); if (!a || !canMail(a)) return json({ error: '메일 읽기 권한이 있는 계정이 아니에요' }, 400); return json(await mailRead(a, body.id)); }
    if (act === 'mail_tidy') { // 앱이 나눈 결과로 라벨 붙이기 (지메일 정리를 허락한 계정만)
      const out: Record<string, string[]> = {}, errs: string[] = [];
      const items = Array.isArray(body.items) ? body.items.slice(0, 60) : [];
      for (const a of accts.filter(x => caps(x).tidy)) {
        const mine = items.filter((x: any) => x.account === a.id);
        if (mine.length) try { out[a.id] = await mailTidy(a, mine, body.archive !== false); } catch (e) { errs.push(`${a.label || a.email}: ${(e as Error).message}`); }
      }
      return json({ done: Object.values(out).flat(), errors: errs });
    }
    if (act === 'mail_search') { const out = (await Promise.all(accts.filter(canMail).map(a => mailList(a, body.q, body.max || 10).catch(() => [])))).flat(); return json({ mails: out }); }

    // 아래는 앱에서 [허락]을 누른 뒤에만 불러요
    if (act === 'cal_insert') { const a = pick(body.account); if (!a) return json({ error: '연결된 구글 계정이 없어요' }, 400); return json({ account: pub(a), ...(await calInsert(a, body.event)) }); }
    if (act === 'cal_delete') { const a = pick(body.account); if (!a) return json({ error: '계정을 못 찾았어요' }, 400); return json(await calDelete(a, body.id, body.cal)); }
    if (act === 'mail_send') {
      const a = pick(body.account);
      if (!a || a.level !== 'mail_send') return json({ error: '이 계정은 메일 보내기 허락을 안 받았어요. ⚙️에서 "메일 보내기까지"로 다시 연결해 주세요' }, 400);
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(body.to || '')) return json({ error: '받는 사람 메일 주소가 이상해요' }, 400);
      return json({ account: pub(a), ...(await mailSend(a, body.to, body.subject || '', body.body || '')) });
    }
    // v0.7: 찾아보기(읽기만)
    const withCap = (k: Cap) => accts.filter(a => caps(a)[k]);
    const pickCap = (k: Cap, want?: string) => { const l = withCap(k), q = (want || '').trim().toLowerCase(); return (q && l.find(a => a.id === want || a.email.toLowerCase() === q || a.label.toLowerCase() === q)) || l.find(a => a.is_default) || l[0]; };
    const noCap = (what: string) => json({ error: `${what} 허락을 받은 구글 계정이 없어요. ⚙️에서 "📁 드라이브·시트…도"를 켜고 계정을 다시 연결해 주세요` }, 400);
    if (act === 'drive_find') {
      const l = withCap('drive'); if (!l.length) return noCap('드라이브');
      const errs: string[] = [];
      const files = (await Promise.all(l.map(a => driveFind(a, body.q, 8).catch(e => { errs.push(`${a.label}: ${e.message}`); return []; })))).flat();
      return json({ files, errors: errs });
    }
    if (act === 'file_read') {
      const l = body.account ? accts.filter(a => a.id === body.account && caps(a).drive) : withCap('drive'); if (!l.length) return noCap('드라이브');
      let last = '';
      for (const a of l) { try { return json({ account: pub(a), ...(await fileRead(a, body.id)) }); } catch (e) { last = (e as Error).message; } }
      return json({ error: /404/.test(last) ? '그 파일을 찾지 못했어요(주소나 계정을 확인해 주세요)' : last }, 400);
    }
    if (act === 'yt_find') { const a = pickCap('youtube'); if (!a) return noCap('유튜브'); return json({ videos: await ytFind(a, body.q) }); }
    // 아래는 앱에서 [허락]을 누른 뒤에만 불러요
    if (act === 'gtask_add') { const a = pickCap('tasks', body.account); if (!a) return noCap('구글 할 일'); return json({ account: pub(a), ...(await taskAdd(a, body.title, body.due)) }); }
    if (act === 'gtask_done') { const a = accts.find(x => x.id === body.account && caps(x).tasks) || pickCap('tasks'); if (!a) return noCap('구글 할 일'); return json(await taskDone(a, body.id)); }
    if (act === 'sheet_append') {
      const l = body.account ? accts.filter(a => a.id === body.account && caps(a).sheets) : withCap('sheets'); if (!l.length) return noCap('시트');
      let last = '';
      for (const a of l) { try { return json({ account: pub(a), ...(await sheetAppend(a, body.id, body.values)) }); } catch (e) { last = (e as Error).message; } }
      return json({ error: last }, 400);
    }
    if (act === 'doc_create') { const a = pickCap('make', body.account); if (!a) return noCap('문서 만들기'); return json({ account: pub(a), ...(await docCreate(a, body.title, body.text)) }); }
    return json({ error: 'unknown action' }, 400);
  } catch (e) {
    return json({ error: String((e as Error).message || e).slice(0, 300) }, 500);
  }
});
