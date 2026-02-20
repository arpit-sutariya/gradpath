'use strict';

/* ══ STATE ══ */
let currentExam = 'toefl';
let currentSort = 'score';
let currentTier = 'all';
let allResults = { reach: [], match: [], safe: [] };
let selectedField = 'Any';

/* ══ GRE COMPUTED ══ */
function updateGRE() {
  const v = parseInt(document.getElementById('greVerbal').value) || 0;
  const q = parseInt(document.getElementById('greQuant').value) || 0;
  const el = document.getElementById('greCombined');
  if (v && q) {
    el.textContent = v + q;
  } else {
    el.textContent = '—';
  }
}
document.getElementById('greVerbal').addEventListener('input', updateGRE);
document.getElementById('greQuant').addEventListener('input', updateGRE);

/* ══ EXAM TOGGLE ══ */
document.querySelectorAll('.toggle-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.toggle-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentExam = btn.dataset.exam;
    document.getElementById('toeflBlock').classList.toggle('hidden', currentExam !== 'toefl');
    document.getElementById('ieltsBlock').classList.toggle('hidden', currentExam !== 'ielts');
  });
});

/* ══ SORT TOGGLE ══ */
document.querySelectorAll('.sort-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.sort-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    currentSort = btn.dataset.sort;
  });
});

/* ══ TIER TABS ══ */
document.querySelectorAll('.tier-tab').forEach(tab => {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tier-tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentTier = tab.dataset.tier;
    renderCards();
  });
});

/* ══ FIELD TRACK ══ */
document.getElementById('fieldSelect').addEventListener('change', e => {
  selectedField = e.target.value;
});

/* ══ FORM SUBMIT ══ */
document.getElementById('profileForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const btn = document.querySelector('.submit-btn');
  btn.classList.add('loading');
  btn.querySelector('.btn-icon').textContent = '↻';

  const verbal = parseInt(document.getElementById('greVerbal').value) || null;
  const quant = parseInt(document.getElementById('greQuant').value) || null;
  const gre = (verbal && quant) ? verbal + quant : null;
  const toefl = parseInt(document.getElementById('toeflScore').value) || null;
  const ielts = parseFloat(document.getElementById('ieltsScore').value) || null;
  const field = document.getElementById('fieldSelect').value;
  const state = document.getElementById('stateSelect').value;
  const maxTuition = parseInt(document.getElementById('tuitionInput').value) || 0;

  selectedField = field;

  try {
    const resp = await fetch('/recommend', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        gre, toefl, ielts,
        exam_type: currentExam,
        field, state,
        max_tuition: maxTuition,
        sort_by: currentSort
      })
    });
    const data = await resp.json();
    allResults = data.results;

    // update counts
    document.getElementById('reachCount').textContent = data.results.reach.length;
    document.getElementById('matchCount').textContent = data.results.match.length;
    document.getElementById('safeCount').textContent = data.results.safe.length;

    // summary
    const summary = `Found ${data.total} universities — ${data.results.reach.length} reach, ${data.results.match.length} match, ${data.results.safe.length} safe`;
    document.getElementById('resultsSummary').textContent = summary;

    document.getElementById('resultsSection').classList.remove('hidden');
    document.getElementById('resultsSection').scrollIntoView({ behavior: 'smooth', block: 'start' });

    // reset to 'all' tab
    document.querySelectorAll('.tier-tab').forEach(t => t.classList.remove('active'));
    document.querySelector('[data-tier="all"]').classList.add('active');
    currentTier = 'all';

    renderCards();
  } catch (err) {
    console.error(err);
    alert('Something went wrong. Please try again.');
  } finally {
    btn.classList.remove('loading');
    btn.querySelector('.btn-icon').textContent = '⟶';
  }
});

/* ══ RENDER CARDS ══ */
function renderCards() {
  const grid = document.getElementById('resultsGrid');
  const noResults = document.getElementById('noResults');
  grid.innerHTML = '';

  let list = [];
  if (currentTier === 'all') {
    list = [...allResults.reach, ...allResults.match, ...allResults.safe];
  } else {
    list = allResults[currentTier] || [];
  }

  if (list.length === 0) {
    noResults.classList.remove('hidden');
    return;
  }
  noResults.classList.add('hidden');

  const template = document.getElementById('uniCardTemplate');
  list.forEach((uni, i) => {
    const clone = template.content.cloneNode(true);
    const card = clone.querySelector('.uni-card');
    card.classList.add(`${uni.bucket}-card`);
    card.style.animationDelay = `${i * 0.04}s`;

    // Tier badge
    card.querySelector('.card-tier-badge').textContent = uni.bucket.charAt(0).toUpperCase() + uni.bucket.slice(1);

    // Header
    card.querySelector('.rank-num').textContent = uni.ranking;
    card.querySelector('.card-name').textContent = uni.name;
    card.querySelector('.card-location').textContent = `${uni.city}, ${uni.state}`;
    card.querySelector('.card-type-badge').textContent = uni.type;

    // Fields (show up to 4, highlight matching)
    const fieldsEl = card.querySelector('.card-fields');
    const displayFields = uni.fields.slice(0, 4);
    displayFields.forEach(f => {
      const tag = document.createElement('span');
      tag.className = 'field-tag';
      const isMatch = selectedField !== 'Any' && f.toLowerCase().includes(selectedField.toLowerCase());
      if (isMatch) tag.classList.add('highlight');
      tag.textContent = f;
      fieldsEl.appendChild(tag);
    });
    if (uni.fields.length > 4) {
      const more = document.createElement('span');
      more.className = 'field-tag';
      more.textContent = `+${uni.fields.length - 4} more`;
      fieldsEl.appendChild(more);
    }

    // Stats
    card.querySelector('.gre-val').textContent = `${uni.gre_avg} avg`;
    card.querySelector('.toefl-val').textContent = `${uni.toefl_min}+`;
    card.querySelector('.ielts-val').textContent = `${uni.ielts_min}+`;
    card.querySelector('.accept-val').textContent = `${uni.acceptance_rate}%`;
    card.querySelector('.tuition-val').textContent = `$${uni.tuition_annual.toLocaleString()}`;
    card.querySelector('.deadline-val').textContent = uni.deadline;

    // Footer
    if (uni.scholarship) {
      card.querySelector('.scholarship-tag').classList.remove('hidden');
    }
    const link = card.querySelector('.card-link');
    link.href = uni.website;

    grid.appendChild(clone);
  });
}
