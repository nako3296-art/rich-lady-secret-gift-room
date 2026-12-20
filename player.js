import { $, storage, watchKey, percent, el } from './core.js';
export function mergeRanges(ranges) {
 const sorted = (Array.isArray(ranges) ? ranges : []).filter(r => Array.isArray(r) && r.length === 2 && r.every(Number.isFinite) && r[0] >= 0 && r[1] > r[0]).sort((a,b) => a[0]-b[0]);
 const out = []; for (const r of sorted) { const last = out.at(-1); if (last && r[0] <= last[1] + .05) last[1] = Math.max(last[1], r[1]); else out.push([...r]); } return out;
}
// A discontinuity, background gap, or implausible jump is discarded rather than counted.
export function playedInterval(previous, current, elapsed, rate) { const delta = current - previous; return elapsed > 0 && elapsed <= 2.5 && delta > 0 && delta <= elapsed * rate + .35 ? [previous, current] : null; }
export function initPlayer(content, onProgress) {
 const key = watchKey(content), saved = storage.get(key, {});
 const state = { duration: Number(saved.duration) || 0, ranges: mergeRanges(saved.ranges || []), position: Number(saved.position) || 0 };
 let player, last = null, tick = 0, started = false;
 const update = () => { const p = percent(state); $('#watch-progress').value = p; $('#progress-label').textContent = `${Math.floor(p)}%`; onProgress(p); };
 const save = () => { if (!storage.set(key,state)) $('#player-status').textContent = 'このブラウザでは視聴進捗を保存できません。'; };
 function sample() {
  if (!player?.getCurrentTime) return;
  const now = performance.now()/1000, position = player.getCurrentTime(), duration = player.getDuration();
  if (duration > 0) state.duration = duration;
  if (player.getPlayerState() === 1 && document.visibilityState === 'visible') {
   if (last) { const r = playedInterval(last.position,position,now-last.now,last.rate); if (r) state.ranges = mergeRanges([...state.ranges,r]); }
   last = { position, now, rate: player.getPlaybackRate() || 1 };
  } else last = null;
  state.position = position; update(); save();
 }
 update();
 if (!/^[\w-]{11}$/.test(content.youtubeId)) return;
 $('#player-placeholder p').textContent = '自分のための時間を、はじめましょう。';
 $('#player-placeholder small').textContent = '再生するとYouTubeに接続します。';
 const button = el('button','ワーク会を再生する ▷','button'); $('#player-placeholder').append(button);
 button.addEventListener('click',() => {
  if (started) return; started = true; button.disabled = true; button.textContent = '動画を読み込み中…';
  const init = () => { $('#player-placeholder').hidden = true; $('#player-placeholder').style.display='none'; player = new YT.Player('player', { videoId:content.youtubeId, playerVars:{playsinline:1,rel:0,origin:location.origin}, events:{onReady:() => { if(state.position>0) player.seekTo(state.position,true); player.playVideo(); tick=setInterval(sample,500); },onStateChange:e => { if(e.data===1) last=null; else { sample(); last=null; } },onPlaybackRateChange:() => { last=null; },onError:() => { $('#player-status').textContent='動画を再生できません。YouTubeの埋め込み許可や通信状態をご確認ください。'; }} }); };
  if (window.YT?.Player) init(); else { window.onYouTubeIframeAPIReady=init; const s=el('script'); s.src='https://www.youtube.com/iframe_api'; s.onerror=()=>{button.disabled=false;started=false;button.textContent='もう一度読み込む';}; document.head.append(s); }
 });
 document.addEventListener('visibilitychange',() => { last=null; save(); });
 window.addEventListener('pagehide',() => { save(); clearInterval(tick); });
}
