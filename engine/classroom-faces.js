// Face decals for the classroom skit — same hand-drawn style as the RicksClips-look engine (drawn on the white head ball).
// makeFaces(SR) -> { face(c, mood), moods }
const IK = '#17141a', WH = '#fbf7ef', PU = '#17141a', EX = 82, LW = 26;

const ringEyes = (g, pr = 22) => { for (const sd of [-1, 1]) { g.fillStyle = WH; g.strokeStyle = IK; g.lineWidth = 20; g.beginPath(); g.ellipse(sd * EX, -6, 68, 82, 0, 0, 7); g.fill(); g.stroke(); g.fillStyle = PU; g.beginPath(); g.arc(sd * EX, 0, pr, 0, 7); g.fill(); } };
const dots = (g, px = 0, py = 0, r = 1) => { g.fillStyle = IK; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * EX + px * 20, py * 20, 24 * r, 30 * r, 0, 0, 7); g.fill(); } };
const brows = (g, tilt = 0, y = -112, lw = 40) => { lw *= 0.85; g.strokeStyle = IK; g.lineWidth = lw; g.lineCap = 'round'; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * 125, y + tilt * 34); g.quadraticCurveTo(sd * 200, y - 16 - tilt * 2, sd * 275, y - tilt * 34); g.stroke(); } };
const mSmile = (g, w = 70, y = 205, d = 0.5) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + w * d * 2, w, y); g.stroke(); };
const mFlat = (g, w = 55, y = 215) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 8, w, y); g.stroke(); };
const mFrownS = g => { g.strokeStyle = IK; g.lineWidth = 15; g.beginPath(); g.moveTo(-22, 100); g.quadraticCurveTo(2, 84, 26, 102); g.stroke(); };
const mFrown = (g, w = 60, y = 225) => { g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y - 45, w, y); g.stroke(); };
const mOpen = (g, w = 80, h = 95, y = 185) => { w *= 0.75; h *= 0.8; g.fillStyle = '#5c1212'; g.strokeStyle = IK; g.lineWidth = 14; g.beginPath(); g.moveTo(-w, y - 10); g.quadraticCurveTo(0, y - 24, w, y - 10); g.quadraticCurveTo(w * 0.8, y + h, 0, y + h); g.quadraticCurveTo(-w * 0.8, y + h, -w, y - 10); g.fill(); g.stroke();
  g.save(); g.clip(); g.fillStyle = '#ef3b3b'; g.beginPath(); g.ellipse(0, y + h, w * 0.55, h * 0.45, 0, 0, 7); g.fill(); g.restore(); };
const mO = (g, r = 30, y = 225) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); g.ellipse(0, y, r, r * 1.2, 0, 0, 7); g.stroke(); };
const mWavy = (g, y = 225) => { g.strokeStyle = IK; g.lineWidth = 24; g.beginPath(); for (let i = 0; i <= 6; i++) g.lineTo(-72 + i * 24, y + (i % 2 ? -13 : 13)); g.stroke(); };
const happyEyes = g => { g.strokeStyle = IK; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 55, 12); g.quadraticCurveTo(sd * EX, -58, sd * EX + 55, 12); g.stroke(); } };
const sleepEyes = g => { g.strokeStyle = IK; g.lineWidth = 24; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 50, -30); g.quadraticCurveTo(sd * EX, 10, sd * EX + 50, -30); g.stroke(); } };
const lidEyes = g => { for (const sd of [-1, 1]) { g.save(); g.beginPath(); g.rect(sd * EX - 60, -78, 120, 120); g.clip(); g.fillStyle = IK; g.beginPath(); g.ellipse(sd * EX + 3, -70, 27, 32, 0, 0, 7); g.fill(); g.restore();
  g.strokeStyle = IK; g.lineWidth = 14; g.beginPath(); g.moveTo(sd * EX - 36, -78); g.quadraticCurveTo(sd * EX, -84, sd * EX + 38, -76); g.stroke(); } };
const sweat = g => { g.fillStyle = '#6cc3ff'; g.strokeStyle = IK; g.lineWidth = 8; g.beginPath(); g.moveTo(330, -200); g.quadraticCurveTo(372, -110, 330, -95); g.quadraticCurveTo(288, -110, 330, -200); g.fill(); g.stroke(); };
const blush = g => { g.fillStyle = 'rgba(255,110,120,0.35)'; for (const sd of [-1, 1]) { g.beginPath(); g.ellipse(sd * 235, 120, 62, 36, 0, 0, 7); g.fill(); } };

const FACES = {
  calm: g => { lidEyes(g); mFrownS(g); },
  talk: g => { dots(g); brows(g, 0.05); mOpen(g, 52, 62, 195); },
  wide: g => { ringEyes(g, 20); brows(g, -0.5, -150, 34); mO(g, 26, 235); },
  shout: g => { dots(g, 0, 0, 0.85); brows(g, 0.7, -108); mOpen(g, 95, 115, 175); },
  listen: g => { lidEyes(g); brows(g, 0.5, -84); mFlat(g, 34); },
  serious: g => { lidEyes(g); brows(g, 0.45, -88); mFlat(g, 50); },
  serioust: g => { lidEyes(g); brows(g, 0.45, -88); mOpen(g, 45, 48, 200); },
  laugh: g => { happyEyes(g); brows(g, -0.25, -120, 34); mOpen(g, 90, 105, 165); },
  smug: g => { lidEyes(g); brows(g, 0.2, -86); g.strokeStyle = IK; g.lineWidth = LW; g.beginPath(); g.moveTo(-55, 205); g.quadraticCurveTo(10, 240, 75, 180); g.stroke(); },
  flat: g => { dots(g, 0, 0.2, 0.9); brows(g, -0.15); mFlat(g, 40); },
  pale: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); mWavy(g); sweat(g); },
  palet: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); mOpen(g, 55, 80, 190); sweat(g); },
  squint: g => { g.strokeStyle = IK; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 55, 6); g.lineTo(sd * EX + 55, 0); g.stroke(); } brows(g, 0.4, -70); mFrown(g); },
  grin: g => { dots(g); brows(g, -0.2, -125); mSmile(g, 85, 190, 0.6); },
  sleep: g => { sleepEyes(g); mO(g, 18, 215); },
  shy: g => { lidEyes(g); blush(g); brows(g, -0.1, -90); mSmile(g, 40, 200, 0.4); },
  sideeye: g => { dots(g, 1.7, 0, 0.95); brows(g, 0.3, -100); mFlat(g, 30); },
  proud: g => { dots(g, 0, -0.1, 0.9); brows(g, -0.3, -125); mSmile(g, 95, 185, 0.7); },
};

const EYES = {
  calm: g => lidEyes(g), talk: g => { dots(g); brows(g, 0.05); }, wide: g => { ringEyes(g, 20); brows(g, -0.5, -150, 34); }, shout: g => { dots(g, 0, 0, 0.85); brows(g, 0.7, -108); },
  listen: g => { lidEyes(g); brows(g, 0.5, -84); }, serious: g => { lidEyes(g); brows(g, 0.45, -88); }, serioust: g => { lidEyes(g); brows(g, 0.45, -88); },
  laugh: g => { happyEyes(g); brows(g, -0.25, -120, 34); }, smug: g => { lidEyes(g); brows(g, 0.2, -86); }, flat: g => { dots(g, 0, 0.2, 0.9); brows(g, -0.15); },
  pale: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); sweat(g); }, palet: g => { ringEyes(g, 18); brows(g, -0.55, -152, 32); sweat(g); },
  grin: g => { dots(g); brows(g, -0.2, -125); }, shy: g => { lidEyes(g); blush(g); brows(g, -0.1, -90); }, sideeye: g => { dots(g, 1.7, 0, 0.95); brows(g, 0.3, -100); },
  proud: g => { dots(g, 0, -0.1, 0.9); brows(g, -0.3, -125); }, sleep: g => { sleepEyes(g); }, squint: g => { g.strokeStyle = IK; g.lineWidth = 30; for (const sd of [-1, 1]) { g.beginPath(); g.moveTo(sd * EX - 55, 6); g.lineTo(sd * EX + 55, 0); g.stroke(); } brows(g, 0.4, -70); },
};
// mouth shapes for lip-sync, level 0 (closed) .. 4 (wide open)
const MOUTH = [g => mFlat(g, 36, 208), g => mOpen(g, 40, 24, 200), g => mOpen(g, 50, 46, 198), g => mOpen(g, 58, 70, 195), g => mOpen(g, 66, 94, 190)];

export function makeFaces(SR) {
  const big = f => g => { g.translate(0, -24); g.scale(1.42, 1.22); f(g); };
  const FT = {};
  for (const k in FACES) FT[k] = SR.faceTex(big(FACES[k]), false, true);
  const FTALK = {}; for (const m in EYES) FTALK[m] = MOUTH.map(mo => SR.faceTex(big(g => { EYES[m](g); mo(g); }), false, true));
  return {
    moods: Object.keys(FACES),
    face(c, mood) { c.faceMesh.material.map = FT[mood] || FT.calm; },
    faceTalk(c, mood, lvl) { const a = FTALK[mood] || FTALK.talk; c.faceMesh.material.map = a[Math.max(0, Math.min(4, lvl))]; },
  };
}
