// Pure JavaScript HTML5 Canvas «Поле Чудес» Spinning Drum

import { WHEEL_SECTORS } from './data.js';
import { sound } from './audio.js';

export class FortuneWheel {
  constructor(canvas, onResult) {
    this.canvas = canvas;
    this.ctx = canvas.getContext('2d');
    this.onResult = onResult;
    this.angle = 0;
    this.spinning = false;
    this.rafId = null;
    this.lastSectorIdx = -1;
    this.activeSector = WHEEL_SECTORS[0];
    this.setupCanvas();
    this.draw();
  }

  setupCanvas() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const size = 216;
    this.size = size;
    this.canvas.width = size * dpr;
    this.canvas.height = size * dpr;
    this.canvas.style.width = `${size}px`;
    this.canvas.style.height = `${size}px`;
    this.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  }

  getSectorAtPointer(angle) {
    const count = WHEEL_SECTORS.length;
    const arc = (Math.PI * 2) / count;
    // Pointer sits at top (-PI/2)
    const pointerAngle = ((-Math.PI / 2 - angle) % (Math.PI * 2) + Math.PI * 2) % (Math.PI * 2);
    const index = Math.floor(pointerAngle / arc) % count;
    return { index, sector: WHEEL_SECTORS[index] };
  }

  draw() {
    const ctx = this.ctx;
    const cx = this.size / 2;
    const cy = this.size / 2;
    const radius = this.size / 2 - 12;
    const count = WHEEL_SECTORS.length;
    const arc = (Math.PI * 2) / count;

    ctx.clearRect(0, 0, this.size, this.size);

    // Outer brass rim
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius + 6, 0, Math.PI * 2);
    ctx.fillStyle = '#B88424';
    ctx.fill();

    ctx.beginPath();
    ctx.arc(cx, cy, radius + 2, 0, Math.PI * 2);
    ctx.fillStyle = '#0A1624';
    ctx.fill();

    // Sectors
    for (let i = 0; i < count; i++) {
      const start = this.angle + i * arc;
      const end = start + arc;
      const sector = WHEEL_SECTORS[i];

      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.arc(cx, cy, radius, start, end);
      ctx.closePath();
      ctx.fillStyle = sector.color;
      ctx.fill();

      ctx.lineWidth = 1.25;
      ctx.strokeStyle = 'rgba(255, 248, 225, 0.28)';
      ctx.stroke();

      // Label
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(start + arc / 2);
      ctx.textAlign = 'right';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = sector.text;
      ctx.font = '700 13px "JetBrains Mono", monospace';
      ctx.fillText(sector.label, radius - 14, 0);
      ctx.restore();

      // Brass peg on rim
      const pegX = cx + Math.cos(start) * (radius + 3.5);
      const pegY = cy + Math.sin(start) * (radius + 3.5);
      ctx.beginPath();
      ctx.arc(pegX, pegY, 2, 0, Math.PI * 2);
      ctx.fillStyle = '#FDE68A';
      ctx.fill();
    }

    // Center medallion
    ctx.beginPath();
    ctx.arc(cx, cy, 22, 0, Math.PI * 2);
    ctx.fillStyle = '#0D1F33';
    ctx.fill();
    ctx.lineWidth = 2.5;
    ctx.strokeStyle = '#D4A035';
    ctx.stroke();

    ctx.fillStyle = '#FDE68A';
    ctx.font = '700 11px "Outfit", sans-serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(this.activeSector.label, cx, cy);

    // Top pointer triangle
    ctx.beginPath();
    ctx.moveTo(cx, 18);
    ctx.lineTo(cx - 8, 3);
    ctx.lineTo(cx + 8, 3);
    ctx.closePath();
    ctx.fillStyle = '#F59E0B';
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = '#FFFBEB';
    ctx.stroke();

    ctx.restore();
  }

  spin() {
    if (this.spinning) return;
    this.spinning = true;

    const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const extraSpins = prefersReduced ? 1 : 4 + Math.random() * 2.5;
    const targetDelta = extraSpins * Math.PI * 2 + Math.random() * Math.PI * 2;
    const startAngle = this.angle;
    const duration = prefersReduced ? 350 : 2100;
    const startTime = performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const t = Math.min(elapsed / duration, 1);
      // Cubic ease-out
      const eased = 1 - Math.pow(1 - t, 3);
      this.angle = startAngle + targetDelta * eased;

      const { index, sector } = this.getSectorAtPointer(this.angle);
      if (index !== this.lastSectorIdx) {
        this.lastSectorIdx = index;
        this.activeSector = sector;
        sound.tick();
      }

      this.draw();

      if (t < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.spinning = false;
        this.rafId = null;
        const result = this.getSectorAtPointer(this.angle).sector;
        this.activeSector = result;
        this.draw();
        if (this.onResult) {
          this.onResult(result);
        }
      }
    };

    this.rafId = requestAnimationFrame(step);
  }

  destroy() {
    if (this.rafId) {
      cancelAnimationFrame(this.rafId);
      this.rafId = null;
    }
  }
}
