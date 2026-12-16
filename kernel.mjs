// kernel.mjs
// Pure utility functions for a minimal “health‑monitor” block.
// All functions return a plain object {ok:boolean, …} – never throw.

export const makeHealthUrl = (base) => {
  if (typeof base !== 'string' || base.trim() === '') {
    return { ok: false, why: 'base must be a non‑empty string' };
  }
  // Ensure there is exactly one trailing slash before “health”
  const trimmed = base.replace(/\/+$/, '');
  return { ok: true, url: `${trimmed}/health` };
};

export const parseHealthResponse = (text) => {
  if (typeof text !== 'string') {
    return { ok: false, why: 'response must be a string' };
  }
  try {
    const data = JSON.parse(text);
    return { ok: true, data };
  } catch (e) {
    return { ok: false, why: 'invalid JSON' };
  }
};

export const getStatus = (obj) => {
  if (!obj || typeof obj !== 'object') {
    return { ok: false, why: 'payload must be an object' };
  }
  if (typeof obj.status !== 'string') {
    return { ok: false, why: 'missing or non‑string status field' };
  }
  return { ok: true, status: obj.status };
};

export const combine = (base, responseText) => {
  // Step 1 – build URL
  const urlRes = makeHealthUrl(base);
  if (!urlRes.ok) return { ok: false, why: urlRes.why };

  // Step 2 – parse JSON
  const parseRes = parseHealthResponse(responseText);
  if (!parseRes.ok) return { ok: false, why: parseRes.why };

  // Step 3 – extract status
  const statusRes = getStatus(parseRes.data);
  if (!statusRes.ok) return { ok: false, why: statusRes.why };

  // All good – return a compact result
  return {
    ok: true,
    url: urlRes.url,
    status: statusRes.status,
  };
};
