// 説明に入れる画像（images/）を撮り直す道具。アプリの見た目を変えたら、Playwright を入れて「node tools/shots.js」
// 画像は2倍の細かさで撮る（説明の中では半分の大きさで出して、クリックで大きくしたときもくっきり見えるように）
const { chromium } = require('playwright');
const path = require('path');
const OUT = path.join(__dirname, '..', 'images') + '/';
const URL = 'file://' + path.join(__dirname, '..', 'index.html');
(async () => {
  const b = await chromium.launch();
  const errs = [];
  async function page(book, h) {
    const ctx = await b.newContext({ viewport: { width: 1280, height: h || 820 }, deviceScaleFactor: 2 });
    const p = await ctx.newPage();
    p.on('pageerror', e => errs.push(e.message));
    // DTM編は空っぽから始まって、道具もステップで出てくるので、撮る前に用意する
    // 'compose'：＋ 楽器まで出した画面　'arrange'：道具を全部出した画面。どちらもメロディとコードのトラックを置く
    await p.addInitScript((n) => { localStorage.clear(); localStorage.setItem('zero8-dtm-reached', n); }, book === 'arrange' ? '11' : '2');
    await p.goto(URL); await p.waitForTimeout(300);
    await p.evaluate(() => {
      state.tracks.push(newTrack({ name: 'メロディ', role: 'melody', color: '#f2a541' }), newTrack({ name: 'コード', role: 'chord', color: '#7aa7e8' }));
      selectTrack(0); applyBookDaw();
    });
    await p.addStyleTag({ content: `.shot-mark{position:fixed;border:3px solid #ff7a00;border-radius:8px;box-shadow:0 0 0 2px rgba(255,255,255,.6);z-index:9999;pointer-events:none}
      .shot-badge{position:fixed;z-index:10000;min-width:24px;height:24px;padding:0 6px;border-radius:12px;background:#ff7a00;color:#fff;font:bold 14px sans-serif;display:flex;align-items:center;justify-content:center;box-shadow:0 1px 3px rgba(0,0,0,.5);pointer-events:none;white-space:nowrap}
      .daw-guide{display:none!important} #tooltip{display:none!important}` });
    return p;
  }
  // marks: [[selector or {x,y,w,h}, label]]  clip: selector or rect（余白 pad）
  async function shot(p, name, marks, clip, pad = 8) {
    await p.evaluate((marks) => {
      document.querySelectorAll('.shot-mark,.shot-badge').forEach(e => e.remove());
      for (const [sel, label, side] of marks) {
        let r;
        if (typeof sel === 'string') { const el = document.querySelector(sel); if (!el) { console.log('no ' + sel); continue; } r = el.getBoundingClientRect(); }
        else r = sel;
        const m = document.createElement('div'); m.className = 'shot-mark';
        Object.assign(m.style, { left: (r.x - 4) + 'px', top: (r.y - 4) + 'px', width: (r.width + 2) + 'px', height: (r.height + 2) + 'px' });
        document.body.append(m);
        const bd = document.createElement('div'); bd.className = 'shot-badge'; bd.textContent = label;
        Object.assign(bd.style, side === 'r' ? { left: (r.x + r.width - 8) + 'px', top: (r.y + r.height / 2 - 12) + 'px' } : { left: (r.x - 14) + 'px', top: (r.y - 16) + 'px' });   // 'r'：番号を右に出す
        document.body.append(bd);
      }
    }, marks);
    let r = typeof clip === 'string' ? await (await p.$(clip)).boundingBox() : clip;
    r = { x: Math.max(0, r.x - pad), y: Math.max(0, r.y - pad - 10), width: r.width + pad * 2, height: r.height + pad * 2 + 10 };
    await p.screenshot({ path: OUT + name, clip: r });
    console.log('ok', name);
  }
  const box = async (p, sel) => (await p.$(sel)).boundingBox();
  const union = (...rs) => { const x = Math.min(...rs.map(r => r.x)), y = Math.min(...rs.map(r => r.y)); return { x, y, width: Math.max(...rs.map(r => r.x + r.width)) - x, height: Math.max(...rs.map(r => r.y + r.height)) - y }; };

  // ---------- 最初のほうのステップ（c-） ----------
  let p = await page('compose');
  await shot(p, 'c-app.png', [['#explain', '説明'], ['#daw', '作曲画面'], ['.explain-head .toc-btn', '目次など']], { x: 0, y: 0, width: 1280, height: 820 }, 0);
  await p.evaluate(() => { state.tracks[1].notes = [[60,64,67],[59,62,67],[57,60,64],[57,60,65]].flatMap((c, k) => c.map(x => ({ pitch: x, start: k * 48, length: 48, velocity: 100 }))); selectTrack(1); });
  // 音を置く・長さ
  await p.evaluate(() => { selectTrack(0); state.tracks[0].notes = [{ pitch: 91, start: 24, length: 48, velocity: 100 }]; view.y = 0; render(); });
  const roll = await box(p, '#roll');
  const noteRect = await p.evaluate(() => { const n = state.tracks[0].notes[0]; const r = $('roll').getBoundingClientRect(); return { x: r.left + timeToX(n.start), y: r.top + pitchToY(n.pitch), w: n.length * view.unitW }; }).catch(() => null);
  if (noteRect) await shot(p, 'c-note.png', [[{ x: noteRect.x - 2, y: noteRect.y - 2, width: noteRect.w + 4, height: 18 }, '1'], [{ x: noteRect.x + noteRect.w - 6, y: noteRect.y - 2, width: 10, height: 18 }, '2']], { x: roll.x, y: noteRect.y - 120, width: 520, height: 260 });
  // コードを光らせる
  await p.evaluate(() => { setHighlight('track'); selectTrack(0); state.tracks[0].notes = [64, 67, 65, 62].map((x, k) => ({ pitch: x + 12, start: k * 24, length: 24, velocity: 100 })); render(); });
  const hlr = await box(p, 'label:has(#hl)');
  await shot(p, 'c-hl.png', [['label:has(#hl)', '1']], union(hlr, { x: roll.x, y: roll.y, width: 620, height: 330 }));
  await shot(p, 'c-inst.png', [['.track:nth-child(1) select.inst', '音色'], ['.track:nth-child(2) select.inst', '音色']], '#tracks');
  await p.context().close();

  // ---------- 道具が全部出たあと（a-） ----------
  // ---------- ドラム：ここが1小節 ----------
  p = await page('compose', 900);
  await p.evaluate(() => {
    state.tracks.length = 0; state.current = 0;
    addTrack("drum");
    state.tracks[0].notes = [0, 12, 24, 36].map((t) => ({ pitch: 0, start: t, length: 3, velocity: 110 }));
    state.grid = 3; view.unitW = 9; render();
  });
  const r3 = await box(p, '#roll');
  const bar = await p.evaluate(() => ({ x: timeToX(0), w: 48 * view.unitW, beat: 12 * view.unitW, y0: pitchToY(0), rowH: pitchToY(1) - pitchToY(0) }));
  const rowH = Math.abs(bar.rowH) || 20;
  await shot(p, 'd-bar.png', [
    [{ x: r3.x + bar.x + 2, y: r3.y + 30, width: bar.w - 4, height: rowH * 5 }, 'ここが1小節（16マス）', 'r'],
    [{ x: r3.x + bar.x + 2, y: r3.y + 40 + rowH * 6, width: bar.beat - 4, height: rowH * 2 }, '1拍（4マス）', 'r']
  ], { x: r3.x, y: r3.y, width: Math.min(r3.width, bar.x + bar.w * 1.75), height: rowH * 9 + 40 }, 12);
  await p.context().close();

  // ---------- コード：打ち込んだあとの画面（4小節・8小節） ----------
  for (const [file, bars] of [['d-chord4.png', 4], ['d-chord8.png', 8]]) {
    p = await page('compose', 900);
    await p.evaluate((bars) => {
      state.tracks.length = 0; state.current = 0;
      addTrack("inst");
      state.tracks[0].name = "コード";
      const C = [[60, 64, 67], [55, 59, 62], [57, 60, 64], [53, 57, 60]];
      state.tracks[0].notes = [];
      for (let k = 0; k < bars; k++) for (const x of C[k % 4]) state.tracks[0].notes.push({ pitch: x, start: k * 48, length: 48, velocity: 100 });
      selectTrack(0);
      view.unitW = (W - KEY_W) / (bars * 48); view.x = 0;
      view.y = (TOP - 69) * ROW_H; render();
    }, bars);
    const rr = await box(p, '#roll');
    const ys = await p.evaluate(() => ({ top: pitchToY(69), bottom: pitchToY(51) }));
    await shot(p, file, [], { x: rr.x, y: rr.y, width: rr.width, height: Math.min(rr.height, ys.bottom + 10) }, 0);
    await p.context().close();
  }

  // ---------- ベース：打ち込んだあとの画面（4小節） ----------
  p = await page('compose', 900);
  await p.evaluate(() => {
    state.tracks.length = 0; state.current = 0;
    addTrack("synth");
    state.tracks[0].name = "ベース";
    state.tracks[0].notes = [48, 43, 45, 41].map((x, k) => ({ pitch: x, start: k * 48, length: 48, velocity: 100 }));
    selectTrack(0); state.synthOpen = null;
    view.unitW = (W - KEY_W) / (4 * 48); view.x = 0;
    view.y = (TOP - 52) * ROW_H; render();
  });
  const rb = await box(p, '#roll');
  const yb = await p.evaluate(() => pitchToY(38));
  await shot(p, 'd-bass4.png', [], { x: rb.x, y: rb.y, width: rb.width, height: Math.min(rb.height, yb + 10) }, 0);
  await p.context().close();

  p = await page('arrange', 1500);
  await shot(p, 'a-add.png', [['.add-track', '1'], ['.track:nth-child(1) .name', '2回クリックで名前']], union(await box(p, '#tracks'), await box(p, '.add-track')));
  await p.click('#add-drum'); await p.waitForTimeout(100);
  await shot(p, 'a-drum.png', [['#pads .pad-grid', '1'], ['#pattern', '2'], ['#pads [data-action=pattern]', '3']], '#pads');
  // コードパッド
  await p.evaluate(() => { selectTrack(1); state.tracks[1].notes = [[60,64,67],[55,59,62],[57,60,64],[53,57,60]].flatMap((c, k) => c.map(x => ({ pitch: x, start: k * 48, length: 48, velocity: 100 }))); state.chordSeq = [{ deg: 0 }, { deg: 4 }, { deg: 5 }, { deg: 3 }]; render(); });
  await shot(p, 'a-chordpads.png', [['#chordpads .pad-grid', '1'], ['#chordpads .seq', '2'], ['#rhythm', '3'], ['#chordpads [data-action=seq-insert]', '4']], union(await box(p, '#chordpads .pads-title'), await box(p, '#chordpads [data-action=rhythm]')));
  // ベース
  await p.click('#add-synth'); await p.waitForTimeout(150);
  await p.evaluate(() => { state.synthOpen = null; render(); });
  await p.evaluate(() => document.querySelector('#chordpads [data-action=bass]').scrollIntoView({ block: 'center' }));
  await shot(p, 'a-bass.png', [['#bass-pattern', '1'], ['#chordpads [data-action=bass]', '2']], union(await box(p, '#chordpads .bass-title'), await box(p, '#chordpads [data-action=bass]')));
  // シンセ
  await p.evaluate(() => { state.synthOpen = state.current; render(); });
  await p.waitForTimeout(200);
  await shot(p, 'a-synth.png', [['#synth select[data-preset]', '1'], ['#synth [data-syn=test]', '2'], ['#synth .syn-card:nth-of-type(1)', '3'], ['#synth .env-card', '4']], { x: (await box(p, '#synth')).x, y: (await box(p, '#synth')).y, width: (await box(p, '#synth')).width, height: 470 });
  // エフェクト（Reverb）
  await p.evaluate(() => { const t = state.tracks[state.current]; t.synth.fx.reverb.on = true; render(); const el = [...document.querySelectorAll('#synth .syn-card.fx')].find(e => e.textContent.includes('Reverb')); el.id = 'rev-card'; el.scrollIntoView({ block: 'center' }); });
  await p.waitForTimeout(200);
  const rev = await box(p, '#rev-card');
  await shot(p, 'a-reverb.png', [['#rev-card input[type=checkbox]', 'ON'], ['#rev-card .dials, #rev-card .knob', '2']], { x: rev.x - 230, y: rev.y - 60, width: rev.width + 460, height: rev.height + 80 });
  await p.evaluate(() => { state.synthOpen = null; render(); });
  // 重ねる
  await shot(p, 'a-stack.png', [['.sel-tools [data-interval=third]', '1'], ['.sel-new', '2']], await box(p, '.toolbar'), 4);
  // トラックの細かい設定
  await shot(p, 'a-mix.png', [['.track.selected [data-prop=pan]', 'パン'], ['.track.selected [data-prop=send]', '響き'], ['.track.selected [data-action=duck]', '3'], ['.track.selected [data-action=fx]', '4']], '.track.selected');
  // ファイル
  await p.click('#filemenu summary'); await p.waitForTimeout(100);
  await shot(p, 'a-file.png', [['[data-file=wav]', '1']], union(await box(p, '#filemenu summary'), await box(p, '.filemenu-list')));
  await p.click('#filemenu summary');
  // FX
  await p.click('#add-fx'); await p.waitForTimeout(100);
  await p.evaluate(() => { const t = state.tracks[state.current]; t.notes = [{ pitch: 3, start: 96, length: 96, velocity: 100 }, { pitch: 0, start: 192, length: 24, velocity: 100 }]; view.y = 0; render(); });
  const fr = await box(p, '#roll');
  await shot(p, 'a-fx.png', [[{ x: fr.x, y: fr.y + 24, width: 80, height: 160 }, '1'], [{ x: fr.x + await p.evaluate(() => timeToX(96)), y: fr.y + 24 + 3 * 20, width: await p.evaluate(() => 96 * view.unitW), height: 20 }, '2'], [{ x: fr.x + await p.evaluate(() => timeToX(192)), y: fr.y + 24, width: await p.evaluate(() => 24 * view.unitW), height: 20 }, '3']], { x: fr.x, y: fr.y, width: 900, height: 230 });
  // ループ
  await p.evaluate(() => setLoop(3, 5));
  const rr = await box(p, '#roll');
  await shot(p, 'a-loop.png', [[{ x: rr.x + 80, y: rr.y, width: 820, height: 22 }, '小節番号の所をドラッグ']], { x: rr.x, y: rr.y, width: 900, height: 150 });

  // ---------- トラックの説明用 ----------
  p = await page('compose', 1100);
  await p.evaluate(() => {
    state.tracks[1].notes = [[60,64,67],[59,62,67],[57,60,64],[57,60,65]].flatMap((c, k) => c.map((x) => ({ pitch: x, start: k * 48, length: 48, velocity: 100 })));
    state.tracks[0].notes = [72, 74, 76, 79].map((x, k) => ({ pitch: x, start: k * 12, length: 12, velocity: 100 }));
    selectTrack(0); render(); view.y = (TOP - 81) * ROW_H; render();
  });
  await shot(p, 'c-track-parts.png', [['.track:nth-child(1) .name', '1'], ['.track:nth-child(1) [data-action=mute]', '2'], ['.track:nth-child(1) [data-action=solo]', '3'], ['.track:nth-child(1) [data-action=remove]', '4'], ['.track:nth-child(1) select.inst', '5'], ['.track:nth-child(1) .vol', '6'], ['.add-track', '7']], union(await box(p, '#tracks'), await box(p, '.add-track')), 14);
  const r2 = await box(p, '#roll');
  const ghost = await p.evaluate(() => ({ x: timeToX(0), y: pitchToY(67), w: 48 * view.unitW * 2, h: pitchToY(59) - pitchToY(67) + 20 }));
  const mine = await p.evaluate(() => ({ x: timeToX(0), y: pitchToY(79), w: 48 * view.unitW, h: pitchToY(72) - pitchToY(79) + 20 }));
  await shot(p, 'c-track-ghost.png', [[{ x: r2.x + mine.x, y: r2.y + mine.y, width: mine.w, height: mine.h }, '1'], [{ x: r2.x + ghost.x, y: r2.y + ghost.y, width: ghost.w, height: ghost.h }, '2']], { x: r2.x, y: r2.y, width: 620, height: Math.min(r2.height, ghost.y + ghost.h + 40) });
  await p.context().close();

  p = await page('arrange', 1500);
  await p.click('#add-synth'); await p.waitForTimeout(100);
  await p.evaluate(() => { state.synthOpen = null; render(); });
  await p.click('#add-drum'); await p.click('#add-fx'); await p.waitForTimeout(100);
  await p.evaluate(() => { selectTrack(0); });
  await shot(p, 'a-track-kinds.png', [['.track:nth-child(1) .kind, .track:nth-child(1) select.inst', '楽器'], ['.track:nth-child(3) select.inst', 'シンセ'], ['.track:nth-child(4) .kind', 'ドラム'], ['.track:nth-child(5) .kind', 'FX']], union(await box(p, '#tracks'), await box(p, '.add-track')), 14);
  await shot(p, 'a-track-tools.png', [['.track.selected .meter', '1', 'r'], ['.track.selected label:has([data-prop=pan])', '2', 'r'], ['.track.selected label:has([data-prop=send])', '3', 'r'], ['.track.selected label:has([data-prop=btp])', '4', 'r'], ['.track.selected [data-action=duck]', '5', 'r'], ['.track.selected [data-action=fx]', '6', 'r'], ['.track.selected .track-tools > .tool-row', '7', 'r']], '.track.selected', 18);
  console.log(errs);
  await b.close();
})();
