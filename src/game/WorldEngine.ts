import Phaser from 'phaser';
import type {
  SpecialEventId,
  WorldConfig,
  WorldObjectPlacement,
} from './types';
import { AnimationManager, GrowthManager } from './managers';
import { createSeededRng } from './seededRandom';

export interface WorldRenderSnapshot {
  world: WorldConfig;
  seed: string;
  count: number;
  equippedCosmetics: string[];
  specialEvent: SpecialEventId;
  reducedMotion: boolean;
  lowPowerMode: boolean;
}

function hexToRgb(hex: string): { r: number; g: number; b: number } {
  const clean = hex.replace('#', '');
  const full =
    clean.length === 3
      ? clean
          .split('')
          .map((c) => c + c)
          .join('')
      : clean;
  const num = parseInt(full, 16) || 0;
  return {
    r: (num >> 16) & 255,
    g: (num >> 8) & 255,
    b: num & 255,
  };
}

function lerpColor(hexA: string, hexB: string, t: number): number {
  const clamped = Math.max(0, Math.min(1, t));
  const a = hexToRgb(hexA);
  const b = hexToRgb(hexB);
  const r = Math.round(a.r + (b.r - a.r) * clamped);
  const g = Math.round(a.g + (b.g - a.g) * clamped);
  const bl = Math.round(a.b + (b.b - a.b) * clamped);
  return (r << 16) | (g << 8) | bl;
}

function hexToInt(hex: string): number {
  return parseInt(hex.replace('#', ''), 16) || 0xffffff;
}

interface PlacedNode {
  spec: WorldObjectPlacement;
  container: Phaser.GameObjects.Container;
  currentScale: number;
  visible: boolean;
  baseX: number;
  baseY: number;
  phase: number;
}

class IsometricWorldScene extends Phaser.Scene {
  private snapshot: WorldRenderSnapshot;
  private skyGfx!: Phaser.GameObjects.Graphics;
  private islandGfx!: Phaser.GameObjects.Graphics;
  private crackGfx!: Phaser.GameObjects.Graphics;
  private waterAnimGfx!: Phaser.GameObjects.Graphics;
  private sunbeamGfx!: Phaser.GameObjects.Graphics;
  private cosmeticLayer!: Phaser.GameObjects.Container;
  private emitter: Phaser.GameObjects.Particles.ParticleEmitter | null = null;

  private nodes: PlacedNode[] = [];
  private cracks: Array<{ x1: number; y1: number; x2: number; y2: number; x3: number; y3: number }> = [];
  private centerX = 240;
  private centerY = 260;
  private isoHalfW = 165;
  private isoHalfH = 82;
  private islandDepth = 28;
  private elapsed = 0;
  private activeWorldKey = '';
  private ready = false;

  constructor(initial: WorldRenderSnapshot) {
    super({ key: 'IsometricWorldScene' });
    this.snapshot = initial;
  }

  create(): void {
    this.createParticleTextures();

    this.skyGfx = this.add.graphics().setDepth(0);
    this.sunbeamGfx = this.add.graphics().setDepth(12);
    this.islandGfx = this.add.graphics().setDepth(20);
    this.crackGfx = this.add.graphics().setDepth(24);
    this.waterAnimGfx = this.add.graphics().setDepth(50);
    this.cosmeticLayer = this.add.container(0, 0).setDepth(750);

    this.emitter = this.add.particles(0, 0, 'noor-mote', {
      lifespan: { min: 750, max: 1450 },
      speedY: { min: -55, max: -18 },
      speedX: { min: -28, max: 28 },
      scale: { start: 0.75, end: 0 },
      alpha: { start: 0.92, end: 0 },
      blendMode: 'ADD',
      emitting: false,
    });
    this.emitter.setDepth(920);

    this.computeLayout();
    this.rebuildWorld(true);
    this.ready = true;

    this.scale.on('resize', this.handleResize, this);
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('noor-mote')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xfff6cf, 0.35);
      g.fillCircle(12, 12, 11);
      g.fillStyle(0xfde186, 0.85);
      g.fillCircle(12, 12, 6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 2.5);
      g.generateTexture('noor-mote', 24, 24);
      g.destroy();
    }
  }

  private handleResize(): void {
    if (!this.ready) return;
    this.computeLayout();
    this.drawSkyAndAura();
    this.drawIslandBase();
    this.repositionAllNodes();
    this.rebuildCosmetics();
  }

  private computeLayout(): void {
    const w = this.scale.width || 400;
    const h = this.scale.height || 420;
    this.centerX = w * 0.5;
    this.centerY = h * 0.56;
    const minDim = Math.min(w * 0.88, h * 1.15);
    this.isoHalfW = Math.max(118, Math.min(235, minDim * 0.44));
    this.isoHalfH = this.isoHalfW * 0.5;
    this.islandDepth = Math.max(20, Math.round(this.isoHalfW * 0.165));
  }

  private isoToScreen(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.centerX + (gx - gy) * this.isoHalfW * 0.54,
      y: this.centerY + (gx + gy) * this.isoHalfH * 0.54,
    };
  }

  public syncSnapshot(next: WorldRenderSnapshot, delta: 1 | -1 | 0 = 0): void {
    const prevKey = this.activeWorldKey;
    const nextKey = `${next.world.id}:${next.seed}`;
    const prevCosmetics = this.snapshot.equippedCosmetics.join(',');
    const nextCosmetics = next.equippedCosmetics.join(',');
    const prevEvent = this.snapshot.specialEvent;

    this.snapshot = next;

    if (!this.ready) return;

    if (prevKey !== nextKey) {
      this.rebuildWorld(false);
      return;
    }

    this.drawSkyAndAura();
    this.drawIslandBase();
    this.updateNodesForCount(delta);

    if (prevCosmetics !== nextCosmetics || prevEvent !== next.specialEvent) {
      this.rebuildCosmetics();
    }

    if (delta === 1) {
      this.triggerTapFeedback();
    }
  }

  public playCompletionCelebration(): void {
    if (!this.ready || !this.emitter || this.snapshot.reducedMotion) return;
    const count = this.snapshot.lowPowerMode ? 18 : 42;
    this.emitter.setParticleTint(hexToInt(this.snapshot.world.palette.particle));
    for (let i = 0; i < 4; i++) {
      const rx = this.centerX + (Math.random() - 0.5) * this.isoHalfW * 1.1;
      const ry = this.centerY - 25 + (Math.random() - 0.5) * this.isoHalfH * 0.9;
      this.time.delayedCall(i * 140, () => {
        this.emitter?.explode(Math.ceil(count / 4), rx, ry);
      });
    }
  }

  private rebuildWorld(instant: boolean): void {
    this.activeWorldKey = `${this.snapshot.world.id}:${this.snapshot.seed}`;

    // Destroy previous object containers
    for (const node of this.nodes) {
      node.container.destroy(true);
    }
    this.nodes = [];

    // Generate deterministic cracks for barren soil
    const crackRng = createSeededRng(`${this.activeWorldKey}:cracks`);
    this.cracks = [];
    for (let i = 0; i < 14; i++) {
      const gx = (crackRng() - 0.5) * 1.2;
      const gy = (crackRng() - 0.5) * 1.2;
      if (Math.abs(gx) + Math.abs(gy) > 1.2) continue;
      this.cracks.push({
        x1: gx,
        y1: gy,
        x2: gx + (crackRng() - 0.5) * 0.24,
        y2: gy + (crackRng() - 0.5) * 0.24,
        x3: gx + (crackRng() - 0.5) * 0.36,
        y3: gy + (crackRng() - 0.5) * 0.36,
      });
    }

    const plan = GrowthManager.buildObjectPlan(this.snapshot.world, this.snapshot.seed);
    const phaseRng = createSeededRng(`${this.activeWorldKey}:phase`);

    for (const spec of plan) {
      const pos = this.isoToScreen(spec.gx, spec.gy);
      const container = this.buildObjectGraphic(spec);
      const scale = GrowthManager.computeObjectScale(spec, this.snapshot.count);
      const isVisible = scale > 0;
      const elevation =
        spec.layer === 'sky'
          ? -this.isoHalfH * 1.15 - spec.variant * 14
          : this.snapshot.world.archetype === 'mountain' && spec.layer === 'prop'
            ? -Math.max(0, 1 - Math.hypot(spec.gx, spec.gy)) * 32
            : 0;

      container.setPosition(pos.x, pos.y + elevation);
      container.setScale(isVisible ? scale : 0.001);
      container.setAlpha(isVisible ? 1 : 0);
      container.setVisible(isVisible);
      container.setDepth(this.computeNodeDepth(spec, pos.y));

      this.nodes.push({
        spec,
        container,
        currentScale: scale,
        visible: isVisible,
        baseX: pos.x,
        baseY: pos.y + elevation,
        phase: phaseRng() * Math.PI * 2,
      });
    }

    this.drawSkyAndAura();
    this.drawIslandBase();
    this.rebuildCosmetics();

    if (!instant && !this.snapshot.reducedMotion) {
      this.cameras.main.fadeIn(180, 245, 240, 226);
    }
  }

  private computeNodeDepth(spec: WorldObjectPlacement, screenY: number): number {
    if (spec.layer === 'terrain') return 42 + screenY * 0.01;
    if (spec.layer === 'water') return 46 + screenY * 0.01;
    if (spec.layer === 'sky') return 780 + screenY * 0.05;
    return 140 + screenY;
  }

  private repositionAllNodes(): void {
    for (const node of this.nodes) {
      const pos = this.isoToScreen(node.spec.gx, node.spec.gy);
      const elevation =
        node.spec.layer === 'sky'
          ? -this.isoHalfH * 1.15 - node.spec.variant * 14
          : this.snapshot.world.archetype === 'mountain' && node.spec.layer === 'prop'
            ? -Math.max(0, 1 - Math.hypot(node.spec.gx, node.spec.gy)) * 32
            : 0;
      node.baseX = pos.x;
      node.baseY = pos.y + elevation;
      node.container.setPosition(node.baseX, node.baseY);
      node.container.setDepth(this.computeNodeDepth(node.spec, pos.y));
    }
  }

  private drawSkyAndAura(): void {
    const w = this.scale.width || 400;
    const h = this.scale.height || 420;
    const p = this.snapshot.world.palette;
    const progress = Math.min(1, this.snapshot.count / Math.max(1, this.snapshot.world.targetCount));

    this.skyGfx.clear();

    // Soft multi-band atmospheric gradient sky
    const bands = 16;
    const isRamadan = this.snapshot.specialEvent === 'ramadan';
    const topHex = isRamadan ? '#16283B' : p.skyTop;
    const botHex = isRamadan ? '#2C4962' : p.skyBottom;

    for (let i = 0; i < bands; i++) {
      const t = i / (bands - 1);
      const col = lerpColor(topHex, botHex, t);
      this.skyGfx.fillStyle(col, 1);
      this.skyGfx.fillRect(0, Math.floor((h / bands) * i), w, Math.ceil(h / bands) + 2);
    }

    // Soft sunrise / golden Noor halo growing with progress
    const sunAlpha =
      this.snapshot.world.archetype === 'cosmos'
        ? 0.08 + progress * 0.16
        : 0.06 + progress * 0.24;
    const sunY = this.centerY - this.isoHalfH * 1.25;
    const sunCol = hexToInt(p.accentGold);
    this.skyGfx.fillStyle(sunCol, sunAlpha * 0.45);
    this.skyGfx.fillCircle(this.centerX, sunY, this.isoHalfW * (0.42 + progress * 0.36));
    this.skyGfx.fillStyle(0xfff8db, sunAlpha * 0.65);
    this.skyGfx.fillCircle(this.centerX, sunY, this.isoHalfW * (0.18 + progress * 0.14));

    // Optional soft sunbeams at stage 6 (count >= 81) or when Morning Sunbeams cosmetic is equipped
    this.sunbeamGfx.clear();
    const showBeams =
      this.snapshot.count >= 81 ||
      this.snapshot.equippedCosmetics.includes('cosmetic-sunbeams');
    if (showBeams) {
      const beamAlpha =
        this.snapshot.count >= 81
          ? 0.07 + ((this.snapshot.count - 80) / 20) * 0.08
          : 0.09;
      this.sunbeamGfx.fillStyle(0xfff4c2, beamAlpha);
      for (let i = -2; i <= 2; i++) {
        const bx = this.centerX + i * this.isoHalfW * 0.32;
        this.sunbeamGfx.beginPath();
        this.sunbeamGfx.moveTo(this.centerX + i * 16, sunY);
        this.sunbeamGfx.lineTo(bx - 22, this.centerY + this.isoHalfH * 0.65);
        this.sunbeamGfx.lineTo(bx + 26, this.centerY + this.isoHalfH * 0.65);
        this.sunbeamGfx.closePath();
        this.sunbeamGfx.fillPath();
      }
    }
  }

  private drawIslandBase(): void {
    const p = this.snapshot.world.palette;
    const count = this.snapshot.count;
    const lushT = Math.min(1, count / 65);
    const cx = this.centerX;
    const cy = this.centerY;
    const hw = this.isoHalfW;
    const hh = this.isoHalfH;
    const d = this.islandDepth;

    this.islandGfx.clear();
    this.crackGfx.clear();

    // Floating soft shadow under island
    this.islandGfx.fillStyle(0x162921, 0.13);
    this.islandGfx.fillEllipse(cx, cy + hh + d + 16, hw * 1.55, hh * 0.56);

    if (this.snapshot.world.archetype === 'cosmos') {
      // Celestial Astrolabe Floating Disc for Universe of Light
      const topCol = lerpColor(p.soilDry, p.soilLush, lushT);
      this.islandGfx.fillStyle(hexToInt(p.cliffDark), 0.92);
      this.islandGfx.fillEllipse(cx, cy + 12, hw * 1.92, hh * 1.88);

      this.islandGfx.fillStyle(topCol, 0.95);
      this.islandGfx.fillEllipse(cx, cy, hw * 1.88, hh * 1.82);

      // Subtle Islamic geometric astrolabe golden rings
      this.islandGfx.lineStyle(1.4, hexToInt(p.accentGold), 0.32 + lushT * 0.35);
      this.islandGfx.strokeEllipse(cx, cy, hw * 1.84, hh * 1.78);
      this.islandGfx.strokeEllipse(cx, cy, hw * 1.28, hh * 1.24);
      this.islandGfx.strokeEllipse(cx, cy, hw * 0.68, hh * 0.65);

      // Soft luminous galaxy spiral at center as count climbs
      if (count >= 20) {
        const galAlpha = Math.min(0.42, (count - 20) / 140);
        this.islandGfx.fillStyle(hexToInt(p.water), galAlpha);
        this.islandGfx.fillEllipse(cx, cy, hw * 0.95, hh * 0.92);
        this.islandGfx.fillStyle(hexToInt(p.accentGold), galAlpha * 0.9);
        this.islandGfx.fillEllipse(cx, cy, hw * 0.38, hh * 0.36);
      }
      return;
    }

    // Standard 2.5D Isometric Miniature Island Diamond
    const topX = cx;
    const topY = cy - hh;
    const rightX = cx + hw;
    const rightY = cy;
    const botX = cx;
    const botY = cy + hh;
    const leftX = cx - hw;
    const leftY = cy;

    // Left bevelled cliff cutaway
    this.islandGfx.fillStyle(hexToInt(p.cliffLight), 1);
    this.islandGfx.beginPath();
    this.islandGfx.moveTo(leftX, leftY);
    this.islandGfx.lineTo(botX, botY);
    this.islandGfx.lineTo(botX, botY + d);
    this.islandGfx.lineTo(leftX, leftY + d);
    this.islandGfx.closePath();
    this.islandGfx.fillPath();

    // Right shaded cliff cutaway
    this.islandGfx.fillStyle(hexToInt(p.cliffDark), 1);
    this.islandGfx.beginPath();
    this.islandGfx.moveTo(rightX, rightY);
    this.islandGfx.lineTo(botX, botY);
    this.islandGfx.lineTo(botX, botY + d);
    this.islandGfx.lineTo(rightX, rightY + d);
    this.islandGfx.closePath();
    this.islandGfx.fillPath();

    // Strata accent lines on cutaway sides
    this.islandGfx.lineStyle(1.5, 0x000000, 0.12);
    this.islandGfx.beginPath();
    this.islandGfx.moveTo(leftX, leftY + d * 0.45);
    this.islandGfx.lineTo(botX, botY + d * 0.45);
    this.islandGfx.lineTo(rightX, rightY + d * 0.45);
    this.islandGfx.strokePath();

    // Top diamond ground (smoothly transitions from barren dry soil -> lush emerald turf)
    const groundCol = lerpColor(p.soilDry, p.soilLush, lushT);
    this.islandGfx.fillStyle(groundCol, 1);
    this.islandGfx.beginPath();
    this.islandGfx.moveTo(topX, topY);
    this.islandGfx.lineTo(rightX, rightY);
    this.islandGfx.lineTo(botX, botY);
    this.islandGfx.lineTo(leftX, leftY);
    this.islandGfx.closePath();
    this.islandGfx.fillPath();

    // Crisp warm rim highlight along top diamond edge
    this.islandGfx.lineStyle(1.6, 0xffffff, 0.25 + lushT * 0.2);
    this.islandGfx.beginPath();
    this.islandGfx.moveTo(leftX, leftY);
    this.islandGfx.lineTo(topX, topY);
    this.islandGfx.lineTo(rightX, rightY);
    this.islandGfx.strokePath();

    // Subtle emerald grass lip draping slightly over the front edges as soil turns lush
    if (lushT > 0.22) {
      this.islandGfx.lineStyle(4, hexToInt(p.foliageLight), Math.min(0.85, (lushT - 0.2) * 1.1));
      this.islandGfx.beginPath();
      this.islandGfx.moveTo(leftX + 3, leftY + 2);
      this.islandGfx.lineTo(botX, botY + 2);
      this.islandGfx.lineTo(rightX - 3, rightY + 2);
      this.islandGfx.strokePath();
    }

    // For Mountain of Light: raised isometric alpine peak in the center-back
    if (this.snapshot.world.archetype === 'mountain') {
      const peakH = hh * (0.78 + lushT * 0.35);
      const peakX = cx;
      const peakY = cy - peakH;
      const baseSpan = hw * 0.48;
      const baseY = cy - hh * 0.08;

      // Left sunlit mountain slope
      this.islandGfx.fillStyle(lerpColor('#988C7E', '#578F6B', lushT * 0.7), 1);
      this.islandGfx.beginPath();
      this.islandGfx.moveTo(peakX, peakY);
      this.islandGfx.lineTo(peakX - baseSpan, baseY);
      this.islandGfx.lineTo(peakX, baseY + hh * 0.28);
      this.islandGfx.closePath();
      this.islandGfx.fillPath();

      // Right shaded mountain slope
      this.islandGfx.fillStyle(lerpColor('#6F665C', '#34634C', lushT * 0.7), 1);
      this.islandGfx.beginPath();
      this.islandGfx.moveTo(peakX, peakY);
      this.islandGfx.lineTo(peakX + baseSpan, baseY);
      this.islandGfx.lineTo(peakX, baseY + hh * 0.28);
      this.islandGfx.closePath();
      this.islandGfx.fillPath();

      // Illuminated golden-snow summit cap
      this.islandGfx.fillStyle(lerpColor('#E8E1D6', '#FFF6DA', Math.min(1, count / 75)), 0.95);
      this.islandGfx.beginPath();
      this.islandGfx.moveTo(peakX, peakY);
      this.islandGfx.lineTo(peakX - baseSpan * 0.3, peakY + peakH * 0.32);
      this.islandGfx.lineTo(peakX, peakY + peakH * 0.38);
      this.islandGfx.lineTo(peakX + baseSpan * 0.3, peakY + peakH * 0.32);
      this.islandGfx.closePath();
      this.islandGfx.fillPath();
    }

    // Dry cracked earth lines that gradually heal & fade away between count 0..25
    const crackAlpha = Math.max(0, 1 - count / 26) * 0.42;
    if (crackAlpha > 0.01) {
      this.crackGfx.lineStyle(1.3, 0x5c422a, crackAlpha);
      for (const c of this.cracks) {
        const p1 = this.isoToScreen(c.x1, c.y1);
        const p2 = this.isoToScreen(c.x2, c.y2);
        const p3 = this.isoToScreen(c.x3, c.y3);
        this.crackGfx.beginPath();
        this.crackGfx.moveTo(p1.x, p1.y);
        this.crackGfx.lineTo(p2.x, p2.y);
        this.crackGfx.lineTo(p3.x, p3.y);
        this.crackGfx.strokePath();
      }
    }
  }

  private buildObjectGraphic(spec: WorldObjectPlacement): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0);
    const g = this.add.graphics();
    const p = this.snapshot.world.palette;
    const foliLight = hexToInt(p.foliageLight);
    const foliDark = hexToInt(p.foliageDark);
    const gold = hexToInt(p.accentGold);
    const blossom = hexToInt(p.blossom);
    const water = hexToInt(p.water);
    const waterHi = hexToInt(p.waterHighlight);

    switch (spec.kind) {
      case 'seed': {
        g.fillStyle(0x7c5839, 0.72);
        g.fillEllipse(0, 2, 12, 6);
        g.fillStyle(gold, 1);
        g.fillCircle(0, -1, 3.2);
        break;
      }
      case 'sprout': {
        g.fillStyle(0x63442a, 0.45);
        g.fillEllipse(0, 2, 10, 5);
        g.lineStyle(2, foliDark, 1);
        g.beginPath();
        g.moveTo(0, 1);
        g.lineTo(0, -9);
        g.strokePath();
        g.fillStyle(foliLight, 1);
        g.fillEllipse(-4, -9, 7, 4);
        g.fillEllipse(4, -10, 7, 4);
        break;
      }
      case 'grass': {
        g.lineStyle(1.8, foliLight, 0.95);
        g.beginPath();
        g.moveTo(-4, 2);
        g.lineTo(-7, -7);
        g.moveTo(0, 2);
        g.lineTo(0, -10);
        g.moveTo(4, 2);
        g.lineTo(7, -6);
        g.strokePath();
        break;
      }
      case 'flower':
      case 'rose': {
        g.fillStyle(foliDark, 0.85);
        g.fillEllipse(0, 2, 11, 5.5);
        const petCol = spec.kind === 'rose' || spec.variant % 2 === 0 ? blossom : gold;
        g.fillStyle(petCol, 1);
        g.fillCircle(-3, -4, 3);
        g.fillCircle(3, -4, 3);
        g.fillCircle(0, -7, 3);
        g.fillCircle(0, -2, 2.8);
        g.fillStyle(0xfff6d2, 1);
        g.fillCircle(0, -4.5, 1.8);
        break;
      }
      case 'bush': {
        g.fillStyle(0x162921, 0.16);
        g.fillEllipse(0, 3, 20, 9);
        g.fillStyle(foliDark, 1);
        g.fillCircle(-5, -4, 7.5);
        g.fillCircle(5, -4, 7);
        g.fillStyle(foliLight, 1);
        g.fillCircle(0, -8, 8.5);
        g.fillStyle(blossom, 0.9);
        g.fillCircle(-3, -9, 1.8);
        g.fillCircle(4, -7, 1.8);
        break;
      }
      case 'crop': {
        g.fillStyle(0x7c5534, 0.65);
        g.fillEllipse(0, 2, 16, 7);
        g.lineStyle(2, foliLight, 1);
        for (let i = -4; i <= 4; i += 4) {
          g.beginPath();
          g.moveTo(i, 1);
          g.lineTo(i, -11);
          g.strokePath();
        }
        break;
      }
      case 'wheat': {
        g.fillStyle(0x523920, 0.2);
        g.fillEllipse(0, 3, 16, 7);
        g.lineStyle(2, 0xc7922e, 1);
        for (let i = -4; i <= 4; i += 4) {
          g.beginPath();
          g.moveTo(i, 2);
          g.lineTo(i + (i * 0.35), -14);
          g.strokePath();
          g.fillStyle(gold, 1);
          g.fillEllipse(i + (i * 0.4), -16, 4.5, 8);
        }
        break;
      }
      case 'sapling':
      case 'tree':
      case 'fruitTree': {
        const isMature = spec.kind !== 'sapling';
        const trunkH = isMature ? 22 : 14;
        const crownR = isMature ? 14 : 9.5;
        g.fillStyle(0x162921, 0.18);
        g.fillEllipse(0, 4, crownR * 1.9, crownR * 0.85);
        g.fillStyle(0x744b2b, 1);
        g.fillRoundedRect(-3, -trunkH, 6, trunkH + 3, 2);
        g.fillStyle(foliDark, 1);
        g.fillCircle(crownR * 0.45, -trunkH - 4, crownR * 0.78);
        g.fillCircle(-crownR * 0.45, -trunkH - 3, crownR * 0.82);
        g.fillStyle(foliLight, 1);
        g.fillCircle(0, -trunkH - 10, crownR);
        g.fillStyle(0x88d498, 0.32);
        g.fillCircle(-crownR * 0.25, -trunkH - 13, crownR * 0.45);
        if (spec.kind === 'fruitTree') {
          g.fillStyle(blossom, 1);
          g.fillCircle(-5, -trunkH - 11, 2.3);
          g.fillCircle(5, -trunkH - 9, 2.3);
          g.fillStyle(gold, 1);
          g.fillCircle(0, -trunkH - 5, 2.4);
          g.fillCircle(-7, -trunkH - 3, 2.1);
        }
        break;
      }
      case 'palm': {
        g.fillStyle(0x162921, 0.16);
        g.fillEllipse(0, 4, 20, 8);
        g.lineStyle(4.5, 0x8f6239, 1);
        g.beginPath();
        g.moveTo(0, 2);
        g.lineTo(3, -14);
        g.lineTo(1, -28);
        g.strokePath();
        const angles = [-2.5, -1.9, -1.2, -0.5, 0.2];
        for (const a of angles) {
          g.lineStyle(3.2, foliLight, 1);
          g.beginPath();
          g.moveTo(1, -28);
          g.lineTo(1 + Math.cos(a) * 16, -28 + Math.sin(a) * 11 + 5);
          g.strokePath();
        }
        g.fillStyle(gold, 0.95);
        g.fillCircle(-1, -26, 2.2);
        g.fillCircle(3, -25, 2.2);
        break;
      }
      case 'pine': {
        g.fillStyle(0x162921, 0.18);
        g.fillEllipse(0, 3, 18, 8);
        g.fillStyle(0x694529, 1);
        g.fillRect(-2.5, -10, 5, 12);
        g.fillStyle(foliDark, 1);
        g.fillTriangle(0, -28, -12, -8, 12, -8);
        g.fillStyle(foliLight, 1);
        g.fillTriangle(0, -34, -9, -16, 9, -16);
        break;
      }
      case 'stone':
      case 'pathStone': {
        g.fillStyle(0xc8bfa8, 1);
        g.fillEllipse(0, 0, spec.kind === 'pathStone' ? 16 : 13, 8);
        g.fillStyle(0xebe4d4, 0.65);
        g.fillEllipse(-2, -1.5, 8, 4);
        break;
      }
      case 'spring': {
        g.fillStyle(0x9a8f7c, 1);
        g.fillEllipse(0, 0, 28, 15);
        g.fillStyle(water, 1);
        g.fillEllipse(0, 0, 22, 11);
        g.fillStyle(waterHi, 0.85);
        g.fillEllipse(-2, -1, 10, 4.5);
        break;
      }
      case 'streamTile': {
        g.fillStyle(water, 0.92);
        g.fillEllipse(0, 0, 32, 16);
        g.fillStyle(waterHi, 0.45);
        g.fillEllipse(-3, -1, 14, 5);
        break;
      }
      case 'waterfall': {
        // Cascading waterfall pouring down the front-right face of the island
        g.fillStyle(water, 0.92);
        g.fillRoundedRect(-9, -4, 18, this.islandDepth + 24, 5);
        g.fillStyle(waterHi, 0.68);
        g.fillRoundedRect(-5, -2, 4, this.islandDepth + 18, 2);
        g.fillRoundedRect(2, 2, 3, this.islandDepth + 14, 2);
        g.fillStyle(0xffffff, 0.72);
        g.fillEllipse(0, this.islandDepth + 20, 24, 9);
        break;
      }
      case 'well': {
        g.fillStyle(0xb6a990, 1);
        g.fillEllipse(0, 2, 24, 13);
        g.fillStyle(0x91836c, 1);
        g.fillRect(-11, -7, 22, 9);
        g.fillStyle(water, 1);
        g.fillEllipse(0, -7, 18, 9);
        g.lineStyle(2.2, 0x744c2b, 1);
        g.beginPath();
        g.moveTo(-9, -7);
        g.lineTo(-9, -20);
        g.lineTo(9, -20);
        g.lineTo(9, -7);
        g.strokePath();
        g.fillStyle(gold, 0.9);
        g.fillTriangle(0, -26, -12, -19, 12, -19);
        break;
      }
      case 'fountain': {
        // Octagonal marble & turquoise Islamic courtyard fountain
        g.fillStyle(0x162921, 0.16);
        g.fillEllipse(0, 5, 42, 20);
        g.fillStyle(0xeae3d2, 1);
        g.fillEllipse(0, 0, 38, 19);
        g.fillStyle(water, 1);
        g.fillEllipse(0, -1, 30, 14);
        g.fillStyle(0xf5f0e2, 1);
        g.fillRoundedRect(-4, -15, 8, 15, 2);
        g.fillStyle(gold, 1);
        g.fillCircle(0, -16, 3.2);
        g.lineStyle(2, waterHi, 0.9);
        g.beginPath();
        g.moveTo(0, -18);
        g.lineTo(-9, -6);
        g.moveTo(0, -18);
        g.lineTo(9, -6);
        g.strokePath();
        break;
      }
      case 'bridge': {
        g.fillStyle(0x8e623d, 1);
        g.fillRoundedRect(-18, -8, 36, 12, 4);
        g.fillStyle(0xb58559, 1);
        g.fillRoundedRect(-16, -10, 32, 6, 2);
        g.lineStyle(2, 0x6b4528, 1);
        g.beginPath();
        g.moveTo(-16, -10);
        g.lineTo(-16, -16);
        g.lineTo(16, -16);
        g.lineTo(16, -10);
        g.strokePath();
        break;
      }
      case 'pavilion': {
        // Peaceful isometric courtyard pavilion with emerald dome
        g.fillStyle(0x162921, 0.18);
        g.fillEllipse(0, 5, 38, 18);
        g.fillStyle(0xf2ead7, 1);
        g.fillRoundedRect(-14, -22, 28, 24, 3);
        g.fillStyle(0xd9cdb5, 1);
        g.fillRect(0, -22, 14, 24);
        // Pointed Islamic archway doorway
        g.fillStyle(0x1d4e3c, 0.9);
        g.fillRoundedRect(-5, -13, 10, 15, 5);
        // Emerald dome + golden finial
        g.fillStyle(0x1e7657, 1);
        g.fillCircle(0, -23, 13);
        g.fillStyle(gold, 1);
        g.fillCircle(0, -37, 2.4);
        g.fillRect(-0.8, -36, 1.6, 4);
        break;
      }
      case 'lantern': {
        g.fillStyle(gold, 0.2);
        g.fillCircle(0, -13, 14);
        g.fillStyle(0x6e4e2a, 1);
        g.fillRect(-1.5, -18, 3, 20);
        g.fillStyle(gold, 1);
        g.fillRoundedRect(-4.5, -17, 9, 10, 2);
        g.fillStyle(0xfff7d4, 0.95);
        g.fillCircle(0, -12, 3);
        break;
      }
      case 'star': {
        const s = 4 + (spec.variant % 3) * 1.6;
        g.fillStyle(gold, 0.25);
        g.fillCircle(0, 0, s * 2.1);
        g.fillStyle(0xfff7d6, 1);
        g.fillTriangle(0, -s * 1.6, -s * 0.45, 0, s * 0.45, 0);
        g.fillTriangle(0, s * 1.6, -s * 0.45, 0, s * 0.45, 0);
        g.fillTriangle(-s * 1.6, 0, 0, -s * 0.45, 0, s * 0.45);
        g.fillTriangle(s * 1.6, 0, 0, -s * 0.45, 0, s * 0.45);
        break;
      }
      case 'planet': {
        const pr = 8 + (spec.variant % 3) * 2.5;
        const pCol = spec.variant % 2 === 0 ? water : gold;
        g.fillStyle(pCol, 0.95);
        g.fillCircle(0, 0, pr);
        g.fillStyle(0xffffff, 0.28);
        g.fillCircle(-pr * 0.3, -pr * 0.3, pr * 0.35);
        g.lineStyle(1.6, hexToInt(p.accentGold), 0.72);
        g.strokeEllipse(0, 1, pr * 3.1, pr * 0.95);
        break;
      }
      case 'nebula': {
        const nCol = spec.variant % 2 === 0 ? hexToInt(p.blossom) : water;
        g.fillStyle(nCol, 0.22);
        g.fillEllipse(0, 0, 44, 24);
        g.fillStyle(gold, 0.16);
        g.fillEllipse(6, -3, 24, 14);
        break;
      }
      case 'butterfly': {
        g.fillStyle(gold, 0.95);
        g.fillEllipse(-4, -2, 7, 5);
        g.fillEllipse(4, -2, 7, 5);
        g.fillStyle(blossom, 0.85);
        g.fillEllipse(-3, 2, 5, 4);
        g.fillEllipse(3, 2, 5, 4);
        break;
      }
      case 'bird': {
        g.lineStyle(2, 0x264b3b, 0.75);
        g.beginPath();
        g.moveTo(-7, 2);
        g.lineTo(-2, -3);
        g.lineTo(0, 0);
        g.lineTo(2, -3);
        g.lineTo(7, 2);
        g.strokePath();
        break;
      }
      case 'cloud': {
        g.fillStyle(0xffffff, 0.76);
        g.fillCircle(-12, 0, 9);
        g.fillCircle(0, -4, 12);
        g.fillCircle(12, 0, 8.5);
        g.fillRoundedRect(-16, -2, 32, 10, 5);
        break;
      }
      case 'lily': {
        g.fillStyle(foliLight, 0.95);
        g.fillEllipse(0, 0, 12, 6);
        g.fillStyle(blossom, 1);
        g.fillCircle(0, -2, 3);
        g.fillStyle(0xfff9db, 1);
        g.fillCircle(0, -2, 1.3);
        break;
      }
    }

    container.add(g);
    return container;
  }

  private rebuildCosmetics(): void {
    this.cosmeticLayer.removeAll(true);
    const equipped = new Set(this.snapshot.equippedCosmetics);
    const p = this.snapshot.world.palette;
    const gold = hexToInt(p.accentGold);

    // Golden Garden Lanterns cosmetic or Ramadan evening lanterns
    if (equipped.has('cosmetic-lanterns') || this.snapshot.specialEvent === 'ramadan') {
      const coords: Array<[number, number]> = [
        [-0.72, 0.08],
        [0.72, 0.08],
        [0.0, -0.74],
      ];
      for (const [gx, gy] of coords) {
        const pos = this.isoToScreen(gx, gy);
        const g = this.add.graphics();
        g.fillStyle(gold, 0.25);
        g.fillCircle(pos.x, pos.y - 16, 18);
        g.fillStyle(0x6e4b25, 1);
        g.fillRect(pos.x - 1.5, pos.y - 20, 3, 21);
        g.fillStyle(gold, 1);
        g.fillRoundedRect(pos.x - 5, pos.y - 20, 10, 11, 2.5);
        g.fillStyle(0xfff8d9, 1);
        g.fillCircle(pos.x, pos.y - 14.5, 3.2);
        this.cosmeticLayer.add(g);
      }
    }

    // Geometric Garden Arch cosmetic
    if (equipped.has('cosmetic-arch')) {
      const pos = this.isoToScreen(0, -0.58);
      const g = this.add.graphics();
      g.lineStyle(4, gold, 0.95);
      g.beginPath();
      g.moveTo(pos.x - 18, pos.y + 4);
      g.lineTo(pos.x - 18, pos.y - 24);
      g.lineTo(pos.x, pos.y - 38);
      g.lineTo(pos.x + 18, pos.y - 24);
      g.lineTo(pos.x + 18, pos.y + 4);
      g.strokePath();
      g.fillStyle(0x14533c, 0.9);
      g.fillCircle(pos.x, pos.y - 38, 3.5);
      this.cosmeticLayer.add(g);
    }

    // Water Lilies cosmetic
    if (equipped.has('cosmetic-lilies')) {
      const coords: Array<[number, number]> = [
        [-0.14, -0.06],
        [0.14, 0.14],
        [0.24, 0.26],
      ];
      for (const [gx, gy] of coords) {
        const pos = this.isoToScreen(gx, gy);
        const g = this.add.graphics();
        g.fillStyle(0x3ba36b, 0.95);
        g.fillEllipse(pos.x, pos.y, 13, 6.5);
        g.fillStyle(0xf8a7c1, 1);
        g.fillCircle(pos.x, pos.y - 2, 3.2);
        this.cosmeticLayer.add(g);
      }
    }

    // Starlight Crescent cosmetic or Ramadan crescent
    if (equipped.has('cosmetic-chime') || this.snapshot.specialEvent === 'ramadan') {
      const cx = this.centerX + this.isoHalfW * 0.65;
      const cy = this.centerY - this.isoHalfH * 1.45;
      const g = this.add.graphics();
      g.fillStyle(gold, 0.92);
      g.fillCircle(cx, cy, 11);
      g.fillStyle(
        hexToInt(
          this.snapshot.specialEvent === 'ramadan' ? '#16283B' : p.skyTop
        ),
        1
      );
      g.fillCircle(cx + 4.5, cy - 2, 9.5);
      this.cosmeticLayer.add(g);
    }
  }

  private updateNodesForCount(delta: 1 | -1 | 0): void {
    const count = this.snapshot.count;
    const dur = AnimationManager.getTweenDuration(260, this.snapshot.reducedMotion);

    for (const node of this.nodes) {
      const targetScale = GrowthManager.computeObjectScale(node.spec, count);
      const shouldShow = targetScale > 0;

      if (shouldShow && !node.visible) {
        node.visible = true;
        node.currentScale = targetScale;
        node.container.setVisible(true);
        node.container.setScale(0.05);
        node.container.setAlpha(0);
        this.tweens.killTweensOf(node.container);
        this.tweens.add({
          targets: node.container,
          scale: targetScale,
          alpha: 1,
          duration: dur,
          ease: 'Back.easeOut',
        });
      } else if (!shouldShow && node.visible) {
        node.visible = false;
        node.currentScale = 0;
        this.tweens.killTweensOf(node.container);
        this.tweens.add({
          targets: node.container,
          scale: 0.01,
          alpha: 0,
          duration: Math.min(180, dur),
          onComplete: () => {
            if (!node.visible) node.container.setVisible(false);
          },
        });
      } else if (shouldShow && Math.abs(targetScale - node.currentScale) > 0.015) {
        node.currentScale = targetScale;
        this.tweens.killTweensOf(node.container);
        this.tweens.add({
          targets: node.container,
          scale: targetScale,
          duration: dur,
          ease: 'Sine.easeOut',
        });
      }
    }

    // Subtle island bounce on growth if motion allowed
    if (delta === 1 && !this.snapshot.reducedMotion) {
      const recentNode = this.nodes.find((n) => n.spec.unlockAt === count);
      if (recentNode) {
        this.spawnGoldenRipple(recentNode.baseX, recentNode.baseY);
      }
    }
  }

  private spawnGoldenRipple(x: number, y: number): void {
    const ring = this.add.circle(x, y, 5, hexToInt(this.snapshot.world.palette.accentGold), 0);
    ring.setStrokeStyle(2, hexToInt(this.snapshot.world.palette.accentGold), 0.85);
    ring.setDepth(850);
    this.tweens.add({
      targets: ring,
      scaleX: 3.4,
      scaleY: 1.7,
      alpha: 0,
      duration: 460,
      ease: 'Cubic.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private triggerTapFeedback(): void {
    if (this.snapshot.reducedMotion || !this.emitter) return;

    const count = this.snapshot.count;
    const targetNode =
      this.nodes.find((n) => n.spec.unlockAt === count) ??
      this.nodes[count % Math.max(1, this.nodes.length)];

    const tx = targetNode ? targetNode.baseX : this.centerX;
    const ty = targetNode ? targetNode.baseY : this.centerY;

    const budget = AnimationManager.getParticleBudget(
      this.snapshot.reducedMotion,
      this.snapshot.lowPowerMode
    );
    const burst = Math.max(4, Math.floor(budget * 0.45));
    this.emitter.setParticleTint(hexToInt(this.snapshot.world.palette.particle));
    this.emitter.explode(burst, tx, ty - 6);
  }

  update(_time: number, deltaMs: number): void {
    if (!this.ready || this.snapshot.reducedMotion) return;

    const dt = Math.min(50, deltaMs) / 1000;
    this.elapsed += dt;

    // Gentle idle animations: swaying trees, fluttering butterflies, gliding birds, drifting clouds
    const swayAmt = this.snapshot.lowPowerMode ? 0.015 : 0.028;

    for (const node of this.nodes) {
      if (!node.visible) continue;
      const k = node.spec.kind;
      if (k === 'tree' || k === 'fruitTree' || k === 'sapling' || k === 'palm' || k === 'wheat') {
        node.container.rotation = Math.sin(this.elapsed * 1.45 + node.phase) * swayAmt;
      } else if (k === 'butterfly') {
        const ox = Math.cos(this.elapsed * 1.3 + node.phase) * 18;
        const oy = Math.sin(this.elapsed * 2.4 + node.phase) * 9;
        node.container.setPosition(node.baseX + ox, node.baseY + oy);
        node.container.setScale(
          node.currentScale * (0.75 + 0.25 * Math.abs(Math.sin(this.elapsed * 9 + node.phase))),
          node.currentScale
        );
      } else if (k === 'bird') {
        const span = this.isoHalfW * 1.4;
        const drift = ((this.elapsed * 18 + node.phase * 40) % (span * 2)) - span;
        node.container.setPosition(
          this.centerX + drift,
          node.baseY + Math.sin(this.elapsed * 2 + node.phase) * 6
        );
      } else if (k === 'cloud') {
        const span = this.isoHalfW * 1.6;
        const drift = ((this.elapsed * 7 + node.phase * 50) % (span * 2)) - span;
        node.container.setPosition(this.centerX + drift, node.baseY);
      } else if (k === 'star') {
        node.container.setAlpha(0.72 + 0.28 * Math.sin(this.elapsed * 2.2 + node.phase));
      }
    }

    // Animated shimmering water highlights when flowing water is active (count >= 41)
    this.waterAnimGfx.clear();
    if (
      this.snapshot.world.archetype !== 'cosmos' &&
      this.snapshot.count >= 41
    ) {
      const hi = hexToInt(this.snapshot.world.palette.waterHighlight);
      for (const node of this.nodes) {
        if (!node.visible) continue;
        if (node.spec.kind === 'streamTile' || node.spec.kind === 'spring') {
          const shimmer = (Math.sin(this.elapsed * 3.1 + node.phase) + 1) * 0.5;
          this.waterAnimGfx.fillStyle(hi, 0.25 + shimmer * 0.4);
          this.waterAnimGfx.fillEllipse(
            node.baseX + (shimmer - 0.5) * 8,
            node.baseY,
            10,
            3
          );
        } else if (node.spec.kind === 'waterfall') {
          const dropY = (this.elapsed * 36) % (this.islandDepth + 14);
          this.waterAnimGfx.fillStyle(0xffffff, 0.72);
          this.waterAnimGfx.fillCircle(node.baseX - 2, node.baseY + dropY, 2.2);
          this.waterAnimGfx.fillCircle(
            node.baseX + 3,
            node.baseY + ((dropY + 12) % (this.islandDepth + 14)),
            2
          );
        }
      }
    }
  }
}

/**
 * WorldEngine — encapsulates the Phaser.Game lifecycle, visibility pausing,
 * reactive state syncing, and safe teardown for React components.
 */
export class WorldEngine {
  private game: Phaser.Game | null = null;
  private scene: IsometricWorldScene | null = null;
  private visibilityHandler: (() => void) | null = null;

  constructor(container: HTMLElement, initialSnapshot: WorldRenderSnapshot) {
    this.scene = new IsometricWorldScene(initialSnapshot);
    this.game = new Phaser.Game({
      type: Phaser.AUTO,
      parent: container,
      width: container.clientWidth || 400,
      height: container.clientHeight || 420,
      transparent: true,
      antialias: true,
      roundPixels: false,
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.CENTER_BOTH,
      },
      fps: {
        target: initialSnapshot.lowPowerMode ? 30 : 60,
        forceSetTimeOut: false,
      },
      scene: [this.scene],
    });

    // Pause non-essential animations when tab is hidden
    this.visibilityHandler = () => {
      if (!this.game) return;
      if (document.hidden) {
        this.game.loop.sleep();
      } else {
        this.game.loop.wake();
      }
    };
    document.addEventListener('visibilitychange', this.visibilityHandler);
  }

  public sync(snapshot: WorldRenderSnapshot, delta: 1 | -1 | 0 = 0): void {
    this.scene?.syncSnapshot(snapshot, delta);
  }

  public celebrateCompletion(): void {
    this.scene?.playCompletionCelebration();
  }

  public destroy(): void {
    if (this.visibilityHandler) {
      document.removeEventListener('visibilitychange', this.visibilityHandler);
      this.visibilityHandler = null;
    }
    if (this.game) {
      this.game.destroy(true);
      this.game = null;
    }
    this.scene = null;
  }
}
