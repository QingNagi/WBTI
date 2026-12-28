import { BRAND } from '../config/brand';
import type { QuizResult } from '../types';
import {
  DIM_SHORT_LABELS,
  getConservationBadges,
  getSpeciesImageUrl,
  sheepTypes,
} from './scoring';

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = src;
  });
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number
): string[] {
  const lines: string[] = [];
  let current = '';
  for (const ch of text) {
    if (ch === '\n') {
      lines.push(current);
      current = '';
      continue;
    }
    const test = current + ch;
    if (ctx.measureText(test).width > maxWidth && current.length > 0) {
      lines.push(current);
      current = ch;
    } else {
      current = test;
    }
  }
  if (current) lines.push(current);
  return lines;
}

const IUCN_COLORS: Record<string, { bg: string; fg: string }> = {
  CR: { bg: '#fde8e8', fg: '#b91c1c' },
  EN: { bg: '#ffedd5', fg: '#c2410c' },
  VU: { bg: '#fef3c7', fg: '#a16207' },
  NT: { bg: '#e0f2ec', fg: '#1f6f54' },
};

const FONT_STACK =
  '-apple-system, BlinkMacSystemFont, "PingFang SC", "Microsoft YaHei", "Hiragino Sans GB", sans-serif';

export interface PosterAsset {
  dataUrl: string;
  filename: string;
}

export function shouldShowPosterSavePreview(): boolean {
  if (typeof navigator === 'undefined' || typeof window === 'undefined') {
    return false;
  }
  const ua = navigator.userAgent || '';
  const inAppBrowser =
    /MicroMessenger|aweme|BytedanceWebview|NewsArticle|QQ\/|Weibo|AlipayClient|DingTalk|MQQBrowser/i.test(
      ua
    );
  const mobileUa = /Android|iPhone|iPad|iPod|Mobile|HarmonyOS/i.test(ua);
  const narrowViewport = window.matchMedia('(max-width: 640px)').matches;
  return inAppBrowser || mobileUa || narrowViewport;
}

export function triggerPosterDownload(asset: PosterAsset): void {
  const a = document.createElement('a');
  a.href = asset.dataUrl;
  a.download = asset.filename;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
}

export async function renderResultPoster(result: QuizResult): Promise<PosterAsset> {
  const W = 900;
  const H = 1580;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) throw new Error('Canvas 2D context unavailable');

  const { species } = result;
  const badges = getConservationBadges(species);

  // 1. Background gradient
  const bgGrad = ctx.createLinearGradient(0, 0, W, H);
  bgGrad.addColorStop(0, '#f3f7f1');
  bgGrad.addColorStop(0.5, '#f7f9f5');
  bgGrad.addColorStop(1, '#eaf2ea');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, W, H);

  // Subtle geometric corner accents
  ctx.save();
  ctx.fillStyle = 'rgba(45, 90, 69, 0.06)';
  ctx.beginPath();
  ctx.moveTo(W, 0);
  ctx.lineTo(W - 260, 0);
  ctx.lineTo(W, 210);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Outer card frame
  const pad = 40;
  drawRoundedRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 32);
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = 'rgba(26, 39, 32, 0.08)';
  ctx.shadowBlur = 32;
  ctx.shadowOffsetY = 12;
  ctx.fill();
  ctx.shadowColor = 'transparent';
  ctx.strokeStyle = '#d6e3d7';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 2. Top brand bar
  const innerX = 76;
  const innerW = W - innerX * 2;
  let y = 84;

  ctx.fillStyle = '#2d5a45';
  ctx.font = `800 28px ${FONT_STACK}`;
  ctx.fillText(BRAND.shortName, innerX, y + 24);

  const brandW = ctx.measureText(BRAND.shortName).width;
  ctx.fillStyle = '#6c7d73';
  ctx.font = `500 18px ${FONT_STACK}`;
  ctx.fillText(`· ${BRAND.zhTitle}`, innerX + brandW + 12, y + 22);

  // Right pill: fullCode
  const codeText = result.fullCode;
  ctx.font = `800 24px ${FONT_STACK}`;
  const codeW = ctx.measureText(codeText).width + 38;
  drawRoundedRect(ctx, W - innerX - codeW, y - 6, codeW, 42, 21);
  ctx.fillStyle = '#2d5a45';
  ctx.fill();
  ctx.fillStyle = '#ffffff';
  ctx.fillText(codeText, W - innerX - codeW + 19, y + 23);

  y += 58;

  // 3. Hero square illustration (480x480 centered inside subtle frame)
  const imgSize = 470;
  const imgX = (W - imgSize) / 2;
  const imgY = y;

  try {
    const img = await loadImage(getSpeciesImageUrl(species.code));
    ctx.save();
    drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 26);
    ctx.clip();
    ctx.drawImage(img, imgX, imgY, imgSize, imgSize);
    ctx.restore();
  } catch {
    drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 26);
    ctx.fillStyle = '#e7efe8';
    ctx.fill();
  }

  // Border around image
  drawRoundedRect(ctx, imgX, imgY, imgSize, imgSize, 26);
  ctx.strokeStyle = '#d6e3d7';
  ctx.lineWidth = 2;
  ctx.stroke();

  y += imgSize + 34;

  // 4. Species name + scientific name + conservation badges
  ctx.textAlign = 'center';
  ctx.fillStyle = '#1a2720';
  ctx.font = `800 40px ${FONT_STACK}`;
  ctx.fillText(species.chineseName, W / 2, y + 36);

  y += 50;
  ctx.fillStyle = '#607066';
  ctx.font = `italic 500 20px ${FONT_STACK}`;
  ctx.fillText(`${species.scientificName} · ${species.archetype}`, W / 2, y + 18);

  y += 38;

  // Conservation pills centered
  const iucnStyle = IUCN_COLORS[badges.iucnTier] ?? IUCN_COLORS.NT;
  ctx.font = `700 18px ${FONT_STACK}`;
  const pill1W = ctx.measureText(badges.iucnLabel).width + 28;
  const pill2W = ctx.measureText(badges.chinaLabel).width + 28;
  const pillGap = 14;
  const totalPillW = pill1W + pill2W + pillGap;
  const pillStartX = (W - totalPillW) / 2;

  ctx.textAlign = 'left';
  drawRoundedRect(ctx, pillStartX, y, pill1W, 34, 17);
  ctx.fillStyle = iucnStyle.bg;
  ctx.fill();
  ctx.fillStyle = iucnStyle.fg;
  ctx.fillText(badges.iucnLabel, pillStartX + 14, y + 23);

  drawRoundedRect(ctx, pillStartX + pill1W + pillGap, y, pill2W, 34, 17);
  ctx.fillStyle = badges.chinaTier === 'L1' ? '#fef3c7' : '#ebf2ea';
  ctx.fill();
  ctx.fillStyle = badges.chinaTier === 'L1' ? '#92400e' : '#2d5a45';
  ctx.fillText(badges.chinaLabel, pillStartX + pill1W + pillGap + 14, y + 23);

  y += 56;

  // 5. Meme Title & Tagline Spotlight Box
  ctx.font = `700 24px ${FONT_STACK}`;
  const memeLines = wrapText(ctx, `「${species.memeTitle}」`, innerW - 48);
  ctx.font = `500 21px ${FONT_STACK}`;
  const tagLines = wrapText(ctx, `“${species.humorousTagline}”`, innerW - 48);

  const boxH = 26 + memeLines.length * 34 + 12 + tagLines.length * 32 + 24;
  drawRoundedRect(ctx, innerX, y, innerW, boxH, 22);
  ctx.fillStyle = '#f2f7f2';
  ctx.fill();
  ctx.strokeStyle = '#d6e3d7';
  ctx.lineWidth = 1.5;
  ctx.stroke();

  let boxY = y + 40;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#244b39';
  ctx.font = `800 25px ${FONT_STACK}`;
  for (const line of memeLines) {
    ctx.fillText(line, W / 2, boxY);
    boxY += 34;
  }
  boxY += 6;
  ctx.fillStyle = '#33463b';
  ctx.font = `500 20px ${FONT_STACK}`;
  for (const line of tagLines) {
    ctx.fillText(line, W / 2, boxY);
    boxY += 31;
  }

  y += boxH + 30;

  // 6. 5-Dimension Percentage Bars
  ctx.textAlign = 'left';
  ctx.fillStyle = '#1a2720';
  ctx.font = `700 20px ${FONT_STACK}`;
  ctx.fillText('五维行为倾向比例', innerX, y + 18);
  y += 34;

  const barRowH = 44;
  for (const dim of result.dimensions) {
    const labels = DIM_SHORT_LABELS[dim.key];
    const leftWin = dim.isHigh;
    const barX = innerX + 140;
    const barW = innerW - 280;
    const barY = y + 6;
    const barH = 14;

    // Left label (High pole)
    ctx.textAlign = 'left';
    ctx.font = `${leftWin ? 800 : 500} 17px ${FONT_STACK}`;
    ctx.fillStyle = leftWin ? '#244b39' : '#7b8a81';
    ctx.fillText(`${labels.high} ${dim.highPct}%`, innerX, y + 19);

    // Track
    drawRoundedRect(ctx, barX, barY, barW, barH, 7);
    ctx.fillStyle = '#e6efe7';
    ctx.fill();

    // Fill from left or right depending on winning pole
    const fillW = Math.max(10, Math.round((barW * (leftWin ? dim.highPct : dim.lowPct)) / 100));
    if (leftWin) {
      drawRoundedRect(ctx, barX, barY, fillW, barH, 7);
      ctx.fillStyle = dim.key === 'N' ? '#c98a2c' : '#2d5a45';
      ctx.fill();
    } else {
      drawRoundedRect(ctx, barX + barW - fillW, barY, fillW, barH, 7);
      ctx.fillStyle = dim.key === 'N' ? '#3b7a68' : '#4a7c64';
      ctx.fill();
    }

    // Center midpoint tick
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(barX + barW / 2 - 1, barY, 2, barH);

    // Right label (Low pole)
    ctx.textAlign = 'right';
    ctx.font = `${!leftWin ? 800 : 500} 17px ${FONT_STACK}`;
    ctx.fillStyle = !leftWin ? '#244b39' : '#7b8a81';
    ctx.fillText(`${dim.lowPct}% ${labels.low}`, innerX + innerW, y + 19);

    y += barRowH;
  }

  y += 14;

  // 6.5. Compact Compatible Partners Strip
  if (species.compatibleTypes && species.compatibleTypes.length > 0) {
    const partnerParts = species.compatibleTypes.map((p) => {
      const target = sheepTypes.find((s) => s.code === p.code);
      const name = target ? target.chineseName : p.code;
      return `${p.relation}：${name} (${p.code})`;
    });
    const partnerH = 62;
    drawRoundedRect(ctx, innerX, y, innerW, partnerH, 16);
    ctx.fillStyle = '#f2f7f2';
    ctx.fill();
    ctx.strokeStyle = '#d6e3d7';
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.textAlign = 'center';
    ctx.fillStyle = '#2d5a45';
    ctx.font = `700 14px ${FONT_STACK}`;
    ctx.fillText('契合拍档 · COMPATIBLE PARTNERS', W / 2, y + 23);

    ctx.fillStyle = '#1a2720';
    ctx.font = `700 17px ${FONT_STACK}`;
    ctx.fillText(partnerParts.join('   |   '), W / 2, y + 48);

    y += partnerH + 18;
  }

  // 7. Wildlife Conservation Callout Banner
  ctx.font = `500 18px ${FONT_STACK}`;
  const calloutLines = wrapText(ctx, species.conservationCallout, innerW - 44);
  const callH = 44 + calloutLines.length * 28 + 18;

  drawRoundedRect(ctx, innerX, y, innerW, callH, 20);
  ctx.fillStyle = '#234736';
  ctx.fill();

  ctx.textAlign = 'left';
  ctx.fillStyle = '#a7d7bd';
  ctx.font = `700 15px ${FONT_STACK}`;
  ctx.fillText('野生动物保护呼吁 · WILDLIFE CONSERVATION', innerX + 22, y + 30);

  ctx.fillStyle = '#f5faf6';
  ctx.font = `500 18px ${FONT_STACK}`;
  let cy = y + 60;
  for (const line of calloutLines) {
    ctx.fillText(line, innerX + 22, cy);
    cy += 28;
  }

  // 8. Bottom footer
  ctx.textAlign = 'center';
  ctx.fillStyle = '#7e8f85';
  ctx.font = `500 15px ${FONT_STACK}`;
  ctx.fillText(BRAND.posterFooter, W / 2, H - 64);

  const dataUrl = canvas.toDataURL('image/png');
  return {
    dataUrl,
    filename: `${BRAND.shortName}-${result.fullCode}-${species.chineseName}.png`,
  };
}

export async function downloadResultPoster(result: QuizResult): Promise<PosterAsset> {
  const asset = await renderResultPoster(result);
  triggerPosterDownload(asset);
  return asset;
}
