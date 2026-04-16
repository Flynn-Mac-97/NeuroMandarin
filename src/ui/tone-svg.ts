// =====================================================================
// Tone SVG — renders pitch contour visualization
// =====================================================================

import { TONE_PATHS, TONE_COLORS } from '@/services/pinyin-service';

export function drawToneSVG(svgId: string, tone: number): void {
  const svg = document.getElementById(svgId);
  if (!svg) return;

  const path = TONE_PATHS[tone] || TONE_PATHS[5];
  const color = TONE_COLORS[tone] || TONE_COLORS[5];

  // Extract starting point from the path
  const xMatch = path.match(/M\s*([\d.]+)/);
  const yMatch = path.match(/M\s*[\d.]+\s+([\d.]+)/);
  const startX = xMatch ? xMatch[1] : '15';
  const startY = yMatch ? yMatch[1] : '40';

  svg.innerHTML = `
    <rect x="0" y="0" width="120" height="80" rx="8" fill="#f8fafc" stroke="#e2e8f0" stroke-width="1"/>
    <line x1="15" y1="15" x2="15" y2="65" stroke="#e2e8f0" stroke-width="0.5" stroke-dasharray="3,3"/>
    <line x1="105" y1="15" x2="105" y2="65" stroke="#e2e8f0" stroke-width="0.5" stroke-dasharray="3,3"/>
    <text x="8" y="12" font-size="7" fill="#94a3b8">High</text>
    <text x="8" y="72" font-size="7" fill="#94a3b8">Low</text>
    <path d="${path}" fill="none" stroke="${color}" stroke-width="3.5" stroke-linecap="round" class="tone-path"/>
    <circle cx="${startX}" cy="${startY}" r="4" fill="${color}" opacity="0.6"/>
  `;
}
