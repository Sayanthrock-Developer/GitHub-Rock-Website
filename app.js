const APP_REPO = "Sayanthrock-Developer/GitHub-Rock";
const API = `https://api.github.com/repos/${APP_REPO}`;
const $ = (id) => document.getElementById(id);
const fmt = (n) => new Intl.NumberFormat("en", { notation: n >= 10000 ? "compact" : "standard" }).format(n);
const mb = (bytes) => `${(bytes / 1048576).toFixed(1)} MB`;

async function getJson(url) {
  const r = await fetch(url, { cache: "no-store", headers: { Accept: "application/vnd.github+json" } });
  if (!r.ok) throw new Error(`GitHub API ${r.status}`);
  return r.json();
}

let loadingLive = false;
async function loadLive() {
  if (loadingLive) return;
  loadingLive = true;
  try {
    const [repo, release] = await Promise.all([
      getJson(API),
      getJson(`${API}/releases/latest`),
    ]);
    const apk = (release.assets || []).find((a) => a.name.toLowerCase().endsWith(".apk"));
    const checksum = (release.assets || []).find((a) => a.name.toLowerCase().endsWith(".apk.sha256"));
    $("statVersion").textContent = release.tag_name || "—";
    $("statStars").textContent = fmt(repo.stargazers_count || 0);
    $("statForks").textContent = fmt(repo.forks_count || 0);
    $("statDownloads").textContent = apk ? fmt(apk.download_count || 0) : "—";
    $("phoneVersion").textContent = release.tag_name ? `Android app · ${release.tag_name}` : "Android app";
    $("releaseTitle").textContent = release.name || `GitHub Rock ${release.tag_name || ""}`;
    const date = release.published_at ? new Date(release.published_at).toLocaleDateString("en", { day: "numeric", month: "long", year: "numeric" }) : "";
    $("releaseMeta").textContent = [date && `Published ${date}`, apk && `${apk.name} · ${mb(apk.size)}`, apk && `${fmt(apk.download_count || 0)} downloads`].filter(Boolean).join(" · ");
    if (apk) {
      $("downloadBtn").href = apk.browser_download_url;
      $("downloadBtn").textContent = `Download ${release.tag_name} APK`;
      $("releaseDownload").href = apk.browser_download_url;
    }
    if (release.html_url) $("releasePage").href = release.html_url;
    if (checksum) { $("checksumLink").href = checksum.browser_download_url; $("checksumLink").hidden = false; }
    if (release.body) { $("releaseNotes").textContent = release.body; $("releaseNotes").hidden = false; }
    const seen = localStorage.getItem("github-rock-seen-version");
    if (seen && release.tag_name && seen !== release.tag_name) {
      $("newUpdate").textContent = `New update available: ${release.tag_name}. Download it below — no need to edit this website.`;
      $("newUpdate").hidden = false;
      $("bigUpdateText").textContent = `🎉 New GitHub Rock update: ${release.tag_name} is available!`;
      if (apk) $("bigUpdateDownload").href = apk.browser_download_url;
      $("bigUpdateBanner").hidden = false;
    }
    if (release.tag_name) localStorage.setItem("github-rock-seen-version", release.tag_name);
    if (apk) {
      const qr = $("downloadQr");
      qr.src = `https://api.qrserver.com/v1/create-qr-code/?size=220x220&margin=8&data=${encodeURIComponent(apk.browser_download_url)}`;
      qr.hidden = false;
    }
    $("whatsNewTitle").textContent = release.tag_name ? `What's new in ${release.tag_name}` : "What's new";
    $("lastChecked").textContent = `Auto-checked ${new Date().toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}. New releases appear here automatically.`;
    $("liveStatus").textContent = `Live from GitHub: ${release.tag_name} is the latest release.`;
  } catch (e) {
    $("liveStatus").textContent = "Live release details could not load. The download button opens the latest GitHub release.";
    $("releaseMeta").textContent = "Open the release page for the newest version and APK.";
  } finally {
    loadingLive = false;
  }
}
loadLive();
// Automatically show new GitHub-Rock releases without editing the website:
// re-check every 5 minutes, when the tab becomes visible/focused, and when back online.
setInterval(() => { if (!document.hidden) loadLive(); }, 5 * 60 * 1000);
document.addEventListener("visibilitychange", () => { if (!document.hidden) loadLive(); });
addEventListener("focus", loadLive);
addEventListener("online", loadLive);
$("checkUpdateBtn").addEventListener("click", loadLive);

// Smooth original reveal animations (behaviour studied, no code copied).
const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
document.querySelectorAll(".hero > div, .section, .grid article, .stats div").forEach((el, i) => {
  el.classList.add("reveal");
  el.style.transitionDelay = reduced ? "0ms" : `${Math.min(i % 6, 5) * 70}ms`;
});
if (reduced || !("IntersectionObserver" in window)) {
  document.querySelectorAll(".reveal").forEach((el) => el.classList.add("visible"));
} else {
  const io = new IntersectionObserver((entries) => {
    entries.forEach((en) => { if (en.isIntersecting) { en.target.classList.add("visible"); io.unobserve(en.target); } });
  }, { threshold: 0.12, rootMargin: "0px 0px -40px" });
  document.querySelectorAll(".reveal").forEach((el) => io.observe(el));
}

let installPrompt = null;
addEventListener("beforeinstallprompt", (e) => { e.preventDefault(); installPrompt = e; $("installBtn").hidden = false; });
$("installBtn").addEventListener("click", async () => { if (installPrompt) { installPrompt.prompt(); await installPrompt.userChoice; installPrompt = null; $("installBtn").hidden = true; } });
$("shareBtn").addEventListener("click", async () => {
  const data = { title: "GitHub Rock", text: "Free open-source GitHub client for Android", url: location.href };
  try { if (navigator.share) await navigator.share(data); else { await navigator.clipboard.writeText(location.href); $("shareBtn").textContent = "Link copied"; } } catch {}
});
if ("serviceWorker" in navigator) addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));

// Big update banner dismiss (shows again for the next new version).
$("bigUpdateDismiss").addEventListener("click", () => { $("bigUpdateBanner").hidden = true; });


// Screenshot carousel: swipe/slide one by one, auto-slide with bottom progress,
// dots/arrows, pause on touch/hover/focus, lightbox. Original code.
(() => {
  const track = $("carouselTrack"), viewport = $("carouselViewport");
  if (!track || !viewport) return;
  const slides = [...track.children], dotsBox = $("carouselDots"), bar = $("carouselProgress");
  let index = 0, timer = null, paused = false, startX = null, deltaX = 0;
  const dots = slides.map((_, i) => {
    const d = document.createElement("button");
    d.type = "button"; d.setAttribute("aria-label", `Screenshot ${i + 1}`);
    d.addEventListener("click", () => { go(i); restart(); });
    dotsBox.appendChild(d); return d;
  });
  function go(i) {
    index = (i + slides.length) % slides.length;
    track.style.transform = `translateX(-${index * 100}%)`;
    slides.forEach((s, j) => s.classList.toggle("active", j === index));
    dots.forEach((d, j) => { d.classList.toggle("active", j === index); d.setAttribute("aria-current", j === index); });
  }
  function restart() {
    clearTimeout(timer); timer = null;
    if (bar) { bar.classList.remove("run"); void bar.offsetWidth; }
    if (reduced || paused || document.hidden || slides.length < 2) return;
    if (bar) bar.classList.add("run");
    timer = setTimeout(() => { go(index + 1); restart(); }, 4000);
  }
  const pause = (v) => { paused = v; restart(); };
  $("carouselPrev").addEventListener("click", () => { go(index - 1); restart(); });
  $("carouselNext").addEventListener("click", () => { go(index + 1); restart(); });
  viewport.addEventListener("keydown", (e) => {
    if (e.key === "ArrowLeft") { go(index - 1); restart(); }
    if (e.key === "ArrowRight") { go(index + 1); restart(); }
  });
  viewport.addEventListener("pointerdown", (e) => { startX = e.clientX; deltaX = 0; pause(true); });
  viewport.addEventListener("pointermove", (e) => { if (startX !== null) deltaX = e.clientX - startX; });
  const endSwipe = () => {
    if (startX === null) return;
    if (Math.abs(deltaX) > 45) go(index + (deltaX < 0 ? 1 : -1));
    startX = null; deltaX = 0; pause(false);
  };
  viewport.addEventListener("pointerup", endSwipe);
  viewport.addEventListener("pointercancel", endSwipe);
  const box = $("screenshotCarousel");
  box.addEventListener("mouseenter", () => pause(true));
  box.addEventListener("mouseleave", () => pause(false));
  box.addEventListener("focusin", () => pause(true));
  box.addEventListener("focusout", () => pause(false));
  document.addEventListener("visibilitychange", restart);
  // Lightbox (only on a tap, not after a swipe)
  const dlg = $("lightbox"), img = $("lightboxImg");
  document.querySelectorAll(".shot-btn").forEach((b) => b.addEventListener("click", () => {
    if (Math.abs(deltaX) > 10) return;
    img.src = b.dataset.full;
    if (dlg.showModal) dlg.showModal(); else dlg.setAttribute("open", "");
    pause(true);
  }));
  const close = () => { dlg.close ? dlg.close() : dlg.removeAttribute("open"); pause(false); };
  $("lightboxClose").addEventListener("click", close);
  dlg.addEventListener("click", (e) => { if (e.target === dlg) close(); });
  dlg.addEventListener("close", () => pause(false));
  go(0); restart();
})();
