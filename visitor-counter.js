/*
 * Supabase-powered visitor statistics for Tedim Hymn Library.
 * Configure SUPABASE_URL and SUPABASE_ANON_KEY in visitor-config.js.
 * The Supabase service-role key must NEVER be placed in this website.
 */
(() => {
  "use strict";

  const config = window.HYMN_VISITOR_CONFIG || {};
  const totalEl = document.getElementById("visitor-total");
  const uniqueEl = document.getElementById("visitor-unique");
  const onlineEl = document.getElementById("visitor-online");
  if (!totalEl || !uniqueEl || !onlineEl) return;

  const endpoint = config.SUPABASE_URL && config.SUPABASE_URL.trim()
    ? `${config.SUPABASE_URL.replace(/\/$/, "")}/functions/v1/visitor-stats`
    : "";
  const anonKey = config.SUPABASE_ANON_KEY || "";
  const configured = endpoint && anonKey && !config.SUPABASE_URL.includes("YOUR-PROJECT-REF");

  if (!configured) {
    totalEl.textContent = "—";
    uniqueEl.textContent = "—";
    onlineEl.textContent = "—";
    console.info("Visitor counter: add your Supabase URL and publishable/anon key in visitor-config.js.");
    return;
  }

  const numberFormat = new Intl.NumberFormat();
  const headers = { "Content-Type": "application/json", "apikey": anonKey, "Authorization": `Bearer ${anonKey}` };

  function getVisitorId() {
    const key = "tedim_hymn_visitor_id";
    try {
      let id = localStorage.getItem(key);
      if (!id) {
        id = crypto.randomUUID();
        localStorage.setItem(key, id);
      }
      return id;
    } catch (_) {
      // If browser storage is unavailable, use a temporary ID for this page load.
      return crypto.randomUUID();
    }
  }

  const visitorId = getVisitorId();
  const pagePath = `${location.pathname}`.slice(0, 300) || "/";
  const pageViewKey = `tedim_hymn_pageview:${pagePath}`;

  async function callFunction(payload) {
    const response = await fetch(endpoint, {
      method: "POST",
      headers,
      body: JSON.stringify(payload),
      cache: "no-store"
    });
    if (!response.ok) throw new Error(`Visitor service returned ${response.status}`);
    return response.json();
  }

  async function refreshStats() {
    try {
      const stats = await callFunction({ action: "stats" });
      totalEl.textContent = numberFormat.format(stats.totalPageViews ?? 0);
      uniqueEl.textContent = numberFormat.format(stats.uniqueVisitors ?? 0);
      onlineEl.textContent = numberFormat.format(stats.onlineVisitors ?? 0);
    } catch (error) {
      // Keep the hymn library working even if visitor statistics are unavailable.
      console.warn("Visitor statistics could not be loaded:", error.message);
    }
  }

  async function sendHeartbeat(includePageView) {
    try {
      await callFunction({
        action: "track",
        visitorId,
        pagePath,
        pageView: includePageView
      });
    } catch (error) {
      console.warn("Visitor activity could not be recorded:", error.message);
    }
  }

  let shouldCountPageView = true;
  try {
    if (sessionStorage.getItem(pageViewKey)) shouldCountPageView = false;
    else sessionStorage.setItem(pageViewKey, "1");
  } catch (_) {
    // Count this page load if session storage is unavailable.
  }

  sendHeartbeat(shouldCountPageView).then(refreshStats);
  // Refresh the online-presence timestamp while this page remains open.
  window.setInterval(() => sendHeartbeat(false).then(refreshStats), 60_000);
})();
