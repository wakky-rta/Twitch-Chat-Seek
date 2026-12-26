// ==UserScript==
// @name         Twitch 配信者VOD チャットシーク
// @version      1.0.0
// @match        https://www.twitch.tv/*
// @match        https://twitch.tv/*
// @run-at       document-end
// @grant        none
// @noframes
// ==/UserScript==
(() => {
'use strict';
const rowSel='ol > li[class*="message--"]';
const timeSel=':scope > span[class*="time--"]';
const isVod=()=>/^\/(?:[^/]+\/)?videos\/\d+\/?$/.test(location.pathname);

const style = document.createElement('style');
style.textContent = `
  ol > li[class*="message--"]:has(> span[class*="time--"]) {
    cursor: pointer;
  }
  ol > li[class*="message--"] > span[class*="time--"] {
    cursor: pointer;
  }
  ol > li[class*="message--"] > span[class*="name--"] {
    cursor: auto;
  }
`;
document.head.append(style);

function videos(){
 const area=v=>v.clientWidth*v.clientHeight;
 return [...document.querySelectorAll('video')].filter(v=>area(v)>0).sort((a,b)=>area(b)-area(a));
}
function parse(s){
 if(!/^(?:\d+:)?[0-5]?\d:[0-5]\d$/.test(s))return null;
 return s.split(':').reduce((n,x)=>60*n+Number(x),0);
}
// Check only the active video's parent components for a player controller.
function controller(v){
 for(let el=v;el&&el!==document.body;el=el.parentElement){
  const key=Object.keys(el).find(k=>k.startsWith('__reactFiber$'));
  let f=key&&el[key];
  for(let i=0;f&&i<40;i++,f=f.return){
   const p=f.memoizedProps, n=f.stateNode;
   for(const a of [p?.mediaPlayerInstance,n?.mediaPlayerInstance,p?.player,n?.player]){
    if(typeof a?.seekTo==='function'&&typeof a.getPosition==='function')return a;
   }
  }
 }
}

let pending;
window.addEventListener('click', e => {
  if (e.button || e.ctrlKey || e.altKey || e.shiftKey || e.metaKey) return;
  const el = e.target;
  if (!el?.closest || el.closest('a,button,[class*="name--"]')) return;
  const row = el.closest(rowSel);
  if (!row || (!isVod() && !row.closest('[class*="chatColumn--"]'))) return;
  if (window.getSelection()?.type === 'Range') return;

  const t = parse(row.querySelector(timeSel)?.textContent.trim() || '');
  if (t === null) return;
  const v = videos()[0];
  if (!v) return;

  clearTimeout(pending);
  const path = location.pathname;
  const before = v.currentTime;
  function direct() {
    try { v.currentTime = t; } catch {}
  }
  try {
    const player = controller(v);
    if (!player) return direct();
    player.seekTo(t);
  } catch {
    return direct();
  }

  // Retry once only if the player ignored the request and has barely moved.
  pending = setTimeout(() => {
    if (location.pathname !== path || !v.isConnected || v.seeking) return;
    if (Math.abs(v.currentTime - t) > 6 && Math.abs(v.currentTime - before) < 6) {
      direct();
    }
  }, 1500);
}, true);
})();
