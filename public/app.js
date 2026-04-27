const API = '/api/leads';

// ---- Load & render leads ----
async function loadLeads() {
  try {
    const res = await fetch(API);
    const leads = await res.json();
    renderLeads(leads);
  } catch (err) {
    console.error('Failed to load leads:', err);
  }
}

function renderLeads(leads) {
  const tbody = document.getElementById('leadsTableBody');

  if (leads.length === 0) {
    tbody.innerHTML =
      '<tr><td colspan="6" class="text-center text-muted py-4">No leads yet. Add one!</td></tr>';
    return;
  }

  tbody.innerHTML = leads
    .map(
      (lead) => `
    <tr>
      <td class="fw-semibold">${esc(lead.name)}</td>
      <td>${esc(lead.email)}</td>
      <td>${esc(lead.company || '—')}</td>
      <td><span class="badge bg-secondary">${esc(lead.status)}</span></td>
      <td>${scoreBadge(lead.score, lead.scoringStrategy)}</td>
      <td class="text-end">
        <button class="btn btn-sm btn-outline-primary me-1"
                onclick="openScoreModal('${lead.id}')">
          Score
        </button>
        <button class="btn btn-sm btn-outline-danger"
                onclick="deleteLead('${lead.id}')">
          Delete
        </button>
      </td>
    </tr>`
    )
    .join('');
}

function scoreBadge(score, strategy) {
  if (score === null || score === undefined) {
    return '<span class="text-muted">—</span>';
  }
  const color = score >= 70 ? 'success' : score >= 40 ? 'warning' : 'danger';
  const label = strategy ? ` (${esc(strategy)})` : '';
  return `<span class="badge bg-${color} badge-score">${score}${label}</span>`;
}

// ---- Create lead ----
document.getElementById('leadForm').addEventListener('submit', async (e) => {
  e.preventDefault();

  const data = {
    name: document.getElementById('name').value.trim(),
    email: document.getElementById('email').value.trim(),
    company: document.getElementById('company').value.trim(),
    phone: document.getElementById('phone').value.trim(),
  };

  try {
    const res = await fetch(API, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(data),
    });

    if (!res.ok) {
      const err = await res.json();
      showAlert(err.error || 'Failed to create lead.', 'danger');
      return;
    }

    showAlert('Lead created successfully!', 'success');
    document.getElementById('leadForm').reset();
    loadLeads();
  } catch (err) {
    showAlert('Network error.', 'danger');
  }
});

// ---- Delete lead ----
async function deleteLead(id) {
  if (!confirm('Delete this lead?')) return;

  try {
    const res = await fetch(`${API}/${id}`, { method: 'DELETE' });
    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Failed to delete.');
      return;
    }
    loadLeads();
  } catch (err) {
    alert('Network error.');
  }
}

// ---- Score modal ----
let scoreModal;
function openScoreModal(id) {
  document.getElementById('scoreLeadId').value = id;
  if (!scoreModal) {
    scoreModal = new bootstrap.Modal(document.getElementById('scoreModal'));
  }
  scoreModal.show();
}

async function calculateScore(strategyName) {
  const id = document.getElementById('scoreLeadId').value;

  try {
    const res = await fetch(`${API}/${id}/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ strategy: strategyName }),
    });

    if (!res.ok) {
      const err = await res.json();
      alert(err.error || 'Failed to score.');
      return;
    }

    scoreModal.hide();
    loadLeads();
  } catch (err) {
    alert('Network error.');
  }
}

// ---- Helpers ----
function esc(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function showAlert(msg, type) {
  const el = document.getElementById('formAlert');
  el.className = `alert alert-${type} mt-3`;
  el.textContent = msg;
  el.style.display = 'block';
  setTimeout(() => (el.style.display = 'none'), 3000);
}

// ---- Init ----
loadLeads();
