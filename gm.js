// ================================================
// 本物の楽器の音色（FluidR3 GM）
// ================================================
// FluidR3 GM：Frank Wen さんが作った、General MIDI の楽器128種類の音（MIT ライセンス）
// それを Benjamin Gleitzman さんが、ブラウザで鳴らせる形（MIDI.js の形）にしたものを、
// 選んだときにネットから読み込む（アプリには入れていない）
// https://github.com/gleitz/midi-js-soundfonts
//
// 楽器トラックの音色が "gm:楽器の名前" のとき、ここの音で鳴らす
// 読み込みが終わるまでは、かわりに用意したピアノで鳴る
const GM_BASE = "https://gleitz.github.io/midi-js-soundfonts/FluidR3_GM/";

// [楽器の名前（読み込むファイルの名前）, 日本語の名前]。並び順が General MIDI のプログラム番号（0〜127）
// 8個ずつで1つの仲間（GM_FAMILIES）
const GM_LIST = [
  ["acoustic_grand_piano", "グランドピアノ"], ["bright_acoustic_piano", "ブライトピアノ"], ["electric_grand_piano", "エレクトリック・グランド"], ["honkytonk_piano", "ホンキートンク・ピアノ"],
  ["electric_piano_1", "エレピ1（ローズ系）"], ["electric_piano_2", "エレピ2（FM系）"], ["harpsichord", "チェンバロ"], ["clavinet", "クラビネット"],
  ["celesta", "チェレスタ"], ["glockenspiel", "グロッケン（鉄琴）"], ["music_box", "オルゴール"], ["vibraphone", "ビブラフォン"],
  ["marimba", "マリンバ"], ["xylophone", "シロフォン（木琴）"], ["tubular_bells", "チューブラーベル"], ["dulcimer", "ダルシマー"],
  ["drawbar_organ", "ドローバー・オルガン"], ["percussive_organ", "パーカッシブ・オルガン"], ["rock_organ", "ロック・オルガン"], ["church_organ", "パイプオルガン"],
  ["reed_organ", "リードオルガン"], ["accordion", "アコーディオン"], ["harmonica", "ハーモニカ"], ["tango_accordion", "バンドネオン"],
  ["acoustic_guitar_nylon", "ガットギター"], ["acoustic_guitar_steel", "アコギ（スチール弦）"], ["electric_guitar_jazz", "ジャズギター"], ["electric_guitar_clean", "エレキギター（クリーン）"],
  ["electric_guitar_muted", "エレキギター（ミュート）"], ["overdriven_guitar", "オーバードライブ・ギター"], ["distortion_guitar", "ディストーション・ギター"], ["guitar_harmonics", "ギター・ハーモニクス"],
  ["acoustic_bass", "ウッドベース"], ["electric_bass_finger", "エレキベース（指弾き）"], ["electric_bass_pick", "エレキベース（ピック）"], ["fretless_bass", "フレットレス・ベース"],
  ["slap_bass_1", "スラップベース1"], ["slap_bass_2", "スラップベース2"], ["synth_bass_1", "シンセベース1"], ["synth_bass_2", "シンセベース2"],
  ["violin", "バイオリン"], ["viola", "ビオラ"], ["cello", "チェロ"], ["contrabass", "コントラバス"],
  ["tremolo_strings", "トレモロ・ストリングス"], ["pizzicato_strings", "ピチカート"], ["orchestral_harp", "ハープ"], ["timpani", "ティンパニ"],
  ["string_ensemble_1", "ストリングス1"], ["string_ensemble_2", "ストリングス2"], ["synth_strings_1", "シンセストリングス1"], ["synth_strings_2", "シンセストリングス2"],
  ["choir_aahs", "コーラス（アー）"], ["voice_oohs", "コーラス（ウー）"], ["synth_choir", "シンセ・コーラス"], ["orchestra_hit", "オーケストラヒット"],
  ["trumpet", "トランペット"], ["trombone", "トロンボーン"], ["tuba", "チューバ"], ["muted_trumpet", "ミュート・トランペット"],
  ["french_horn", "ホルン"], ["brass_section", "ブラス・セクション"], ["synth_brass_1", "シンセブラス1"], ["synth_brass_2", "シンセブラス2"],
  ["soprano_sax", "ソプラノ・サックス"], ["alto_sax", "アルト・サックス"], ["tenor_sax", "テナー・サックス"], ["baritone_sax", "バリトン・サックス"],
  ["oboe", "オーボエ"], ["english_horn", "イングリッシュホルン"], ["bassoon", "ファゴット"], ["clarinet", "クラリネット"],
  ["piccolo", "ピッコロ"], ["flute", "フルート"], ["recorder", "リコーダー"], ["pan_flute", "パンフルート"],
  ["blown_bottle", "ボトル（ビンを吹く音）"], ["shakuhachi", "尺八"], ["whistle", "口笛"], ["ocarina", "オカリナ"],
  ["lead_1_square", "シンセリード（矩形）"], ["lead_2_sawtooth", "シンセリード（ノコギリ）"], ["lead_3_calliope", "シンセリード（カリオペ）"], ["lead_4_chiff", "シンセリード（チフ）"],
  ["lead_5_charang", "シンセリード（チャラン）"], ["lead_6_voice", "シンセリード（ボイス）"], ["lead_7_fifths", "シンセリード（5度）"], ["lead_8_bass__lead", "シンセリード（ベース＋リード）"],
  ["pad_1_new_age", "パッド（ニューエイジ）"], ["pad_2_warm", "パッド（ウォーム）"], ["pad_3_polysynth", "パッド（ポリシンセ）"], ["pad_4_choir", "パッド（クワイア）"],
  ["pad_5_bowed", "パッド（ボウ）"], ["pad_6_metallic", "パッド（メタリック）"], ["pad_7_halo", "パッド（ヘイロー）"], ["pad_8_sweep", "パッド（スイープ）"],
  ["fx_1_rain", "シンセ効果（雨）"], ["fx_2_soundtrack", "シンセ効果（サウンドトラック）"], ["fx_3_crystal", "シンセ効果（クリスタル）"], ["fx_4_atmosphere", "シンセ効果（アトモスフィア）"],
  ["fx_5_brightness", "シンセ効果（ブライトネス）"], ["fx_6_goblins", "シンセ効果（ゴブリン）"], ["fx_7_echoes", "シンセ効果（エコー）"], ["fx_8_scifi", "シンセ効果（SF）"],
  ["sitar", "シタール"], ["banjo", "バンジョー"], ["shamisen", "三味線"], ["koto", "琴"],
  ["kalimba", "カリンバ"], ["bagpipe", "バグパイプ"], ["fiddle", "フィドル"], ["shanai", "シャナイ"],
  ["tinkle_bell", "ティンクルベル"], ["agogo", "アゴゴ"], ["steel_drums", "スチールドラム"], ["woodblock", "ウッドブロック"],
  ["taiko_drum", "和太鼓"], ["melodic_tom", "メロディック・タム"], ["synth_drum", "シンセドラム"], ["reverse_cymbal", "逆再生シンバル"],
  ["guitar_fret_noise", "ギターのフレットノイズ"], ["breath_noise", "息の音"], ["seashore", "波の音"], ["bird_tweet", "鳥の声"],
  ["telephone_ring", "電話のベル"], ["helicopter", "ヘリコプター"], ["applause", "拍手"], ["gunshot", "銃声"]
];
const GM_FAMILIES = ["ピアノ", "鍵盤打楽器", "オルガン", "ギター", "ベース", "ストリングス", "アンサンブル・コーラス", "ブラス",
  "サックス・木管", "笛", "シンセリード", "シンセパッド", "シンセ効果", "民族楽器", "打楽器", "効果音"];
const GM_NAME = Object.fromEntries(GM_LIST.map(([k, ja]) => [k, ja]));
const isGm = (inst) => String(inst).startsWith("gm:");
const gmKey = (inst) => String(inst).slice(3);

// 読み込んだ音：楽器の名前 → { state: "loading" | "ready" | "error", buffers: Map(MIDI番号 → AudioBuffer), promise }
const GM = {};

// "C4" "Db4" "Bb0" → MIDI 番号
function gmNoteNumber(name) {
  const m = String(name).match(/^([A-G])(b?)(-?\d)$/);
  if (!m) return null;
  return 12 * (Number(m[3]) + 1) + { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 }[m[1]] - (m[2] ? 1 : 0);
}

// 楽器を読み込む（何回呼んでも1回だけ）。終わったら描き直す
function loadGm(key) {
  if (!GM_NAME[key]) return Promise.resolve(null);
  if (GM[key] && GM[key].state === "error") delete GM[key];   // 読み込めなかったものは、もう一度試す
  if (GM[key]) return GM[key].promise;
  const entry = { state: "loading", buffers: new Map(), promise: null };
  GM[key] = entry;
  entry.promise = new Promise((resolve) => {
    const done = (ok) => {
      entry.state = ok ? "ready" : "error";
      resolve(entry);
      if (typeof render === "function") render();
    };
    const s = document.createElement("script");
    s.src = GM_BASE + key + "-mp3.js";
    s.onerror = () => done(false);
    s.onload = async () => {
      try {
        const sf = window.MIDI && MIDI.Soundfont && MIDI.Soundfont[key];
        if (!sf) throw new Error("no soundfont");
        openAudio();
        await Promise.all(Object.entries(sf).map(async ([name, url]) => {
          const pitch = gmNoteNumber(name);
          if (pitch === null) return;
          try {
            const bin = atob(url.slice(url.indexOf(",") + 1));
            const bytes = new Uint8Array(bin.length);
            for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
            entry.buffers.set(pitch, await audio.decodeAudioData(bytes.buffer));
          } catch (err) { /* 1音だけ読めなくても、ほかの音で鳴らす */ }
        }));
        delete MIDI.Soundfont[key];   // 読み込んだ文字のほうは、もういらない
        tidyGm(entry);
        done(entry.buffers.size > 0);
      } catch (err) {
        done(false);
      }
      s.remove();
    };
    document.head.append(s);
  });
  return entry.promise;
}

// 読み込んだ音をそろえる
// ・左右：もとの音は楽器によって左右どちらかに寄っている（片方がほぼ無音のこともある）ので、
//   左右を足して1つ（モノラル）にする → トラックのパンで真ん中から動かせる
// ・大きさ：楽器ごとに音の大きさがバラバラで、小さいものが多いので、
//   その楽器の一番大きい所が 0.9 になるように大きくする（音ごとの強弱の差はそのまま）
function tidyGm(entry) {
  const mono = new Map();
  let peak = 0;
  for (const [pitch, buf] of entry.buffers) {
    const data = new Float32Array(buf.length);
    for (let c = 0; c < buf.numberOfChannels; c++) {
      const ch = buf.getChannelData(c);
      for (let i = 0; i < ch.length; i++) data[i] += ch[i];
    }
    for (let i = 0; i < data.length; i++) { const a = Math.abs(data[i]); if (a > peak) peak = a; }
    mono.set(pitch, { data, sampleRate: buf.sampleRate });
  }
  const k = peak > 0 ? 0.9 / peak : 1;
  for (const [pitch, m] of mono) {
    const out = audio.createBuffer(1, m.data.length, m.sampleRate);
    const ch = out.getChannelData(0);
    for (let i = 0; i < ch.length; i++) ch[i] = m.data[i] * k;
    entry.buffers.set(pitch, out);
  }
}

// 今の曲で使っている楽器を全部読み込む（開いたとき・書き出す前）
function loadUsedGm() {
  return Promise.all(state.tracks.filter((t) => isGm(t.instrument)).map((t) => loadGm(gmKey(t.instrument))));
}

// 1音鳴らす（楽器トラックの音色が "gm:…" のとき）
function playGm(track, pitch, lengthUnits, velocity, time, durSec, out) {
  const key = gmKey(track.instrument);
  const entry = GM[key];
  if (!entry || entry.state !== "ready") {   // まだ読み込めていないときは、かわりにピアノで
    loadGm(key);
    playNote(pitch, lengthUnits, velocity, time, durSec, "piano", out);
    return;
  }
  // その高さの音がなければ、一番近い音を高さを変えて鳴らす
  let buf = entry.buffers.get(pitch), rate = 1;
  if (!buf) {
    let best = null;
    for (const p of entry.buffers.keys()) if (best === null || Math.abs(p - pitch) < Math.abs(best - pitch)) best = p;
    buf = entry.buffers.get(best);
    rate = Math.pow(2, (pitch - best) / 12);
  }
  const dur = Math.max(0.02, durSec !== undefined ? durSec : lengthUnits * unitSec());
  const src = audio.createBufferSource();
  src.buffer = buf;
  src.playbackRate.value = rate;
  const g = audio.createGain();
  const peak = 0.7 * (velocity / 127);   // かんたん音色のピアノと同じくらいの大きさ
  g.gain.setValueAtTime(0, time);
  g.gain.linearRampToValueAtTime(peak, time + 0.003);
  g.gain.setTargetAtTime(0, time + dur, 0.08);      // 離したら、すっと消える
  src.connect(g).connect(out || master);
  const end = Math.min(time + buf.duration / rate, time + dur + 0.6);
  src.start(time);
  src.stop(end);
  player.voices.push({ g, oscs: [src], end });
}

// 音色の選択欄に入れる <optgroup>（仲間ごと）
function gmOptions(selected) {
  let html = "";
  for (let f = 0; f < GM_FAMILIES.length; f++) {
    html += '<optgroup label="本物の楽器：' + GM_FAMILIES[f] + '">';
    for (const [key, ja] of GM_LIST.slice(f * 8, f * 8 + 8)) {
      const v = "gm:" + key;
      html += '<option value="' + v + '"' + (v === selected ? " selected" : "") + ">" + ja + "</option>";
    }
    html += "</optgroup>";
  }
  return html;
}
// 選択欄の下に出す、読み込みの様子
function gmStatus(inst) {
  if (!isGm(inst)) return "";
  const e = GM[gmKey(inst)];
  if (!e || e.state === "loading") return '<p class="gm-status">音を読み込み中...（読み込むまではピアノで鳴ります）</p>';
  if (e.state === "error") return '<p class="gm-status error">音を読み込めませんでした。ネットにつながっているか確かめて、もう一度選んでね</p>';
  return "";
}
