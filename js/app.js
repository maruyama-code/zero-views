const KEY = "first-viewer-history";
const stage = document.querySelector("#stage");
const mac = document.querySelector("#mac");
const dock = document.querySelector("#dock");
const under = document.querySelector("#under");
const historyView = document.querySelector("#history");
const historyList = document.querySelector("#history-list");
const historyCount = document.querySelector("#history-count");
const titleEl = document.querySelector("#video-title");
const channelEl = document.querySelector("#video-channel");
const paneHome = document.querySelector("#pane-home");
const paneDraw = document.querySelector("#pane-draw");
const panePlay = document.querySelector("#pane-play");
const meter = document.querySelector("#meter");
const leadText = document.querySelector(".lead p");

let videos = [];
let current = null;
let drawing = false;
let timer = 0;

document.querySelector("#to-history").addEventListener("click", () => show("history"));

function loadHistory() {
  try {
    const data = JSON.parse(localStorage.getItem(KEY) || "[]");
    return Array.isArray(data) ? data.filter((item) => item && item.id) : [];
  } catch {
    return [];
  }
}

function saveHistory(list) {
  localStorage.setItem(KEY, JSON.stringify(list.slice(0, 200)));
}

function remember(video) {
  const next = loadHistory().filter((item) => item.id !== video.id);
  next.unshift({
    id: video.id,
    title: video.title,
    channel: video.channel,
    at: Date.now(),
  });
  saveHistory(next);
}

function pick() {
  const seen = new Set(loadHistory().map((item) => item.id));
  const fresh = videos.filter((video) => !seen.has(video.id));
  const pool = fresh.length ? fresh : videos;
  return pool[Math.floor(Math.random() * pool.length)];
}

function button(className, label, onClick) {
  const el = document.createElement("button");
  el.type = "button";
  el.className = className;
  el.textContent = label;
  el.addEventListener("click", onClick);
  return el;
}

function clearPlayer() {
  panePlay.removeAttribute("src");
}

function show(view) {
  if (view !== "draw") {
    clearTimeout(timer);
    drawing = false;
  }
  stage.className = `screen view-${view}`;
  paneHome.hidden = view !== "home";
  paneDraw.hidden = view !== "draw";
  panePlay.hidden = view !== "play";
  under.hidden = view !== "play";
  historyView.hidden = view !== "history";
  mac.classList.toggle("on", view === "draw" || view === "play");
  if (view !== "play") clearPlayer();
  if (view === "draw") {
    meter.style.animation = "none";
    void meter.offsetWidth;
    meter.style.animation = "";
  }
  if (view === "play" && current) {
    titleEl.textContent = current.title || "";
    channelEl.textContent = current.channel || "";
    panePlay.title = current.title || "動画";
    panePlay.src = `https://www.youtube-nocookie.com/embed/${encodeURIComponent(current.id)}?autoplay=1&playsinline=1&rel=0`;
  }
  if (view === "history") renderHistory();
  renderDock(view);
}

function renderDock(view) {
  dock.replaceChildren();
  if (view === "home" || view === "history") {
    const drawButton = button("btn primary", "引く", startDraw);
    drawButton.disabled = !videos.length;
    dock.append(drawButton);
    return;
  }
  if (view === "draw") {
    const waiting = button("btn pressed", "抽選中", () => {});
    waiting.disabled = true;
    dock.append(waiting);
    return;
  }
  const open = document.createElement("a");
  open.className = "btn secondary";
  open.href = `https://www.youtube.com/watch?v=${encodeURIComponent(current.id)}`;
  open.target = "_blank";
  open.rel = "noreferrer";
  open.textContent = "YouTubeで開く";
  dock.append(open, button("btn primary", "次", startDraw));
}

function renderHistory() {
  const items = loadHistory();
  historyCount.textContent = String(items.length);
  historyList.replaceChildren();
  if (!items.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "まだありません";
    historyList.append(empty);
    return;
  }
  for (const item of items) {
    const row = document.createElement("button");
    row.type = "button";
    row.className = "row";
    const img = document.createElement("img");
    img.alt = "";
    img.src = `https://i.ytimg.com/vi/${encodeURIComponent(item.id)}/hqdefault.jpg`;
    const name = document.createElement("span");
    name.textContent = item.title || item.id;
    const chev = document.createElement("i");
    chev.className = "chev";
    chev.setAttribute("aria-hidden", "true");
    row.append(img, name, chev);
    row.addEventListener("click", () => {
      current = item;
      show("play");
    });
    historyList.append(row);
  }
}

function startDraw() {
  if (drawing || !videos.length) return;
  drawing = true;
  show("draw");
  clearTimeout(timer);
  timer = setTimeout(() => {
    current = pick();
    remember(current);
    drawing = false;
    show("play");
  }, 1100);
}

async function boot() {
  try {
    const response = await fetch(new URL("../data/videos.json", import.meta.url));
    if (!response.ok) throw new Error(String(response.status));
    const data = await response.json();
    videos = Array.isArray(data) ? data.filter((video) => video && video.id) : [];
  } catch {
    videos = [];
    leadText.textContent = "動画リストを読み込めませんでした。";
  }
  show("home");
}

boot();
