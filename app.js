const STORAGE_KEY = "github-pages-robo-vip-v1";

let state = loadState();
let autoTimer = null;
let auto = true;

function loadState(){
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || { seen: [], localSignals: [] }; }
  catch { return { seen: [], localSignals: [] }; }
}
function saveState(){ localStorage.setItem(STORAGE_KEY, JSON.stringify(state)); }

function init(){
  bindNav();
  document.querySelector("#refreshBtn").addEventListener("click", loadSignals);
  document.querySelector("#toggleAutoBtn").addEventListener("click", toggleAuto);
  document.querySelector("#clearSeenBtn").addEventListener("click", () => {
    state.seen = [];
    state.localSignals = [];
    saveState();
    loadSignals();
    toast("Vistos resetados.");
  });
  document.querySelector("#closeOverlayBtn").addEventListener("click", closeOverlay);
  document.querySelector("#installBtn").addEventListener("click", () => goTo("setup"));
  document.querySelector("#generateLocalBtn").addEventListener("click", generateLocalSignal);
  loadSignals();
  startAuto();
}

function bindNav(){
  document.querySelectorAll(".nav-btn").forEach(btn => {
    btn.addEventListener("click", () => goTo(btn.dataset.page));
  });
}
function goTo(page){
  document.querySelectorAll(".page").forEach(p => p.classList.toggle("active", p.id === page));
  document.querySelectorAll(".nav-btn").forEach(b => b.classList.toggle("active", b.dataset.page === page));
  window.scrollTo({ top: 0, behavior: "smooth" });
}

function toggleAuto(){
  auto = !auto;
  document.querySelector("#toggleAutoBtn").textContent = auto ? "Auto: ligado" : "Auto: desligado";
  auto ? startAuto() : stopAuto();
}
function startAuto(){
  stopAuto();
  autoTimer = setInterval(loadSignals, 30000);
}
function stopAuto(){
  if(autoTimer) clearInterval(autoTimer);
  autoTimer = null;
}

async function loadSignals(){
  let remote = [];
  let meta = {};
  try{
    const res = await fetch(`data/signals.json?v=${Date.now()}`, { cache: "no-store" });
    if(res.ok){
      const payload = await res.json();
      remote = Array.isArray(payload.signals) ? payload.signals : [];
      meta = payload.meta || {};
    }
  }catch(e){}

  const allSignals = mergeSignals(state.localSignals || [], remote);
  renderSignals(allSignals, meta);
  detectNew(remote);
}

function detectNew(remote){
  const fresh = remote.filter(s => !state.seen.includes(s.id)).slice(0,1);
  if(fresh.length){
    state.seen.push(fresh[0].id);
    state.seen = state.seen.slice(-300);
    saveState();
    showOverlay(fresh[0]);
    beep();
    if("vibrate" in navigator) navigator.vibrate([160,80,160]);
  }
}

function mergeSignals(local, remote){
  const map = new Map();
  [...local, ...remote].forEach(s => map.set(s.id, s));
  return Array.from(map.values()).sort((a,b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0,80);
}

function renderSignals(signals, meta){
  document.querySelector("#signalsCount").textContent = signals.length;
  document.querySelector("#updatedAt").textContent = meta.updatedAt ? new Date(meta.updatedAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}) : "--:--";
  const list = document.querySelector("#signalsList");
  list.innerHTML = signals.length ? signals.map(signalHTML).join("") : `<div class="empty">Aguardando entradas do robô...</div>`;
}

function signalHTML(s){
  const checks = "✅".repeat(Number(s.checks || 4));
  const created = s.createdAt ? new Date(s.createdAt).toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}) : "--:--";
  const reasons = Array.isArray(s.reasons) ? s.reasons : [];
  return `<article class="signal-card">
    <div class="signal-head">
      <div class="signal-bot">${escapeHTML(s.botName || "[VIP] Robô Easy Futebol Virtual")}</div>
      <div class="signal-time">👁 ${s.views || 7} editada ${escapeHTML(s.editedAt || created)}</div>
    </div>
    <div class="signal-league">${escapeHTML(s.league || "Liga")}</div>
    <div class="signal-minutes">${escapeHTML(s.minutes || "-- -- --")}</div>
    <div class="signal-market">${escapeHTML(s.market || "MERCADO")}</div>
    <div class="checks">${checks}</div>
    <div class="signal-footer">
      <span>Força ${Number(s.strength || 0)}/100</span>
      <span>${created}</span>
    </div>
    <div class="strategy">${escapeHTML(s.strategy || "Entrada pontual. Stake fixa. Sem gale automático.")}</div>
    ${reasons.length ? `<ul class="reasons">${reasons.map(r => `<li>${escapeHTML(r)}</li>`).join("")}</ul>` : ""}
  </article>`;
}

function showOverlay(signal){
  document.querySelector("#overlayContent").innerHTML = signalHTML(signal);
  document.querySelector("#overlay").hidden = false;
}
function closeOverlay(){ document.querySelector("#overlay").hidden = true; }

function generateLocalSignal(){
  const league = document.querySelector("#localLeague").value;
  const marketSelect = document.querySelector("#localMarket");
  const market = marketSelect.options[marketSelect.selectedIndex].text;
  const minutes = nextMinutes(3,3).join(" ");
  const signal = {
    id: `local-${Date.now()}`,
    botName: "[VIP] Robô Easy Futebol Virtual",
    league,
    minutes,
    market,
    checks: 5,
    strength: 78,
    views: 7,
    editedAt: new Date().toLocaleTimeString("pt-BR",{hour:"2-digit",minute:"2-digit"}),
    createdAt: new Date().toISOString(),
    strategy: "Sinal de teste local. Use apenas para validar o layout no site.",
    reasons: ["Gerado no navegador.", "Não veio do GitHub Actions."]
  };
  state.localSignals.unshift(signal);
  saveState();
  loadSignals();
  showOverlay(signal);
}

function nextMinutes(interval,count){
  const d = new Date();
  const rem = d.getMinutes() % interval;
  const add = rem === 0 ? interval : interval - rem;
  const out = [];
  for(let i=0;i<count;i++){
    const n = new Date(d);
    n.setMinutes(d.getMinutes()+add+(i*interval),0,0);
    out.push(String(n.getMinutes()).padStart(2,"0"));
  }
  return out;
}

function beep(){
  try{
    const ctx = new (window.AudioContext || window.webkitAudioContext)();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.frequency.value = 880;
    gain.gain.value = 0.08;
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    setTimeout(() => { osc.stop(); ctx.close(); }, 170);
  }catch{}
}

function toast(msg){
  const t = document.querySelector("#toast");
  t.textContent = msg;
  t.classList.add("show");
  clearTimeout(toast.timer);
  toast.timer = setTimeout(()=>t.classList.remove("show"),2600);
}
function escapeHTML(v){ return String(v ?? "").replaceAll("&","&amp;").replaceAll("<","&lt;").replaceAll(">","&gt;"); }

document.addEventListener("DOMContentLoaded", init);
