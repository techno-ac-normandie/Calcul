import { generateScenario } from './engine/scenario-gen.js';
import { renderTable } from './ui/table-renderer.js';
import { renderMatrix } from './ui/matrix-renderer.js';

const state = {
  mode: 'ALL',
  currentScenario: null,
  answered: false,
  stats: JSON.parse(localStorage.getItem('mtt_live_stats')) || {
    total: 0,
    correct: 0,
    streak: 0
  }
};

const els = {
  streak: document.getElementById('streak-count'),
  accuracy: document.getElementById('accuracy-display'),
  modeSelect: document.getElementById('mode-selector'),
  qNumber: document.getElementById('q-number'),
  spotContext: document.getElementById('spot-context'),
  table: document.getElementById('poker-table'),
  question: document.getElementById('question-text'),
  actions: document.getElementById('actions-container'),
  feedbackPanel: document.getElementById('feedback-panel'),
  feedbackVerdict: document.getElementById('feedback-verdict'),
  feedbackText: document.getElementById('feedback-text'),
  btnToggleMatrix: document.getElementById('btn-toggle-matrix'),
  matrixContainer: document.getElementById('matrix-container'),
  btnNext: document.getElementById('btn-next-hand')
};

function updateStatsUI() {
  els.streak.textContent = state.stats.streak;
  const pct = state.stats.total > 0 ? Math.round((state.stats.correct / state.stats.total) * 100) : 0;
  els.accuracy.textContent = `${pct}%`;
  els.qNumber.textContent = state.stats.total + 1;
  localStorage.setItem('mtt_live_stats', JSON.stringify(state.stats));
}

function loadNextHand() {
  state.answered = false;
  state.currentScenario = generateScenario(state.mode);
  const sc = state.currentScenario;

  els.spotContext.textContent = sc.contextBadge;
  els.question.textContent = sc.question;
  els.feedbackPanel.classList.add('hidden');
  els.matrixContainer.classList.add('hidden');
  els.btnToggleMatrix.textContent = 'Voir Range 13×13';

  renderTable(els.table, sc);

  els.actions.innerHTML = sc.options.map(opt => `
    <button class="action-btn" data-id="${opt.id}">
      <div class="action-main">
        <span class="action-title">${opt.title}</span>
        <span class="action-sub">${opt.sub}</span>
      </div>
    </button>
  `).join('');

  els.actions.querySelectorAll('.action-btn').forEach(btn => {
    btn.addEventListener('click', () => handleAnswer(btn.dataset.id));
  });
}

function handleAnswer(selectedId) {
  if (state.answered) return;
  state.answered = true;

  const sc = state.currentScenario;
  const isCorrect = selectedId === sc.correctId;

  state.stats.total++;
  if (isCorrect) {
    state.stats.correct++;
    state.stats.streak++;
  } else {
    state.stats.streak = 0;
  }
  updateStatsUI();

  // Mise en évidence visuelle des boutons
  els.actions.querySelectorAll('.action-btn').forEach(btn => {
    const id = btn.dataset.id;
    if (id === sc.correctId) {
      btn.classList.add('correct');
      btn.innerHTML += `<span class="badge-ev">OPTIMAL</span>`;
    } else if (id === selectedId && !isCorrect) {
      btn.classList.add('wrong');
    }
  });

  els.feedbackVerdict.textContent = isCorrect ? '✓ DÉCISION OPTIMALE' : '✗ ERREUR STRATÉGIQUE';
  els.feedbackVerdict.className = `feedback-verdict ${isCorrect ? 'ok' : 'ko'}`;
  els.feedbackText.textContent = sc.explanation;
  renderMatrix(els.matrixContainer, sc.matrixSet, sc.heroHandCode);
  els.feedbackPanel.classList.remove('hidden');
}

// Événements
els.modeSelect.addEventListener('change', (e) => {
  state.mode = e.target.value;
  loadNextHand();
});

els.btnToggleMatrix.addEventListener('click', () => {
  const isHidden = els.matrixContainer.classList.toggle('hidden');
  els.btnToggleMatrix.textContent = isHidden ? 'Voir Range 13×13' : 'Masquer Range';
});

els.btnNext.addEventListener('click', loadNextHand);

// Initialisation
updateStatsUI();
loadNextHand();
