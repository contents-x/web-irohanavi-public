// ファーストビューの見本：Three.js で立体のパソコンとスマホを描き、1回だけ動かす。
// PDFを入れる → 動画にしています → できました → 動画が小さくなって、パソコンに映るイロハナビの画面（動画の枠）へ収まる → スマホに届く。
// 最後はパソコン（とスマホ）の画面を押すと、解説動画を再生する。動きの確認用に、?t=4.5 でその時点に止められる。
import * as THREE from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

const host = document.querySelector('.dev3d');
const canvas = host && host.querySelector('canvas');
const opener = document.querySelector('.dev-play');
if (!host || !canvas) throw new Error('dev3d がない');

const params = new URLSearchParams(location.search);
const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const freeze = params.get('t');

// スマホの置き場所（x・z は机の上の位置、ry は向き、s は大きさ）。パソコンの右手前に重ねる
const PV = { x: 1.95, z: 1.3, ry: -0.06, s: 1 };

const cssv = (n, d) => (getComputedStyle(document.documentElement).getPropertyValue(n).trim() || d);
const C = {
  brand: cssv('--brand', '#2E8BD8'), brandDark: cssv('--brand-dark', '#1D6AB0'),
  brand50: cssv('--brand-50', '#F1F7FD'), brand100: cssv('--brand-100', '#D6E9F9'),
  ink: cssv('--ink', '#1B2F4E'), sub: cssv('--text-sub', '#5B6675'), line: cssv('--line', '#E2E8F0'),
  mute: '#8A94A3', ok: '#1F7A52', okSoft: '#E3F4EA', pdf: '#D93A2B',
};
const FONT = '"Noto Sans JP", "Hiragino Sans", sans-serif';

// 時間の割り振り（秒）
const T = { drop: 0.5, land: 1.25, proc: 1.5, done: 3.3, lap: 3.7, move: 4.0, moveEnd: 5.3, phone: 5.0, notif: 5.65, end: 6.4 };
const clamp01 = (v) => Math.min(1, Math.max(0, v));
const prog = (t, a, b) => clamp01((t - a) / (b - a));
const easeOut = (k) => 1 - Math.pow(1 - k, 3);
const easeInOut = (k) => (k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2);

// ---------- 描画の準備 ----------
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
} catch (e) {
  host.classList.add('is-failed');
  throw e;
}
canvas.addEventListener('webglcontextlost', () => { if (!host.classList.contains('is-ready')) host.classList.add('is-failed'); });
renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.12;
const ANISO = renderer.capabilities.getMaxAnisotropy();

const scene = new THREE.Scene();
const pmrem = new THREE.PMREMGenerator(renderer);
scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
const keyLight = new THREE.DirectionalLight(0xffffff, 1.1);
keyLight.position.set(-3, 6, 5);
scene.add(keyLight, new THREE.AmbientLight(0xffffff, 0.2));

const camera = new THREE.PerspectiveCamera(24, 1.5, 0.1, 100);
const target = new THREE.Vector3();
const camDir = new THREE.Vector3(0.18, 0.3, 1).normalize(); // 少し右・少し上から見る

// ---------- 2D の絵を描く道具 ----------
function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = ANISO;
  return { c, g: c.getContext('2d'), tex };
}
function rr(g, x, y, w, h, r) {
  g.beginPath();
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}
const poster = new Image();
poster.src = host.dataset.poster || 'poster.jpg';
function cover(g, img, x, y, w, h) {
  if (!img.complete || !img.naturalWidth) { g.fillStyle = '#0F1A2B'; g.fillRect(x, y, w, h); return; }
  const s = Math.max(w / img.naturalWidth, h / img.naturalHeight);
  const iw = img.naturalWidth * s, ih = img.naturalHeight * s;
  g.drawImage(img, x + (w - iw) / 2, y + (h - ih) / 2, iw, ih);
}
function playButton(g, cx, cy, r, color) {
  g.save(); g.shadowColor = 'rgba(0,0,0,.35)'; g.shadowBlur = r * 0.5; g.shadowOffsetY = r * 0.12;
  g.fillStyle = 'rgba(255,255,255,.95)'; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); g.restore();
  g.fillStyle = color; g.beginPath();
  g.moveTo(cx - r * 0.28, cy - r * 0.42); g.lineTo(cx + r * 0.46, cy); g.lineTo(cx - r * 0.28, cy + r * 0.42); g.closePath(); g.fill();
}
function check(g, cx, cy, r, bg) {
  g.fillStyle = bg; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill();
  g.strokeStyle = '#fff'; g.lineWidth = r * 0.28; g.lineCap = 'round'; g.lineJoin = 'round';
  g.beginPath(); g.moveTo(cx - r * 0.45, cy + r * 0.02); g.lineTo(cx - r * 0.1, cy + r * 0.36); g.lineTo(cx + r * 0.48, cy - r * 0.34); g.stroke();
}
function text(g, s, x, y, size, weight, color, align = 'left') {
  g.font = `${weight} ${size}px ${FONT}`; g.fillStyle = color; g.textAlign = align; g.textBaseline = 'middle'; g.fillText(s, x, y);
}

// ---------- ① 動画の板（PDFを入れる → 動画にしています → できあがった動画） ----------
const APP_W = 1600, APP_H = 900, APP_R = 26;
const app = makeCanvas(APP_W, APP_H);

function drawApp(t) {
  const g = app.g;
  g.clearRect(0, 0, APP_W, APP_H);
  if (t < T.done) {
    g.fillStyle = '#FBFCFE'; rr(g, 0, 0, APP_W, APP_H, 30); g.fill();
    g.save(); rr(g, 0, 0, APP_W, APP_H, 30); g.clip();
    g.fillStyle = '#fff'; g.fillRect(0, 0, APP_W, 84); g.fillStyle = C.line; g.fillRect(0, 84, APP_W, 2); g.restore();
    for (let i = 0; i < 3; i++) { g.fillStyle = '#E3E8EF'; g.beginPath(); g.arc(46 + i * 34, 42, 10, 0, Math.PI * 2); g.fill(); }
    text(g, 'イロハナビ', 168, 43, 28, 700, C.sub);
    g.strokeStyle = C.line; g.lineWidth = 3; rr(g, 1.5, 1.5, APP_W - 3, APP_H - 3, 30); g.stroke();
    const procA = prog(t, T.proc, T.proc + 0.25);
    if (procA < 1) drawDrop(g, t, 1 - procA);
    if (procA > 0) drawProc(g, t, procA);
  } else {
    // できあがった動画。角の丸みは、パソコンの画面の動画の枠と同じ割合にしておく
    g.save(); rr(g, 0, 0, APP_W, APP_H, APP_R); g.clip(); cover(g, poster, 0, 0, APP_W, APP_H); g.restore();
    playButton(g, APP_W / 2, APP_H / 2, 96, C.brandDark);
    // 「できました」：出てきて、パソコンへ動き出したら消える
    const p = easeOut(prog(t, T.done + 0.2, T.done + 0.5)) * (1 - prog(t, T.move + 0.1, T.move + 0.55));
    if (p > 0) {
      g.save(); g.translate(50, 50); g.scale(0.7 + 0.3 * p, 0.7 + 0.3 * p); g.globalAlpha = p;
      g.shadowColor = 'rgba(0,0,0,.3)'; g.shadowBlur = 24; g.fillStyle = '#fff'; rr(g, 0, 0, 290, 84, 42); g.fill(); g.shadowBlur = 0;
      check(g, 44, 42, 24, C.ok);
      text(g, 'できました', 84, 44, 34, 700, C.ink);
      g.restore();
    }
  }
  app.tex.needsUpdate = true;
}
function drawDrop(g, t, alpha) {
  g.save(); g.globalAlpha = alpha;
  const landed = t >= T.land;
  const zw = 1000, zh = 560, zx = (APP_W - zw) / 2, zy = 170;
  g.fillStyle = landed ? C.brand50 : '#fff'; rr(g, zx, zy, zw, zh, 30); g.fill();
  g.setLineDash([22, 16]); g.lineWidth = 5; g.strokeStyle = landed ? C.brand : C.brand100; rr(g, zx, zy, zw, zh, 30); g.stroke(); g.setLineDash([]);
  const k = easeOut(prog(t, T.drop, T.land));
  const cw = 250, ch = 300, cx = APP_W / 2 - cw / 2, cy = zy + 80 - (1 - k) * 260;
  g.save(); g.globalAlpha = alpha * clamp01(k * 3);
  g.translate(cx + cw / 2, cy + ch / 2); g.rotate((1 - k) * -0.14); g.translate(-cw / 2, -ch / 2);
  g.shadowColor = 'rgba(15,30,60,.28)'; g.shadowBlur = 30; g.shadowOffsetY = 14; g.fillStyle = '#fff'; rr(g, 0, 0, cw, ch, 16); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
  g.strokeStyle = C.line; g.lineWidth = 2; rr(g, 0, 0, cw, ch, 16); g.stroke();
  text(g, 'サービス紹介.pdf', 24, 54, 26, 700, C.ink);
  g.fillStyle = '#E5E9F0'; [100, 130, 160, 190, 220].forEach((y, i) => { rr(g, 24, y, i % 3 === 2 ? 120 : 200, 12, 6); g.fill(); });
  g.fillStyle = C.pdf; rr(g, cw - 66, 20, 82, 40, 8); g.fill();
  text(g, 'PDF', cw - 25, 41, 22, 700, '#fff', 'center');
  g.restore();
  text(g, 'PDFをここに入れる', APP_W / 2, zy + zh - 70, 32, 700, C.sub, 'center');
  g.restore();
}
function drawProc(g, t, alpha) {
  g.save(); g.globalAlpha = alpha;
  const cx = APP_W / 2;
  g.lineWidth = 12; g.strokeStyle = C.brand100; g.beginPath(); g.arc(cx, 290, 58, 0, Math.PI * 2); g.stroke();
  const rot = t * 6.5;
  g.strokeStyle = C.brand; g.lineCap = 'round'; g.beginPath(); g.arc(cx, 290, 58, rot, rot + 1.6); g.stroke(); g.lineCap = 'butt';
  text(g, '動画にしています…', cx, 418, 38, 700, C.ink, 'center');
  const pw = 760, px = cx - pw / 2;
  g.fillStyle = '#E3E9F1'; rr(g, px, 470, pw, 14, 7); g.fill();
  g.fillStyle = C.brand; rr(g, px, 470, Math.max(14, pw * easeInOut(prog(t, T.proc + 0.1, T.done - 0.15))), 14, 7); g.fill();
  ['要点をまとめる', '音声をつける', '確認テストを作る'].forEach((s, i) => {
    const y = 548 + i * 62, on = t >= [2.0, 2.45, 2.9][i];
    g.beginPath(); g.arc(cx - 130, y, 13, 0, Math.PI * 2);
    if (on) { g.fillStyle = C.brand; g.fill(); } else { g.strokeStyle = '#C9D4E0'; g.lineWidth = 4; g.stroke(); }
    text(g, s, cx - 100, y + 1, 30, on ? 700 : 500, on ? C.ink : C.sub);
  });
  g.restore();
}

// ---------- ② パソコンに映るイロハナビの画面（真ん中に動画の枠） ----------
const scr = makeCanvas(APP_W, APP_H);
const SLOT = { x: 272, y: 166, w: 1000, h: 562.5 }; // 16:9。動画の板はここへ収まる
const SLOT_R = APP_R * SLOT.w / APP_W;
const CHAPTERS = ['イロハナビって何をするの？', '誰のためのサービス？', 'いま何が困っているの？', 'どんな機能があるの？',
  'PDFが本当に動画になる？', '伝わったかはどう分かる？', '料金はいくら？', 'どう始めればいい？'];

function drawPortal(state) {
  const g = scr.g, W = APP_W, H = APP_H;
  g.fillStyle = '#F5F7FA'; g.fillRect(0, 0, W, H);
  // 上の帯：ロゴ・検索
  g.fillStyle = '#fff'; g.fillRect(0, 0, W, 64); g.fillStyle = C.line; g.fillRect(0, 64, W, 2);
  g.fillStyle = C.brandDark; rr(g, 24, 14, 36, 36, 9); g.fill();
  text(g, 'イ', 42, 33, 22, 700, '#fff', 'center');
  text(g, 'イロハナビ', 72, 33, 24, 700, C.ink);
  g.fillStyle = '#EEF2F6'; rr(g, 300, 14, 460, 36, 18); g.fill();
  g.strokeStyle = C.mute; g.lineWidth = 2.5; g.beginPath(); g.arc(326, 31, 8, 0, Math.PI * 2); g.stroke();
  g.beginPath(); g.moveTo(332, 37); g.lineTo(338, 43); g.stroke();
  text(g, '資料・動画をさがす', 350, 33, 18, 500, C.mute);
  text(g, '総務部', W - 76, 33, 18, 500, C.sub, 'right');
  g.fillStyle = C.brand100; g.beginPath(); g.arc(W - 44, 32, 18, 0, Math.PI * 2); g.fill();
  // 左のメニュー
  g.fillStyle = '#fff'; g.fillRect(0, 66, 240, H - 66); g.fillStyle = C.line; g.fillRect(240, 66, 2, H - 66);
  const side = [['ホーム'], ['h', '資料と動画'], ['会社・理念', '3'], ['人事制度・社内ルール', '5'], ['サービス・営業資料', '4', 1],
    ['提案の事例', '2'], ['h', '確かめる'], ['チェッククイズ', '6'], ['h', 'つくる'], ['資料・動画を載せる']];
  let y = 106;
  side.forEach(([a, b, on]) => {
    if (a === 'h') { y += 12; text(g, b, 28, y, 15, 700, C.mute); y += 36; return; }
    if (on) { g.fillStyle = C.brand50; rr(g, 12, y - 20, 216, 40, 10); g.fill(); g.fillStyle = C.brandDark; rr(g, 12, y - 13, 5, 26, 3); g.fill(); }
    text(g, a, 28, y, 18, on ? 700 : 500, on ? C.brandDark : C.ink);
    if (b) text(g, b, 216, y, 15, 500, C.mute, 'right');
    y += 44;
  });
  // 見出し
  text(g, 'サービス・営業資料　›　動画', SLOT.x, 98, 17, 500, C.mute);
  text(g, 'イロハナビってどんなサービス？', SLOT.x, 136, 32, 700, C.ink);
  // 動画の枠
  if (state === 'empty') {
    g.fillStyle = '#E9EEF4'; rr(g, SLOT.x, SLOT.y, SLOT.w, SLOT.h, SLOT_R); g.fill();
    g.setLineDash([16, 12]); g.strokeStyle = '#C5D3E2'; g.lineWidth = 3; rr(g, SLOT.x + 1.5, SLOT.y + 1.5, SLOT.w - 3, SLOT.h - 3, SLOT_R); g.stroke(); g.setLineDash([]);
  } else {
    g.save(); rr(g, SLOT.x, SLOT.y, SLOT.w, SLOT.h, SLOT_R); g.clip(); cover(g, poster, SLOT.x, SLOT.y, SLOT.w, SLOT.h);
    if (state === 'hover') { g.fillStyle = 'rgba(10,20,40,.18)'; g.fillRect(SLOT.x, SLOT.y, SLOT.w, SLOT.h); }
    g.restore();
    playButton(g, SLOT.x + SLOT.w / 2, SLOT.y + SLOT.h / 2, (state === 'hover' ? 112 : 96) * SLOT.w / APP_W, C.brandDark);
  }
  // 動画の下：長さ・対象・期限と、元の資料
  const my = SLOT.y + SLOT.h + 38;
  text(g, '3分53秒　・　全員　・　期限 4月30日', SLOT.x, my, 19, 500, C.sub);
  g.fillStyle = C.brand50; rr(g, SLOT.x, my + 26, 300, 40, 20); g.fill();
  g.fillStyle = C.pdf; rr(g, SLOT.x + 12, my + 35, 40, 22, 5); g.fill();
  text(g, 'PDF', SLOT.x + 32, my + 46, 13, 700, '#fff', 'center');
  text(g, 'サービス紹介.pdf から作成', SLOT.x + 62, my + 46, 17, 700, C.brandDark);
  // 右の列
  const rx = SLOT.x + SLOT.w + 28, rw = W - 32 - rx;
  drawChapterColumn(g, rx, rw);
  scr.tex.needsUpdate = true;
}

// 右の列：目次と確認テスト
function drawChapterColumn(g, rx, rw) {
  g.fillStyle = '#fff'; rr(g, rx, SLOT.y, rw, 396, 16); g.fill();
  g.strokeStyle = C.line; g.lineWidth = 2; rr(g, rx, SLOT.y, rw, 396, 16); g.stroke();
  text(g, 'この動画の目次', rx + 18, SLOT.y + 32, 18, 700, C.ink);
  CHAPTERS.forEach((s, i) => {
    const cy = SLOT.y + 74 + i * 40;
    text(g, 'Q' + (i + 1), rx + 18, cy, 14, 700, C.brandDark);
    text(g, s, rx + 50, cy, 15, 500, C.ink);
  });
  const qy = SLOT.y + 412, qh = SLOT.h - 412;
  g.fillStyle = '#fff'; rr(g, rx, qy, rw, qh, 16); g.fill();
  g.strokeStyle = C.line; g.lineWidth = 2; rr(g, rx, qy, rw, qh, 16); g.stroke();
  text(g, '確認テスト　3問', rx + 18, qy + 32, 18, 700, C.ink);
  text(g, '動画を見たあとに答えます', rx + 18, qy + 62, 15, 500, C.sub);
  g.fillStyle = C.brandDark; rr(g, rx + 18, qy + qh - 58, rw - 36, 42, 21); g.fill();
  text(g, 'テストに進む', rx + rw / 2, qy + qh - 37, 16, 700, '#fff', 'center');
}
// ---------- ③ スマホの画面（社員に届いた動画と確認テスト） ----------
const PH_W = 720, PH_H = 1500;
const ph = makeCanvas(PH_W, PH_H);
function drawPhone(t) {
  const g = ph.g;
  g.clearRect(0, 0, PH_W, PH_H);
  g.save(); rr(g, 0, 0, PH_W, PH_H, 86); g.clip();
  g.fillStyle = '#F3F6FA'; g.fillRect(0, 0, PH_W, PH_H);
  text(g, '9:41', 70, 66, 30, 700, C.ink);
  g.fillStyle = '#0A0C11'; rr(g, PH_W / 2 - 108, 34, 216, 62, 31); g.fill();
  text(g, 'イロハナビ', 48, 180, 40, 700, C.ink);
  text(g, 'あなたに届いた動画', 48, 226, 26, 500, C.sub);
  const vy = 270, vw = PH_W - 96, vh = vw * 9 / 16;
  g.save(); rr(g, 48, vy, vw, vh, 26); g.clip(); cover(g, poster, 48, vy, vw, vh); g.restore();
  playButton(g, 48 + vw / 2, vy + vh / 2, 50, C.brandDark);
  text(g, 'イロハナビってどんなサービス？', 48, vy + vh + 46, 30, 700, C.ink);
  text(g, '3分53秒・期限 4月30日', 48, vy + vh + 86, 24, 500, C.sub);
  const qy = vy + vh + 130, qh = 520;
  g.fillStyle = '#fff'; rr(g, 48, qy, vw, qh, 30); g.fill();
  text(g, '確認テスト 1 / 3', 84, qy + 52, 24, 700, C.sub);
  text(g, '店頭で強い言葉を受けました。', 84, qy + 108, 32, 700, C.ink);
  text(g, '最初に相談するのは？', 84, qy + 152, 32, 700, C.ink);
  [['その場で自分だけで対応する', 0], ['店長に相談する', 1], ['後で同僚に話す', 0]].forEach(([s, ok], i) => {
    const oy = qy + 200 + i * 98;
    g.fillStyle = ok ? C.okSoft : '#F1F4F8'; rr(g, 84, oy, vw - 72, 78, 18); g.fill();
    if (ok) { g.strokeStyle = C.ok; g.lineWidth = 4; rr(g, 84, oy, vw - 72, 78, 18); g.stroke(); check(g, 84 + vw - 72 - 44, oy + 39, 18, C.ok); }
    text(g, s, 112, oy + 40, 27, ok ? 700 : 500, ok ? '#14532d' : C.ink);
  });
  // 通知（上からすっと出る）
  const n = easeOut(prog(t, T.notif, T.notif + 0.45));
  if (n > 0) {
    g.save(); g.globalAlpha = n; g.translate(0, (1 - n) * -60);
    g.shadowColor = 'rgba(15,30,60,.25)'; g.shadowBlur = 30; g.shadowOffsetY = 10;
    g.fillStyle = 'rgba(255,255,255,.97)'; rr(g, 28, 120, PH_W - 56, 136, 34); g.fill(); g.shadowBlur = 0; g.shadowOffsetY = 0;
    g.fillStyle = C.brand; rr(g, 56, 150, 76, 76, 20); g.fill();
    g.fillStyle = '#fff'; g.beginPath(); g.moveTo(84, 168); g.lineTo(112, 188); g.lineTo(84, 208); g.closePath(); g.fill();
    text(g, '動画が届きました', 154, 172, 30, 700, C.ink);
    text(g, 'イロハナビ・確認テストつき', 154, 212, 24, 500, C.sub);
    g.restore();
  }
  g.restore();
  ph.tex.needsUpdate = true;
}

// ---------- 材料 ----------
const KB_RATIO = 1520 / 580;
function keyboardTexture() {
  const { c, g, tex } = makeCanvas(1520, 580);
  g.fillStyle = '#9AA0A8'; g.fillRect(0, 0, c.width, c.height);
  const rows = [
    [0.6, Array(15).fill(1)],
    [1, [...Array(13).fill(1), 2]],
    [1, [1.5, ...Array(12).fill(1), 1.5]],
    [1, [1.8, ...Array(11).fill(1), 2.2]],
    [1, [2.3, ...Array(10).fill(1), 2.7]],
    [1, [1, 1, 1, 1.3, 5.4, 1.3, 1, 1, 1, 1]],
  ];
  const U = 100, GAP = 9;
  let y = 10;
  rows.forEach(([h, keys]) => {
    let x = 10;
    keys.forEach((w) => {
      const kw = w * U - GAP, kh = h * U - GAP;
      g.fillStyle = '#16181D'; rr(g, x, y, kw, kh, 10); g.fill();
      g.fillStyle = 'rgba(255,255,255,.06)'; rr(g, x + 3, y + 3, kw - 6, kh * 0.45, 8); g.fill();
      x += w * U;
    });
    y += h * U;
  });
  return tex;
}
function shadowTexture() {
  const { g, tex } = makeCanvas(256, 256);
  const grd = g.createRadialGradient(128, 128, 8, 128, 128, 128);
  grd.addColorStop(0, 'rgba(20,35,65,0.34)'); grd.addColorStop(0.55, 'rgba(20,35,65,0.12)'); grd.addColorStop(1, 'rgba(20,35,65,0)');
  g.fillStyle = grd; g.fillRect(0, 0, 256, 256);
  return tex;
}
function roundedRectGeometry(w, h, r) {
  const s = new THREE.Shape();
  const x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  const geo = new THREE.ShapeGeometry(s, 12);
  const uv = geo.attributes.uv, pos = geo.attributes.position;
  for (let i = 0; i < uv.count; i++) uv.setXY(i, (pos.getX(i) - x) / w, (pos.getY(i) - y) / h);
  return geo;
}
const shadowTex = shadowTexture();
const shadowMat = () => new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
const aluL = new THREE.MeshStandardMaterial({ color: 0xE2E6EB, metalness: 0.9, roughness: 0.3 });
const padL = new THREE.MeshStandardMaterial({ color: 0xD3D8DE, metalness: 0.75, roughness: 0.24 });
const keysL = new THREE.MeshStandardMaterial({ map: keyboardTexture(), metalness: 0.35, roughness: 0.62 });
const blackL = new THREE.MeshStandardMaterial({ color: 0x0A0C11, metalness: 0.2, roughness: 0.22 });
const scrMat = new THREE.MeshBasicMaterial({ map: scr.tex, toneMapped: false });
const bodyP = new THREE.MeshStandardMaterial({ color: 0x3A404B, metalness: 0.75, roughness: 0.35 });
const blackP = new THREE.MeshStandardMaterial({ color: 0x0A0C11, metalness: 0.2, roughness: 0.2 });
const phMat = new THREE.MeshBasicMaterial({ map: ph.tex, toneMapped: false, transparent: true });

// ---------- 立体の組み立て ----------
const devices = new THREE.Group();
scene.add(devices);

// パソコン
const laptop = new THREE.Group();
laptop.rotation.y = 0.1;
devices.add(laptop);
const LW = 3.4, LD = 2.3, LT = 0.11;
const base = new THREE.Mesh(new RoundedBoxGeometry(LW, LT, LD, 4, 0.05), aluL);
base.position.y = LT / 2;
const keys = new THREE.Mesh(new THREE.PlaneGeometry(LW * 0.86, LW * 0.86 / KB_RATIO), keysL);
keys.rotation.x = -Math.PI / 2;
keys.position.set(0, LT + 0.0015, -LD * 0.135);
const pad = new THREE.Mesh(new THREE.BoxGeometry(LW * 0.34, 0.004, LD * 0.26), padL);
pad.position.set(0, LT + 0.001, LD * 0.27);
const hinge = new THREE.Group();
hinge.position.set(0, LT, -LD / 2 + 0.05);
hinge.rotation.x = -0.2;
const LH = LW * 0.64;
const lid = new THREE.Mesh(new RoundedBoxGeometry(LW, LH, 0.07, 4, 0.04), aluL);
lid.position.set(0, LH / 2, -0.035);
const bezel = new THREE.Mesh(roundedRectGeometry(LW - 0.05, LH - 0.05, 0.06), blackL);
bezel.position.set(0, LH / 2, 0.0006);
const SW = LW - 0.26, SH = SW * 9 / 16;
const screenGeo = new THREE.PlaneGeometry(SW, SH);
const screen = new THREE.Mesh(screenGeo, scrMat);
screen.position.set(0, LH / 2 + 0.04, 0.002);
// 画面の中の「動画の枠」の位置・大きさ（動画の板の行き先）
const slotAnchor = new THREE.Object3D();
slotAnchor.position.set(((SLOT.x + SLOT.w / 2) / APP_W - 0.5) * SW, (0.5 - (SLOT.y + SLOT.h / 2) / APP_H) * SH, 0.001);
slotAnchor.scale.setScalar(SLOT.w / APP_W);
screen.add(slotAnchor);
hinge.add(lid, bezel, screen);
const lapShadow = new THREE.Mesh(new THREE.PlaneGeometry(4.8, 3.1), shadowMat()); // 影は本体より少しだけ大きく（描く範囲の端まで届かないように）
lapShadow.rotation.x = -Math.PI / 2;
lapShadow.position.set(0, 0.002, -0.1);
lapShadow.userData.noFit = true;
laptop.add(lapShadow, base, keys, pad, hinge);
// 半透明で出てくる間も、上に載る部品（キーボード・画面）が本体に隠れないよう、描く順を決めておく
lapShadow.renderOrder = -1; keys.renderOrder = 1; pad.renderOrder = 1; bezel.renderOrder = 1; screen.renderOrder = 2;
const laptopMats = [aluL, padL, keysL, blackL, scrMat, lapShadow.material];

// スマホ
const phone = new THREE.Group();
const phShadow = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.7), shadowMat());
const PW = 0.9, PHh = PW * 2.05, PT = 0.08;
const pBody = new THREE.Mesh(new RoundedBoxGeometry(PW, PHh, PT, 8, 0.13), bodyP);
const pGlass = new THREE.Mesh(roundedRectGeometry(PW - 0.035, PHh - 0.035, 0.12), blackP);
pGlass.position.z = PT / 2 + 0.0006;
const pScreen = new THREE.Mesh(roundedRectGeometry(PW - 0.09, (PW - 0.09) * (PH_H / PH_W), 0.1), phMat);
pScreen.position.z = PT / 2 + 0.002;
const phoneTilt = new THREE.Group();
phoneTilt.add(pBody, pGlass, pScreen);
phoneTilt.rotation.x = -0.2;
phone.add(phoneTilt);
phShadow.rotation.x = -Math.PI / 2;
phShadow.userData.noFit = true;
phShadow.renderOrder = -1; pGlass.renderOrder = 1; pScreen.renderOrder = 2;
const phoneMats = [bodyP, blackP, phMat, phShadow.material];
const phoneDir = PV ? Math.sign(PV.x) : 1; // 出てくる向き（右に置くなら右から）
if (PV) {
  phoneTilt.scale.setScalar(PV.s);
  phoneTilt.position.y = (PHh / 2 - 0.03) * PV.s;
  phShadow.scale.setScalar(PV.s);
  phone.position.set(PV.x, 0, PV.z);
  phone.rotation.y = PV.ry;
  phShadow.position.set(PV.x, 0.003, PV.z - 0.12); // 手前に出すぎないよう、少し奥へ
  devices.add(phone, phShadow);
}

// できあがった動画の板（最初は手前に大きく、最後はパソコンの画面の動画の枠へ）
const panel = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: app.tex, toneMapped: false, transparent: true }));
const panelShadow = new THREE.Mesh(new THREE.PlaneGeometry(SW * 1.25, SH * 1.45), shadowMat());
panelShadow.position.set(0, -0.14, -0.03);
panel.add(panelShadow);
scene.add(panel);

// 出てくる途中だけ半透明にする（影と、スマホの画面はいつも半透明あつかい）
function setOpacity(mats, a) {
  mats.forEach((m) => {
    const tr = m === phMat || m.map === shadowTex || a < 0.999;
    if (m.transparent !== tr) { m.transparent = tr; m.needsUpdate = true; }
    m.opacity = a;
    m.depthWrite = m.map !== shadowTex && a >= 0.999;
  });
}

// ---------- 画角：パソコンとスマホ（最後の姿）が、余白を残して画面いっぱいに入るよう自動で合わせる ----------
const fitPts = [];
const fitCenter = new THREE.Vector3();
(function collectFitPoints() {
  scene.updateMatrixWorld(true);
  const box = new THREE.Box3();
  devices.traverse((o) => {
    if (!o.isMesh || o.userData.noFit) return;
    const pos = o.geometry.attributes.position;
    for (let i = 0; i < pos.count; i++) {
      const p = new THREE.Vector3().fromBufferAttribute(pos, i).applyMatrix4(o.matrixWorld);
      fitPts.push(p); box.expandByPoint(p);
    }
  });
  box.getCenter(fitCenter);
})();
const MARGIN = { l: 0.03, r: 0.03, t: 0.04, b: 0.03 }; // 画面の幅・高さに対する割合
const tmpV = new THREE.Vector3(), camRight = new THREE.Vector3(), camUp = new THREE.Vector3();
function fitCamera(aspect) {
  camera.aspect = aspect;
  camera.updateProjectionMatrix();
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const aL = -1 + 2 * MARGIN.l, aR = 1 - 2 * MARGIN.r, aB = -1 + 2 * MARGIN.b, aT = 1 - 2 * MARGIN.t;
  const center = fitCenter.clone();
  let dist = 9;
  for (let k = 0; k < 8; k++) {
    camera.position.copy(center).addScaledVector(camDir, dist);
    camera.lookAt(center);
    camera.updateMatrixWorld();
    let x0 = Infinity, x1 = -Infinity, y0 = Infinity, y1 = -Infinity;
    for (const p of fitPts) {
      tmpV.copy(p).project(camera);
      if (tmpV.x < x0) x0 = tmpV.x; if (tmpV.x > x1) x1 = tmpV.x;
      if (tmpV.y < y0) y0 = tmpV.y; if (tmpV.y > y1) y1 = tmpV.y;
    }
    const half = tanH * dist;
    camRight.setFromMatrixColumn(camera.matrixWorld, 0);
    camUp.setFromMatrixColumn(camera.matrixWorld, 1);
    center.addScaledVector(camRight, ((x0 + x1) / 2 - (aL + aR) / 2) * half * aspect)
      .addScaledVector(camUp, ((y0 + y1) / 2 - (aB + aT) / 2) * half);
    dist *= Math.max((x1 - x0) / (aR - aL), (y1 - y0) / (aT - aB));
  }
  camera.position.copy(center).addScaledVector(camDir, dist);
  camera.lookAt(center);
  camera.updateMatrixWorld();
  camUp.setFromMatrixColumn(camera.matrixWorld, 1);
  target.copy(center);
}

const pStart = new THREE.Vector3(), qStart = new THREE.Quaternion();
const pEnd = new THREE.Vector3(), qEnd = new THREE.Quaternion(), sEnd = new THREE.Vector3();
function layout() {
  const w = host.clientWidth, h = host.clientHeight;
  if (!w || !h) return;
  renderer.setSize(w, h, false);
  fitCamera(w / h);
  // 終わり：パソコンの画面の、動画の枠と同じ位置・向き・大きさ（パソコンが出きった姿で測る）
  const keepY = laptop.position.y, keepR = devices.rotation.clone();
  laptop.position.y = 0; devices.rotation.set(0, 0, 0);
  scene.updateMatrixWorld(true);
  slotAnchor.matrixWorld.decompose(pEnd, qEnd, sEnd);
  laptop.position.y = keepY; devices.rotation.copy(keepR);
  // 始まり：カメラの正面に、画面の幅の約8割の大きさで
  const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
  const d = Math.max(SW / (0.8 * 2 * tanH * camera.aspect), SH / (0.74 * 2 * tanH));
  const fwd = camera.getWorldDirection(new THREE.Vector3());
  pStart.copy(camera.position).addScaledVector(fwd, d).addScaledVector(camUp, 0.04 * tanH * d);
  qStart.copy(camera.quaternion);
}

// ---------- 動き ----------
let hovering = false;
const pointer = new THREE.Vector2(), parallax = new THREE.Vector2(), parallaxTarget = new THREE.Vector2();
const raycaster = new THREE.Raycaster();
const APP_SETTLE = T.move + 0.6, PH_SETTLE = T.notif + 0.5;
let appKey = '', scrKey = '', phKey = '';

function update(t, now) {
  // いまの段階を外に知らせる（横の説明や記録の札を、動きに合わせて出すため）
  const stage = t < T.proc ? 'drop' : t < T.done ? 'proc' : t < T.moveEnd ? 'done' : t < T.end - 0.2 ? 'deliver' : 'end';
  if (host.dataset.stage !== stage) host.dataset.stage = stage;
  // 絵は、変わる間だけ描き直す
  const ak = t < APP_SETTLE ? 'run' : 'end';
  if (ak === 'run' || ak !== appKey) { drawApp(Math.min(t, APP_SETTLE)); appKey = ak; }
  const mv = easeInOut(prog(t, T.move, T.moveEnd));
  const merged = mv >= 0.999;
  const sk = !merged ? 'empty' : (hovering ? 'hover' : 'video');
  if (sk !== scrKey) { drawPortal(sk); scrKey = sk; }
  if (PV) {
    const pk = t < T.notif ? 'before' : (t < PH_SETTLE ? 'run' : 'end');
    if (pk === 'run' || pk !== phKey) { drawPhone(t); phKey = pk; }
  }

  // 動画の板：出る → 待つ → 小さくなりながらパソコンの動画の枠へ
  const show = easeOut(prog(t, 0, 0.5));
  panel.material.opacity = show;
  panelShadow.material.opacity = show * (1 - mv) * 0.9;
  panel.position.lerpVectors(pStart, pEnd, mv);
  panel.quaternion.slerpQuaternions(qStart, qEnd, mv);
  panel.scale.setScalar(1 + (sEnd.x - 1) * mv);
  panel.visible = !merged;

  // パソコン：下からすっと出る（画面には、動画の枠が空いたイロハナビの画面）
  const lp = easeOut(prog(t, T.lap, T.lap + 0.9));
  laptop.position.y = -0.4 * (1 - lp);
  setOpacity(laptopMats, lp);

  // スマホ：置いた側から、すっと出る
  if (PV) {
    const pp = easeOut(prog(t, T.phone, T.phone + 0.9));
    phone.position.x = PV.x + phoneDir * 0.55 * (1 - pp);
    phone.position.y = -0.25 * (1 - pp);
    phone.rotation.y = PV.ry - phoneDir * 0.3 * (1 - pp);
    phShadow.position.x = phone.position.x;
    setOpacity(phoneMats, pp);
  }

  // 終わってからは、ゆっくり漂い、マウスの位置で少し向きを変える
  if (!reduce) {
    const idle = prog(t, T.end - 0.2, T.end + 1.2);
    parallax.lerp(parallaxTarget, 0.06);
    devices.rotation.y = idle * (Math.sin(now * 0.00045) * 0.03 + parallax.x * 0.08);
    devices.rotation.x = idle * (parallax.y * 0.03);
  }
}

let start = null, running = true, ready = false;
function frame(now) {
  if (!running) return;
  requestAnimationFrame(frame);
  if (start === null) start = now;
  const t = freeze !== null ? Number(freeze) : (reduce ? T.end : (now - start) / 1000);
  update(t, now);
  renderer.render(scene, camera);
}

// 押すと解説動画（パソコンかスマホの画面に当たったら）
const hitTargets = PV ? [screen, pScreen, panel] : [screen, panel];
function hitScreen(ev) {
  const r = canvas.getBoundingClientRect();
  pointer.set(((ev.clientX - r.left) / r.width) * 2 - 1, -((ev.clientY - r.top) / r.height) * 2 + 1);
  raycaster.setFromCamera(pointer, camera);
  return raycaster.intersectObjects(hitTargets, false).length > 0;
}
canvas.addEventListener('pointermove', (ev) => {
  const r = canvas.getBoundingClientRect();
  parallaxTarget.set(((ev.clientX - r.left) / r.width) * 2 - 1, ((ev.clientY - r.top) / r.height) * 2 - 1);
  hovering = hitScreen(ev);
  canvas.classList.toggle('is-hover', hovering);
});
canvas.addEventListener('pointerleave', () => { parallaxTarget.set(0, 0); hovering = false; canvas.classList.remove('is-hover'); });
canvas.addEventListener('click', (ev) => { if (hitScreen(ev) && opener) opener.click(); });

// 画面外では止める（電池と動きの節約）
new IntersectionObserver(([e]) => {
  const was = running;
  running = e.isIntersecting;
  if (running && !was && ready) requestAnimationFrame(frame);
}).observe(host);
new ResizeObserver(layout).observe(host);

// 字体と動画の表紙を読み込んでから始める（最大 2.5 秒待つ）。
// 日本語の字体は文字ごとに分けて配られるので、画面に描く文字を渡して、その分だけ読み込む
const TEXTS = 'イロハナビサービス紹介.pdfPDFをここに入れる動画にしています…要点をまとめる音声をつける確認テストを作るできました'
  + '9:41あなたに届いた動画イロハナビってどんなサービス？3分53秒・期限4月30日確認テスト1/3店頭で強い言葉を受けました。最初に相談するのは？'
  + 'その場で自分だけで対応する店長に相談する後で同僚に話す動画が届きましたイロハナビ・確認テストつき'
  + '資料・動画をさがす総務部ホーム資料と動画会社・理念人事制度・社内ルールサービス・営業資料提案の事例確かめるチェッククイズつくる資料・動画を載せる'
  + '›全員から作成この動画の目次Q12345678' + CHAPTERS.join('') + '3問動画を見たあとに答えますテストに進む';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));
const fontsReady = document.fonts
  ? Promise.all([document.fonts.load(`700 40px ${FONT}`, TEXTS), document.fonts.load(`500 40px ${FONT}`, TEXTS)]).catch(() => {})
  : Promise.resolve();
const posterReady = new Promise((r) => { if (poster.complete) r(); else { poster.onload = r; poster.onerror = r; } });
Promise.race([Promise.all([fontsReady, posterReady]), wait(2500)]).then(() => {
  if (host.classList.contains('is-failed')) { renderer.dispose(); return; } // 間に合わず平面の見本に切りかわっていたら、何もしない
  layout();
  ready = true;
  host.classList.add('is-ready');
  requestAnimationFrame(frame);
});
