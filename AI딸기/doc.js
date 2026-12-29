// AI 딸기 — 📄 보낸 문서를 쪽마다 그림으로 바꿔 두고 바로 보기 (v0.42.0, 사용자 요청 2026-12-29)
//  · PDF · 한글(HWP·HWPX) · 워드(DOCX) · 엑셀(XLSX·XLS·CSV) · TXT. 모두 이 기기 안에서 바꿔요(밖으로 안 보내요, 무료).
//  · 그림은 보관함 파일 줄에 함께 둬요: f.np = 쪽 수, f.pages = [쪽 그림]. sync.js가 서버(ddalgi/<내 id>/<파일 id>_p1 …)에도 올려서
//    다른 기기에서는 바꾸지 않고 그림만 받아 봐요. 원본 파일도 그대로 남겨요.
//  · 바꾸는 도구는 lib/doc/ 에 있고 문서를 처음 바꿀 때만 받아요(한글용은 약 12MB).
window.DocView = (() => {
  const BASE = new URL('lib/doc/', document.baseURI).href;
  const MAXP = 100, W = 1500; // 한 문서 100쪽까지, 그림 가로 1500점(글자를 키워 봐도 또렷하게)
  const ext = n => (/\.([a-z0-9]+)$/i.exec(n || '')?.[1] || '').toLowerCase();
  const KIND = { pdf: 'pdf', hwp: 'hwp', hwpx: 'hwp', docx: 'docx', xlsx: 'xls', xls: 'xls', xlsm: 'xls', csv: 'xls', txt: 'txt' };
  const kind = f => KIND[ext(f?.name)] || (f?.type === 'application/pdf' ? 'pdf' : '');
  const can = f => !!kind(f);
  const js = {}, script = src => js[src] ||= new Promise((ok, no) => { const s = document.createElement('script'); s.src = src; s.onload = ok; s.onerror = () => { delete js[src]; s.remove(); no(new Error('문서 보는 도구를 받지 못했어요. 인터넷을 확인해 주세요')); }; document.head.append(s); });
  const breathe = () => new Promise(r => setTimeout(r)); // 쪽 사이마다 화면이 멈추지 않게 숨 고르기

  // 캔버스 → 그림 파일 (webp가 안 되는 브라우저는 jpg)
  const shot = cv => new Promise((ok, no) => cv.toBlob(b => b?.type === 'image/webp' ? ok(b) : cv.toBlob(j => j ? ok(j) : no(new Error('그림으로 저장하지 못했어요')), 'image/jpeg', .88), 'image/webp', .85));
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = Math.round(w); c.height = Math.round(h); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); return [c, x]; };
  // SVG 글자 → 그림. <img>로 열어서 안에 든 스크립트는 절대 안 돌아요
  async function svgShot(svg, w, h) {
    const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
    await im.decode().catch(() => { throw new Error('이 쪽을 그리지 못했어요'); });
    const k = Math.min(W / w, 8000 / h), [c, x] = canvas(w * k, h * k); x.drawImage(im, 0, 0, c.width, c.height); return shot(c);
  }
  // 화면 요소 → 그림 (워드·엑셀·글). 너무 길면 A4 세 장 길이로 나눠요
  async function elShot(el, css, out) {
    const r = el.getBoundingClientRect(), w = Math.ceil(r.width), h = Math.ceil(r.height), step = Math.ceil(w * 1.415 * 3);
    const body = new XMLSerializer().serializeToString(el), style = `<style>${css.replace(/&/g, '&amp;').replace(/</g, '&lt;')}</style>`;
    for (let y = 0; y < h && out.length < MAXP; y += step) {
      const hh = Math.min(step, h - y);
      out.push(await svgShot(`<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${hh}"><foreignObject x="0" y="${-y}" width="${w}" height="${h}"><div xmlns="http://www.w3.org/1999/xhtml" style="background:#fff;color:#000">${style}${body}</div></foreignObject></svg>`, w, hh)); await breathe();
    }
  }
  const stage = () => { const d = document.createElement('div'); d.className = 'dv-stage'; d.setAttribute('aria-hidden', 'true'); document.body.append(d); return d; }; // 화면 밖에서 그리는 곳

  // ── 종류마다 그리기: (파일, 한 쪽 됐다고 알리기) → [그림들] ──
  let pdfLib, hwpLib;
  const draw = {
    async pdf(f, tick) {
      pdfLib ||= import(BASE + 'pdf.min.mjs').then(m => { m.GlobalWorkerOptions.workerSrc = BASE + 'pdf.worker.min.mjs'; return m; });
      const m = await pdfLib.catch(e => { pdfLib = null; throw e; }), out = [];
      const task = m.getDocument({ data: new Uint8Array(await f.arrayBuffer()), cMapUrl: BASE + 'cmaps/', cMapPacked: true, standardFontDataUrl: BASE + 'standard_fonts/', wasmUrl: BASE + 'wasm/' });
      try {
        const doc = await task.promise, n = Math.min(doc.numPages, MAXP); out.total = doc.numPages;
        for (let i = 1; i <= n; i++) {
          const p = await doc.getPage(i), v0 = p.getViewport({ scale: 1 }), v = p.getViewport({ scale: Math.min(W / v0.width, 8000 / v0.height) }), [c, x] = canvas(v.width, v.height);
          await p.render({ canvas: c, canvasContext: x, viewport: v }).promise; out.push(await shot(c)); p.cleanup(); tick(i, n); await breathe();
        }
      } catch (e) { throw e?.name === 'PasswordException' ? new Error('암호가 걸린 PDF라 그림으로 못 바꿔요') : e; } finally { task.destroy(); }
      return out;
    },
    async hwp(f, tick) {
      hwpLib ||= (async () => {
        const m = await import(BASE + 'rhwp.js'), r = await fetch(BASE + 'rhwp_bg.wasm.gz'); if (!r.ok) throw new Error('한글 보는 도구를 받지 못했어요');
        const raw = new Uint8Array(await r.arrayBuffer()), z = raw[0] === 0x1f && raw[1] === 0x8b; // 서버가 미리 풀어 주는 경우도 있어요
        const wasm = z ? await new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer() : raw;
        const x = document.createElement('canvas').getContext('2d'); globalThis.measureTextWidth = (font, t) => { if (x._f !== font) x.font = x._f = font; return x.measureText(t).width; }; // 글자 너비 재기(없으면 글자가 겹쳐요)
        await m.default({ module_or_path: wasm }); return m;
      })();
      const m = await hwpLib.catch(e => { hwpLib = null; throw e; }), out = []; let d;
      try { d = new m.HwpDocument(new Uint8Array(await f.arrayBuffer())); } catch (e) { throw new Error(/password|encrypt|암호|배포/i.test(String(e)) ? '암호가 걸린 한글 파일이라 그림으로 못 바꿔요' : '이 한글 파일은 열지 못했어요'); }
      try {
        const n = Math.min(out.total = d.pageCount(), MAXP);
        for (let i = 0; i < n; i++) {
          const s = d.renderPageSvg(i), g = k => +new RegExp(`<svg[^>]*\\s${k}="([\\d.]+)`).exec(s)?.[1];
          out.push(await svgShot(s, g('width') || 794, g('height') || 1123)); tick(i + 1, n); await breathe();
        }
      } finally { d.free(); }
      return out;
    },
    async docx(f, tick) {
      if (!window.JSZip) await script('lib/jszip.min.js'); await script(BASE + 'docx-preview.min.js');
      const box = stage(), st = document.createElement('div'), out = []; box.append(st); const body = box.appendChild(document.createElement('div'));
      try {
        await docx.renderAsync(await f.arrayBuffer(), body, st, { inWrapper: false, ignoreLastRenderedPageBreak: false, useBase64URL: true, renderAltChunks: false, experimental: true })
          .catch(() => { throw new Error('이 워드 파일은 열지 못했어요'); });
        await Promise.all([...body.querySelectorAll('img')].map(i => i.decode().catch(() => {})));
        const css = [...st.querySelectorAll('style')].map(s => s.textContent).join('\n'), ps = [...body.querySelectorAll('section.docx')];
        for (let i = 0; i < ps.length && out.length < MAXP; i++) { await elShot(ps[i], css, out); tick(i + 1, ps.length); }
        out.total = Math.max(ps.length, out.length);
      } finally { box.remove(); }
      return out;
    },
    async xls(f, tick) {
      if (!window.XLSX) await script('lib/xlsx.full.min.js');
      const buf = await f.arrayBuffer(); let wb;
      try {
        if (ext(f.name) === 'csv') { let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('euc-kr').decode(buf); } wb = XLSX.read(t, { type: 'string', raw: true }); } // 한글 엑셀이 만든 csv는 옛 글자표(euc-kr)
        else wb = XLSX.read(buf, { type: 'array' });
      } catch (e) { throw new Error(/password|encrypt/i.test(String(e)) ? '암호가 걸린 엑셀이라 그림으로 못 바꿔요' : '이 엑셀 파일은 열지 못했어요'); }
      const css = `.dvx{display:inline-block;padding:18px;font:14px/1.45 'Malgun Gothic','Apple SD Gothic Neo',sans-serif}.dvx b{display:block;margin:0 0 8px;font-size:16px}.dvx table{border-collapse:collapse}.dvx td{border:1px solid #b9b9b9;padding:3px 7px;white-space:pre-wrap;word-break:keep-all;max-width:420px;min-width:26px;height:20px;vertical-align:middle}`;
      const box = stage(), sty = document.createElement('style'), out = []; sty.textContent = css; box.append(sty); let more = false;
      try {
        const names = wb.SheetNames.filter((n, i) => !wb.Workbook?.Sheets?.[i]?.Hidden);
        for (let si = 0; si < names.length && !more; si++) {
          const ws = wb.Sheets[names[si]]; let R = -1, C = -1; const s0 = XLSX.utils.decode_range(ws['!ref'] || 'A1').s;
          for (const k in ws) if (k[0] !== '!' && ws[k] && String(ws[k].w ?? ws[k].v ?? '') !== '') { const c = XLSX.utils.decode_cell(k); R = Math.max(R, c.r); C = Math.max(C, c.c); } // 진짜 글자가 있는 데까지만
          if (R < 0) continue;
          const mg = {}, skip = new Set(); (ws['!merges'] || []).forEach(({ s, e }) => { mg[s.r + ',' + s.c] = [Math.min(e.r, R) - s.r + 1, Math.min(e.c, C) - s.c + 1]; for (let r = s.r; r <= Math.min(e.r, R); r++) for (let c = s.c; c <= Math.min(e.c, C); c++) if (r !== s.r || c !== s.c) skip.add(r + ',' + c); });
          for (let r0 = s0.r; r0 <= R; ) { // 45줄쯤마다 한 쪽, 합친 칸은 가르지 않아요
            let r1 = Math.min(r0 + 44, R), grew = true;
            while (grew) { grew = false; for (const k in mg) { const [r] = k.split(',').map(Number), e = r + mg[k][0] - 1; if (r <= r1 && r >= r0 && e > r1) { r1 = e; grew = true; } } }
            if (out.length >= MAXP) { more = true; break; }
            let h = `<b>${esc(names[si])}</b><table><tbody>`;
            for (let r = r0; r <= r1; r++) { h += '<tr>'; for (let c = s0.c; c <= C; c++) { if (skip.has(r + ',' + c)) continue; const x = ws[XLSX.utils.encode_cell({ r, c })], m = mg[r + ',' + c], v = x ? String(x.w ?? x.v ?? '') : ''; h += `<td${m ? ` rowspan="${m[0]}" colspan="${m[1]}"` : ''}${` style="${x?.t === 'n' ? 'text-align:right;' : ''}${v.length <= 24 && !v.includes('\n') ? 'white-space:pre' : ''}"`}>${esc(v)}</td>`; } h += '</tr>'; }
            const el = document.createElement('div'); el.className = 'dvx'; el.innerHTML = h + '</tbody></table>'; box.append(el);
            await elShot(el, css, out); el.remove(); r0 = r1 + 1;
          }
          tick(si + 1, names.length);
        }
      } finally { box.remove(); }
      if (!out.length) throw new Error('내용이 빈 엑셀이에요');
      out.total = more ? out.length + 1 : out.length; return out;
    },
    async txt(f, tick) {
      const buf = await f.arrayBuffer(); let t; try { t = new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { t = new TextDecoder('euc-kr').decode(buf); }
      const css = `.dvt{width:794px;box-sizing:border-box;padding:56px 60px;font:17px/1.7 'Malgun Gothic','Apple SD Gothic Neo',sans-serif;white-space:pre-wrap;word-break:break-word}`, box = stage(), sty = document.createElement('style'), out = []; sty.textContent = css; box.append(sty);
      const ls = t.replace(/[\0-\x08\x0b\x0c\x0e-\x1f]/g, '').split(/\r?\n/), n = Math.ceil(ls.length / 45);
      try { for (let i = 0; i < n && out.length < MAXP; i++) { const el = document.createElement('div'); el.className = 'dvt'; el.textContent = ls.slice(i * 45, i * 45 + 45).join('\n') || ' '; box.append(el); await elShot(el, css, out); el.remove(); tick(i + 1, n); } } finally { box.remove(); }
      out.total = Math.max(n, out.length); return out;
    },
  };

  // ── 바꾸기 줄 세우기: 한 번에 하나씩 ──
  let line = Promise.resolve(); const doing = {}, prog = {};
  const rec = id => IDB.get('files', id).catch(() => null);
  let wq = Promise.resolve(); // 같은 줄을 동시에 고쳐 서로 덮지 않게
  const patch = (id, fn) => wq = wq.catch(() => {}).then(async () => { const r = await rec(id); if (!r) return null; fn(r); await IDB.put('files', r); return r; });
  function make(id) { // 이미 그림이 있으면 그대로, 바꾸는 중이면 그 일을 기다려요
    return doing[id] ||= (line = line.catch(() => {}).then(async () => {
      const r = await rec(id); if (!r) throw new Error('지웠거나 못 찾은 문서예요'); if (r.np) return r;
      const b = r.blob || await window.VSync?.fetchFile(id).catch(() => null); if (!b) throw new Error('문서를 받지 못했어요. 인터넷을 확인해 주세요');
      const out = await draw[kind(r)](new File([b], r.name, { type: r.type }), (i, n) => { prog[id] = `${i} / ${n}쪽`; const s = $(`.dv[data-id="${id}"] .dv-wait small`); if (s) s.textContent = prog[id]; });
      if (!out.length) throw new Error('보여 줄 쪽이 없어요');
      const done = await patch(id, x => { x.pages = [...out]; x.np = out.length; x.pt = out.total || out.length; }); // 바꾸는 사이에 지웠으면 다시 만들지 않아요
      if (!done) throw new Error('지운 문서예요');
      window.VSync?.soon(500); return done;
    }).finally(() => { delete doing[id]; delete prog[id]; }));
  }
  const queue = id => { make(id).catch(e => console.warn('[딸기] 문서 그림', e?.message || e)); }; // 실패해도 조용히 — 열 때 다시 해 보고 까닭을 알려요

  async function page(id, i) { // i번째 쪽 그림 (다른 기기에서 바꾼 것은 볼 때 받아요)
    const r = await rec(id); if (r?.pages?.[i]) return r.pages[i];
    const b = await window.VSync?.fetchPage(id, i).catch(() => null); if (!b) return null;
    patch(id, x => { x.pages = Array.from({ length: x.np || 0 }, (_, k) => x.pages?.[k] || null); if (i < x.pages.length) x.pages[i] = b; }).catch(() => {}); return b;
  }

  // ── 보기 화면 ──
  let shut = null;
  async function open(id, more) {
    shut?.(); const r = await rec(id); if (!r) return toast('지웠거나 못 찾은 문서예요');
    const urls = []; let z = 1, io;
    phone.insertAdjacentHTML('beforeend', `<section class="dv" data-id="${esc(id)}" role="dialog" aria-label="문서 보기"><header><button data-dv="x" aria-label="닫기">✕</button><b>${esc(r.name)}</b><span class="dv-n"></span>
      <button data-dv="-" aria-label="작게">－</button><button data-dv="+" aria-label="크게">＋</button>${more ? '<button data-dv="m" aria-label="저장·지우기">⋯</button>' : '<button data-dv="s" aria-label="원본 저장">⬇️</button>'}</header><div class="dv-b"></div></section>`);
    const v = phone.lastElementChild, body = v.querySelector('.dv-b'), num = v.querySelector('.dv-n');
    const key = e => { if (e.key === 'Escape') shut?.(); };
    const close = shut = () => { io?.disconnect(); urls.forEach(u => URL.revokeObjectURL(u)); v.remove(); removeEventListener('keydown', key); if (shut === close) shut = null; }; addEventListener('keydown', key);
    const save = async () => { const u = await fileUrl(id); if (!u) return toast('원본을 받지 못했어요. 인터넷을 확인해 주세요'); const a = document.createElement('a'); a.href = u; a.download = r.name; a.click(); };
    v.onclick = e => {
      const k = e.target.closest('[data-dv]')?.dataset.dv; if (!k) return; buzz();
      if (k === 'x') close(); if (k === 's') save(); if (k === 'r') show(); if (k === 'm') { close(); more(); }
      if (k === '+' || k === '-') { const mid = (body.scrollTop + body.clientHeight / 2) / body.scrollHeight; z = Math.min(3, Math.max(1, z + (k === '+' ? .5 : -.5))); body.style.setProperty('--z', z); body.scrollTop = mid * body.scrollHeight - body.clientHeight / 2; body.scrollLeft = (body.scrollWidth - body.clientWidth) / 2; }
    };
    async function show() {
      body.innerHTML = `<div class="dv-wait">🍓 문서를 그림으로 바꾸고 있어요<small>${prog[id] || '한글 파일은 처음 한 번만 조금 걸려요'}</small></div>`;
      let x; try { x = r.np ? r : await make(id); } catch (e) { console.warn('[딸기] 문서 그림', e); if (v.isConnected) body.innerHTML = `<div class="dv-wait">😥 ${esc(/[가-힣]/.test(e?.message || '') ? e.message : '이 문서는 그림으로 바꾸지 못했어요')}<small>원본 파일은 그대로 있어요</small><div class="btns"><button class="btn white" data-dv="r">다시 해 보기</button><button class="btn berry" data-dv="s">⬇️ 원본 저장</button></div></div>`; return; }
      if (!v.isConnected) return;
      body.innerHTML = Array.from({ length: x.np }, (_, i) => `<div class="dv-p" data-i="${i}"><img alt="${i + 1}쪽"></div>`).join('') + (x.pt > x.np ? `<div class="dv-wait"><small>앞 ${x.np}쪽까지만 그림으로 바꿨어요. 나머지는 원본에서 봐 주세요</small></div>` : '');
      num.textContent = `1 / ${x.np}`;
      io = new IntersectionObserver(es => es.forEach(async e => { // 보일 때쯤 그 쪽만 불러요
        const p = e.target; if (!e.isIntersecting || p.dataset.on) return; p.dataset.on = 1;
        const b = await page(id, +p.dataset.i); if (!v.isConnected) return;
        if (!b) { delete p.dataset.on; p.classList.add('dv-no'); return; } p.classList.remove('dv-no');
        const u = URL.createObjectURL(b); urls.push(u); const im = p.firstElementChild; im.onload = () => p.classList.add('dv-ok'); im.src = u;
      }), { root: body, rootMargin: '800px 0px' });
      body.querySelectorAll('.dv-p').forEach(p => io.observe(p));
      body.onscroll = () => { const y = body.scrollTop + body.clientHeight / 2; let n = 1; for (const p of body.querySelectorAll('.dv-p')) if (p.offsetTop <= y) n = +p.dataset.i + 1; num.textContent = `${n} / ${x.np}`; };
    }
    await show();
  }
  // 💬 대화 속 📄 문서를 누르면 바로 보기
  phone.addEventListener('click', e => { const d = e.target.closest('.bubble [data-doc]'); if (d) { buzz(); open(d.dataset.doc); } });
  return { can, queue, open, make, close: () => shut?.() };
})();
