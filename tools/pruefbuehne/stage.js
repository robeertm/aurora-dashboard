// Stand-in Home Assistant for the test stage: a state table and a recording callService.
(function () {
  const D = window.__STAGE;
  const states = {};
  D.states.forEach((s) => { states[s.entity_id] = s; });
  const byDomain = {};
  D.states.forEach((s) => { (byDomain[s.entity_id.split(".")[0]] = byDomain[s.entity_id.split(".")[0]] || []).push(s); });
  const calls = [];
  const hass = {
    states, config: { latitude: 0, longitude: 0, unit_system: { temperature: "°C" } },
    language: "en", themes: { theme: "Aurora" },
    // never reaches a device: only counts and remembers
    callService(domain, service, data) {
      calls.push({ domain, service, data });
      document.getElementById("n").textContent = String(calls.length);
      return Promise.resolve();
    },
    formatEntityState: (st) => String(st && st.state),
  };
  window.__calls = calls;
  const root = document.createElement("home-assistant");
  root.hass = hass;
  document.body.appendChild(root);

  // The public dashboard uses placeholder ids: pair each with a snapshot entity of the same domain.
  const pairs = {};
  function pick(id) {
    if (states[id]) return states[id];
    if (pairs[id]) return pairs[id];
    const list = byDomain[String(id).split(".")[0]] || [];
    let h = 0;
    for (const c of id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return (pairs[id] = list.length ? list[h % list.length] : null);
  }
  const el = (tag, cls, txt) => { const e = document.createElement(tag); if (cls) e.className = cls; if (txt != null) e.textContent = txt; return e; };

  function tile(c) {
    const card = el("ha-card");
    const title = c.name || c.title || c.label || (c.template || c.type || "").replace(/^custom:/, "");
    card.appendChild(el("b", "", title));
    const st = c.entity ? pick(c.entity) : null;
    if (st) {
      const u = (st.attributes || {}).unit_of_measurement || "";
      card.appendChild(el("span", "v", st.state + (u ? " " + u : "")));
      card.addEventListener("click", () => hass.callService(st.entity_id.split(".")[0], "toggle", { entity_id: st.entity_id }));
    }
    if (c.label) card.appendChild(el("small", "", c.label));
    (c.entities || []).slice(0, 6).forEach((e) => {
      const s = e && pick(e);
      if (s) card.appendChild(el("small", "", (s.attributes.friendly_name || s.entity_id) + ": " + s.state));
    });
    return card;
  }
  function draw(cards, host) {
    cards.forEach((c) => {
      if (c.cards && c.cards.length) {
        const g = el("div", "grp"); host.appendChild(g); draw(c.cards, g);
      } else host.appendChild(tile(c));
    });
  }
  const nav = document.getElementById("nav"), main = document.getElementById("main");
  function show(i) {
    [...nav.children].forEach((b, j) => b.classList.toggle("on", i === j));
    main.textContent = "";
    D.views[i].sections.forEach((s) => { const sec = el("section", "sec"); main.appendChild(sec); draw(s.cards, sec); });
    location.hash = D.views[i].path;
  }
  D.views.forEach((v, i) => { const b = el("button", "", v.title); b.dataset.view = v.path; b.onclick = () => show(i); nav.appendChild(b); });
  const start = D.views.findIndex((v) => "#" + v.path === location.hash);
  show(start < 0 ? 0 : start);
})();
