// =====================================================================
// Navigation — tab switching logic
// =====================================================================

import type { TabId } from '@/types';
import { refreshDashboard } from '@/views/dashboard';
import { renderUnits } from '@/views/units';
import { refreshReviewSetup } from '@/views/review/review-hub';
import { renderMyWords } from '@/views/my-words';

declare const lucide: { createIcons: () => void };

const TABS: TabId[] = ['dashboard', 'units', 'learn', 'review', 'lookup', 'match', 'words'];

export function switchTab(tab: TabId): void {
  TABS.forEach(t => {
    const view = document.getElementById(`view-${t}`);
    if (view) view.classList.toggle('hidden', t !== tab);

    const btn = document.getElementById(`tab-${t}`);
    if (!btn) return;
    if (t === tab) {
      btn.classList.add('bg-white', 'text-slate-900', 'shadow-sm');
      btn.classList.remove('text-slate-500');
    } else {
      btn.classList.remove('bg-white', 'text-slate-900', 'shadow-sm');
      btn.classList.add('text-slate-500');
    }
  });

  // Re-trigger fade animation
  const view = document.getElementById(`view-${tab}`);
  if (view) {
    view.classList.remove('fade-in');
    void (view as HTMLElement).offsetWidth;
    view.classList.add('fade-in');
  }

  // Tab-specific initialization
  if (tab === 'dashboard') refreshDashboard();
  if (tab === 'units') renderUnits();
  if (tab === 'review') {
    const reviewActive = document.getElementById('review-active');
    const mmActive = document.getElementById('multimodal-active');
    const discActive = document.getElementById('disc-active');
    const isInSession =
      (reviewActive && !reviewActive.classList.contains('hidden')) ||
      (mmActive && !mmActive.classList.contains('hidden')) ||
      (discActive && !discActive.classList.contains('hidden'));
    if (!isInSession) {
      document.getElementById('review-complete')?.classList.add('hidden');
      document.getElementById('review-setup')?.classList.remove('hidden');
    }
    refreshReviewSetup();
  }
  if (tab === 'words') renderMyWords();

  lucide.createIcons();
}

/** Expose to global scope for inline onclick handlers */
(window as any).switchTab = switchTab;
