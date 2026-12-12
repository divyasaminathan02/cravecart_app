const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function requestJSON(path, options = {}) {
  const resp = await fetch(`${API_BASE}${path}`, {
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  if (!resp.ok) {
    let detail = `HTTP ${resp.status}`;
    try {
      const body = await resp.json();
      if (body?.detail) detail = body.detail;
    } catch {
      // ignore non-JSON error body
    }
    throw new Error(detail);
  }

  return resp.json();
}

export function fetchHealth() {
  return requestJSON('/api/health');
}

export function fetchKnowledgeStatus() {
  return requestJSON('/api/knowledge/status');
}

export function sendChatMessage(message) {
  return requestJSON('/api/chat', {
    method: 'POST',
    body: JSON.stringify({ message }),
  });
}
