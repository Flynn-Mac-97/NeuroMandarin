// =====================================================================
// Main Entry Point — NeuroMandarin v2.0
// =====================================================================

// Import styles
import './styles.css';

// Core modules (imported for side-effects / window exposure)
import { ensureFSRSMigration } from '@/services/srs-service';
import { initVoices } from '@/services/audio-service';
import { initHSKData } from '@/data/hsk-loader';

// UI modules
import '@/ui/navigation';    // exposes switchTab
import '@/ui/toast';          // exposes showToast

// Views (each registers its own window handlers)
import { refreshDashboard, applySleepMode } from '@/views/dashboard';
import '@/views/units';
import '@/views/learn';
import '@/views/review/review-hub';
import '@/views/review/production';
import '@/views/review/multimodal';
import '@/views/review/discriminative';
import '@/views/review/similarity-drill';
import '@/views/lookup';
import '@/views/match';
import '@/views/my-words';
import '@/services/image-service'; // registers window handlers for image search modal

declare const lucide: { createIcons: () => void };

function init(): void {
  initHSKData();
  ensureFSRSMigration();
  applySleepMode();
  initVoices();
  refreshDashboard();
  lucide.createIcons();
}

// Run on DOM ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
