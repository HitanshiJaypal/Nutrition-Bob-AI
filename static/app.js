/* ════════════════════════════════════════
   Nutrition Bob AI — Frontend JavaScript
   ════════════════════════════════════════ */

const API_BASE = '';  // same origin (Flask serves static files)

/* ──────────────────────────────────────
   Tab Navigation
──────────────────────────────────────── */
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    const tab = btn.dataset.tab;
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    document.querySelectorAll('.tab-panel').forEach(p => p.classList.remove('active'));
    btn.classList.add('active');
    document.getElementById(`tab-${tab}`).classList.add('active');
  });
});

/* ──────────────────────────────────────
   Example Chips — auto-fill inputs
──────────────────────────────────────── */
document.querySelectorAll('.ex-chip').forEach(chip => {
  chip.addEventListener('click', () => {
    const targetId = chip.dataset.target;
    const el = document.getElementById(targetId);
    if (el) {
      el.value = chip.textContent.trim();
      el.focus();
    }
  });
});

/* ──────────────────────────────────────
   Utility: Render Result Box
──────────────────────────────────────── */
function showLoading(boxId) {
  const box = document.getElementById(boxId);
  box.className = 'result-box visible';
  box.innerHTML = `
    <div class="loading-wrap">
      <div class="spinner"></div>
      <p class="loading-text">IBM WatsonX is analysing your request…</p>
    </div>`;
}

function showError(boxId, message) {
  const box = document.getElementById(boxId);
  box.className = 'result-box visible';
  box.innerHTML = `
    <div class="error-wrap">
      <span class="error-icon">⚠️</span>
      <p class="error-msg">${escapeHtml(message)}</p>
    </div>`;
}

function showResult(boxId, tagClass, tagLabel, text) {
  const box = document.getElementById(boxId);
  box.className = 'result-box visible';
  box.innerHTML = `
    <div class="result-header">
      <span class="result-tag ${tagClass}">${tagLabel}</span>
      <button class="result-copy" onclick="copyResult('${boxId}')">📋 Copy</button>
    </div>
    <div class="result-body">${escapeHtml(text)}</div>`;
}

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function copyResult(boxId) {
  const body = document.querySelector(`#${boxId} .result-body`);
  if (body) {
    navigator.clipboard.writeText(body.textContent).then(() => {
      const btn = document.querySelector(`#${boxId} .result-copy`);
      const orig = btn.textContent;
      btn.textContent = '✅ Copied!';
      setTimeout(() => { btn.textContent = orig; }, 2000);
    });
  }
}

function setButtonState(btnId, loading) {
  const btn = document.getElementById(btnId);
  if (!btn) return;
  btn.disabled = loading;
  if (loading) {
    btn.dataset.origText = btn.innerHTML;
    btn.innerHTML = '<span class="btn-icon">⏳</span> Processing…';
  } else {
    btn.innerHTML = btn.dataset.origText || btn.innerHTML;
  }
}

/* ──────────────────────────────────────
   FUNCTION 1 — Nutrition Analyzer
──────────────────────────────────────── */
async function analyzeNutrition() {
  const foodItem = document.getElementById('food-input').value.trim();
  if (!foodItem) {
    alert('Please enter a food item or meal description.');
    document.getElementById('food-input').focus();
    return;
  }

  setButtonState('btn-analyze', true);
  showLoading('result-analyze');

  try {
    const res = await fetch(`${API_BASE}/api/analyze-nutrition`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ food_item: foodItem })
    });
    const data = await res.json();
    if (data.success) {
      showResult('result-analyze', 'tag-analyze', '🔬 Nutrition Analysis', data.result);
    } else {
      showError('result-analyze', data.error || 'An unexpected error occurred.');
    }
  } catch (err) {
    showError('result-analyze', `Network error: ${err.message}`);
  } finally {
    setButtonState('btn-analyze', false);
  }
}

/* ──────────────────────────────────────
   FUNCTION 2 — Meal Plan Generator
──────────────────────────────────────── */
async function generateMealPlan() {
  const goal    = document.getElementById('goal-input').value.trim();
  const diet    = document.getElementById('diet-select').value;
  const cal     = document.getElementById('calories-input').value.trim() || '2000';

  if (!goal) {
    alert('Please enter your health goal.');
    document.getElementById('goal-input').focus();
    return;
  }

  setButtonState('btn-mealplan', true);
  showLoading('result-mealplan');

  try {
    const res = await fetch(`${API_BASE}/api/meal-plan`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ goal, dietary_preference: diet, calories_target: cal })
    });
    const data = await res.json();
    if (data.success) {
      showResult('result-mealplan', 'tag-meal', '📋 Meal Plan', data.result);
    } else {
      showError('result-mealplan', data.error || 'An unexpected error occurred.');
    }
  } catch (err) {
    showError('result-mealplan', `Network error: ${err.message}`);
  } finally {
    setButtonState('btn-mealplan', false);
  }
}

/* ──────────────────────────────────────
   FUNCTION 3 — Wellness Advisor
──────────────────────────────────────── */
async function getWellnessAdvice() {
  const question = document.getElementById('question-input').value.trim();
  const age      = document.getElementById('age-input').value.trim();
  const weight   = document.getElementById('weight-input').value.trim();
  const height   = document.getElementById('height-input').value.trim();

  if (!question) {
    alert('Please enter your nutrition or wellness question.');
    document.getElementById('question-input').focus();
    return;
  }

  setButtonState('btn-wellness', true);
  showLoading('result-wellness');

  try {
    const res = await fetch(`${API_BASE}/api/wellness-advice`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ question, age, weight, height })
    });
    const data = await res.json();
    if (data.success) {
      showResult('result-wellness', 'tag-wellness', '💬 Wellness Advice', data.result);
    } else {
      showError('result-wellness', data.error || 'An unexpected error occurred.');
    }
  } catch (err) {
    showError('result-wellness', `Network error: ${err.message}`);
  } finally {
    setButtonState('btn-wellness', false);
  }
}

/* ──────────────────────────────────────
   Enter key support for single-line inputs
──────────────────────────────────────── */
document.getElementById('food-input')
  .addEventListener('keydown', e => { if (e.key === 'Enter') analyzeNutrition(); });
document.getElementById('goal-input')
  .addEventListener('keydown', e => { if (e.key === 'Enter') generateMealPlan(); });
