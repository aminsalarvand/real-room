import * as THREE from 'three';

// seeded noise so the room looks the same on every visit
let seed = 7;
const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);

function make(w, h, draw, repeat = [1, 1]) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(...repeat);
  t.anisotropy = 16;
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

function veins(g, w, h, n, color, width, jitter) {
  g.strokeStyle = color;
  for (let i = 0; i < n; i++) {
    let x = rnd() * w, y = rnd() * h;
    g.lineWidth = rnd() * width;
    g.beginPath(); g.moveTo(x, y);
    for (let s = 0; s < 12; s++) g.lineTo((x += (rnd() - 0.5) * jitter), (y += rnd() * h / 12));
    g.stroke();
  }
}

export const parquet = () => make(1024, 1024, (g) => {
  for (let col = 0; col < 8; col++) {
    for (let y = -rnd() * 500; y < 1024; y += 512) {
      g.save(); g.beginPath(); g.rect(col * 128, y, 126, 510); g.clip();
      g.fillStyle = `hsl(${22 + rnd() * 8} 52% ${17 + rnd() * 10}%)`;
      g.fillRect(col * 128, y, 128, 512);
      g.translate(col * 128, y);
      veins(g, 128, 512, 45, 'rgba(25,8,0,.35)', 2.5, 7);
      g.restore();
    }
  }
}, [4, 4]);

export const marble = () => make(1024, 512, (g, w, h) => {
  g.fillStyle = '#e6e1d8'; g.fillRect(0, 0, w, h);
  veins(g, w, h, 30, 'rgba(90,85,80,.35)', 4, 90);
  veins(g, w, h, 60, 'rgba(120,110,100,.2)', 1.5, 60);
});

export const damask = () => make(256, 256, (g) => {
  g.fillStyle = '#12352f'; g.fillRect(0, 0, 256, 256);
  g.fillStyle = 'rgba(190,210,160,.09)';
  [[64, 64], [192, 192], [-64, 192], [320, 64]].forEach(([x, y]) => {
    for (let a = 0; a < 8; a++) {
      g.save(); g.translate(x, y); g.rotate((a * Math.PI) / 4);
      g.beginPath(); g.ellipse(0, 30, 9, 26, 0, 0, 7); g.fill(); g.restore();
    }
  });
}, [10, 5]);

export const rug = () => make(1024, 1024, (g) => {
  g.fillStyle = '#54101a'; g.fillRect(0, 0, 1024, 1024);
  [[20, 14, '#c2a16a'], [55, 40, '#1c2440'], [105, 8, '#c2a16a']].forEach(([i, lw, c]) => {
    g.strokeStyle = c; g.lineWidth = lw; g.strokeRect(i, i, 1024 - 2 * i, 1024 - 2 * i);
  });
  g.fillStyle = 'rgba(215,180,115,.45)';
  for (let x = 170; x < 900; x += 85)
    for (let y = 170; y < 900; y += 85) {
      g.save(); g.translate(x, y); g.rotate(Math.PI / 4); g.fillRect(-13, -13, 26, 26); g.restore();
    }
  for (let i = 0; i < 40000; i++) { // wool pile
    g.fillStyle = rnd() > 0.5 ? 'rgba(0,0,0,.18)' : 'rgba(255,220,190,.07)';
    g.fillRect(rnd() * 1024, rnd() * 1024, 2, 3);
  }
});

export const sheet = () => make(1024, 420, (g) => {
  g.fillStyle = '#f3ead2'; g.fillRect(0, 0, 1024, 420);
  g.fillStyle = g.strokeStyle = '#1c1812';
  for (let row = 0; row < 4; row++) {
    const top = 45 + row * 95;
    for (let l = 0; l < 5; l++) g.fillRect(40, top + l * 11, 944, 1.5);
    for (let x = 100; x < 960; x += 48) {
      const y = top + Math.floor(rnd() * 9) * 5.5;
      g.beginPath(); g.ellipse(x, y, 7, 5, -0.4, 0, 7); g.fill();
      g.fillRect(x + 5, y - 34, 2, 34);
      if ((x - 100) % 192 === 144) g.fillRect(x + 24, top, 2, 45);
    }
  }
});
