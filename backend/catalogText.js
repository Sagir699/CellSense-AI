export const normalize = v => String(v ?? '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
