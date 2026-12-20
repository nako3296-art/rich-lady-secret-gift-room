export const $ = (s, root = document) => root.querySelector(s);
export function el(tag, text, cls) { const n = document.createElement(tag); if (text != null) n.textContent = text; if (cls) n.className = cls; return n; }
export function toast(text) { const n = $('#toast'); n.textContent = text; n.style.display = 'block'; clearTimeout(toast.timer); toast.timer = setTimeout(() => n.style.display = 'none', 4500); }
export function safeUrl(value) { try { const u = new URL(value); return u.protocol === 'https:' ? u.href : ''; } catch { return ''; } }
export const storage = {
 get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
 set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
 remove(key) { try { localStorage.removeItem(key); return true; } catch { return false; } }
};
export async function copy(text) { try { await navigator.clipboard.writeText(text); toast('コピーしました♡'); } catch { const t = el('textarea'); t.value = text; document.body.append(t); t.select(); const ok = document.execCommand('copy'); t.remove(); if (ok) toast('コピーしました♡'); else window.prompt('こちらをコピーしてください', text); } }
export function bindLink(a, url) { const valid = safeUrl(url); if (valid) { a.href = valid; a.removeAttribute('aria-disabled'); } else { a.removeAttribute('href'); a.setAttribute('aria-disabled', 'true'); a.classList.add('disabled'); a.title = '準備中です'; } }
export function watchKey(c) { return `rl:watch:${c.id}:${c.youtubeId || 'pending'}`; }
export function percent(state) { if (!(state?.duration > 0) || !Array.isArray(state.ranges)) return 0; return Math.min(100, state.ranges.reduce((n, [a,b]) => n + Math.max(0,Math.min(b,state.duration)-Math.max(0,a)), 0) / state.duration * 100); }
export function lineUrl(config, keyword) { return config.line.accountId ? `https://line.me/R/oaMessage/${encodeURIComponent(config.line.accountId)}/?${encodeURIComponent(keyword)}` : safeUrl(config.line.url); }
