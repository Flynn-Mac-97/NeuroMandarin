// =====================================================================
// Units View — radical unit grid
// =====================================================================

import { UNITS } from '@/data/content';
import { getSRSData, cardKey } from '@/services/srs-service';
import { openUnit } from '@/views/learn';

declare const lucide: { createIcons: () => void };

export function renderUnits(): void {
  const srs = getSRSData();
  const grid = document.getElementById('units-grid');
  if (!grid) return;

  grid.innerHTML = UNITS.map(unit => {
    const learned = unit.cards.filter(c => srs[cardKey(unit.id, c.char)]).length;
    const total = unit.cards.length;
    const pct = total > 0 ? Math.round((learned / total) * 100) : 0;

    return `
    <button onclick="openUnit('${unit.id}')" class="cs bg-white rounded-2xl p-6 shadow-sm border border-slate-200/60 hover:shadow-md hover:border-neuro-300 transition-all text-left group">
      <div class="flex items-center gap-3 mb-3">
        <div class="w-12 h-12 rounded-xl ${unit.iconBg} flex items-center justify-center text-2xl chinese-font font-bold ${unit.iconColor}">${unit.radical}</div>
        <div>
          <h3 class="font-bold text-slate-900">${unit.radicalName} (${unit.radical})</h3>
          <p class="text-xs text-slate-500">${unit.radicalMeaning}</p>
        </div>
      </div>
      <div class="flex items-center gap-3">
        <div class="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
          <div class="h-full bg-neuro-500 rounded-full transition-all" style="width:${pct}%"></div>
        </div>
        <span class="text-xs font-semibold text-slate-500">${learned}/${total}</span>
      </div>
      <div class="flex flex-wrap gap-2 mt-3">
        ${unit.cards.map(c => {
          const inSRS = srs[cardKey(unit.id, c.char)];
          return `<span class="inline-block px-2 py-1 rounded-lg text-sm chinese-font font-semibold ${inSRS ? 'bg-green-100 text-green-700' : 'bg-slate-100 text-slate-600'}">${c.char}</span>`;
        }).join('')}
      </div>
    </button>`;
  }).join('');
}

// Expose for inline handlers
(window as any).openUnit = openUnit;
