/*
 * Aurora Effects — tiny, dependency-free style helper for the Aurora dashboard.
 * v2.47.2 — Full width on large screens
 * v2.47.1 — Calm first visit
 * v2.47.0 — Test stage (tools/pruefbuehne/)
 * v2.46.0 — No more jumping while a view builds
 * v2.45.3 — The generated car view follows the interface language's number format like every other car…
 * v2.45.2 — Phones and tablets
 * v2.45.1 — A mini-graph-card whose history request never gets an answer (a request lost while the con…
 * v2.45.0 — Overview
 * v2.44.0 — Sky scene
 * v2.43.0 — Car view (car)
 * v2.42.3 — aurorametric formats numbers in the number format of the interface language (German 19,1 °…
 * v2.42.2 — the update hint's link and close button reach 44 px on touch screens.
 * v2.42.1 — documentation and example only; the helper logic is unchanged.
 * v2.42.0 — a quiet "new version" hint. The helper compares its own version with the
 *            latest GitHub release (at most once every 12 h, conditional request with
 *            the ETag, so an unchanged answer costs no rate limit) and, only when a
 *            newer one exists, shows one small pill in the corner: tap = release
 *            notes, x = hide this version. Never a popup, never blocks. Off switch:
 *            `input_boolean.aurora_update_check` set to off, or the theme variable
 *            `aurora-update-check: 0`. Nothing is installed or changed by it.
 * v2.41.0 — the page builds faster: a sweep reads before it writes, the axis width
 *           comes from a ResizeObserver, switched-off idle icons keep no layer.
 * v2.40.2 — a card with `tap_action: none` that carries its own controls (an
 *            embedded page in an iframe, a link, a button, a field, a chip with
 *            `onclick`) is clickable again. button-card puts `disabled` on such a
 *            card and its stylesheet gives that `pointer-events: none`, which every
 *            child inherits: the page inside the frame showed all its buttons and
 *            none of them reacted. The helper hands pointer events back to exactly
 *            these cards; the card itself stays silent (its action handler is off).
 * v2.40.1 — no helper change: the repo now ships a test suite for the checkers.
 * v2.39.0 — the "Switches on" tile has a `switch_ignore` list (no helper change).
 * v2.38.0 — every tile of the overview opens something, and the same way: a tap, Tab
 *            + Enter or Space, the same focus ring. "At home" and "Media playing" have
 *            no view of their own, so they open the detail sheet (who is home, what is
 *            playing) built from the live states at the moment of the tap. A tappable
 *            card now takes focus (button-card 7 gave it neither tabindex nor role).
 * v2.37.1 — documentation only: README and installer now say that your own dashboard
 *            YAML needs the two template changes of 2.37.0 as well. The helper is
 *            unchanged apart from the version.
 * v2.37.0 — the pulse of the person cards is a setting (`input_select.person_pulse`:
 *            Always / On change / Off). The helper itself is unchanged apart from
 *            the version; the setting lives in the dashboard template.
 * v2.36.0 — Firefox no longer pays for a backdrop blur per card. Measured by
 *            a user on a 2560 px / 166 Hz display: the per-card blur over the
 *            animated sky was ~70 % of the GPU load in Firefox. Firefox now
 *            gets the glass without the blur and a more opaque card colour
 *            (the sheen and the rest of the glass stay); Blink and WebKit are
 *            unchanged. Theme variables `aurora-glass-blur` / `aurora-glass-solid`
 *            switch the blur off (or back on) in any browser.
 * v2.35.2 — wide grids that a filter fills (BLE signal tiles) no longer
 *            leave one card alone in a second row: the cards spread evenly over the rows the grid needs (6 -> 3+3, 8 -> 4+4). A
 *            single leftover card still spans the full width, as before.
 * v2.35.0 — the "now" tick on the history-graph axis comes from the same
 *            two-language word table as every other label of the helper (it was
 *            the one German word left hard-coded, so an English dashboard
 *            showed "jetzt").
 * v2.34.0 — the readout under the pointer says what the lamp was DOING, not
 *            only when: brightness in per cent, the colour temperature or
 *            hue/saturation, and a swatch of the actual light colour. None of
 *            that can be read back out of the strip — it draws the colour
 *            already dimmed by brightness and rounded to steps of three, then
 *            merges equal neighbours, and inside an <img> nothing can read a
 *            pixel anyway. The generator therefore writes the values beside
 *            the strips (`werte.json`, keyed by file name), and the helper
 *            looks up the support point in effect at that moment. The reading
 *            follows the card's own label exactly — per cent, then kelvin,
 *            else hue/saturation — so two views of one lamp cannot disagree.
 *            Before the first recorded point it says so instead of inventing
 *            a value, and where the file is missing the time still works.
 * v2.33.0 — a 24-hour colour strip can be read and opened. A strip is a plain
 *            image: inside an <img> nothing runs, so neither a hover readout
 *            nor a zoom can live in the file. Both now come from here, hung on
 *            one marker (`data-aurora-spur`): moving the pointer across a strip
 *            shows a crosshair with the clock time under it, and a tap opens
 *            the strip large, with a real hour axis and a per-lamp legend.
 *            The time is never guessed from `Date.now()`: a strip covers
 *            [drawn − 24 h, drawn], and where the files are shipped to another
 *            house that is minutes in the past. The right edge is read from the
 *            file itself (`data-jetzt`) or from `lichtspur.json`; with neither,
 *            no time is shown at all. The large view reuses the detail sheet's
 *            id, so escape, the ghost-click shield and the frozen-overlay
 *            sweeper apply to it without a line of their own.
 * v2.32.0 — the trend lines are drawn thinner. The stroke width lives
 *            here, not on the card: this sheet sets `path.line`, and CSS beats
 *            the `line_width` a mini-graph-card asks for, so a card wanting a
 *            thinner line never got one. 1.4 -> 1, the halo around the curve
 *            turned down with it (2.5 px at .45 -> 1.4 px at .26) and the
 *            background grid from .11 to .07, so a one-pixel line is not read
 *            against a cage.
 *
 * v2.31.0 — the sparkline shows a SHAPE again: its y-scale follows the data
 *            range with a little headroom instead of being anchored at zero.
 *            Anchored at zero, a series idling between 2.3 and 2.4 % filled the
 *            whole box and read as a solid block. A flat series now draws as a
 *            centred horizontal line, which says exactly what it should.
 * v2.30.0 — plots. `window.auroraSpark(values, colour)` draws one sparkline
 *            and is used by BOTH the tiles in the dashboard and the sheet, so
 *            the same series cannot be drawn two different ways. The sheet
 *            takes a `plots` list of {n,u,c,d} and shows each with its current
 *            value and its min/max. The y-scale has a floor: without it a
 *            series idling between 0.00 and 0.02 % fills the whole tile.
 * v2.29.0 — the sheet fits the phone: iOS counts its dynamic toolbar out of
 *            `vh`, so a 78vh sheet reached past the bottom of the screen and
 *            the last row sat under the edge. Now `dvh` (with vh as the older
 *            fallback), more room under the safe area, and a button row that
 *            sticks to the bottom so "close" is never scrolled away.
 * v2.28.0 — the sheet can show plain FACTS, not only advice: `kv` is a list
 *            of [label, value] pairs rendered as a two-column table under its
 *            own heading. `f` stays what it was — a list of ACTIONS under
 *            "what you can do" — so container CPU/RAM/net no longer has to
 *            masquerade as a to-do list.
 * v2.27.1 — no change to the helper itself; the version follows the dashboard,
 *            which lost two leftovers from the author's own house.
 * v2.27.0 — the sheet speaks the language of the interface: its own labels
 *            (close, open device, what you can do) follow <html lang>, German
 *            for a German Home Assistant and English otherwise. The card only
 *            ever supplies its own texts.
 * v2.26.0 — closing the sheet no longer sets off whatever is underneath it.
 *            A tap produces its mouse events LATER than the pointer ones, so
 *            removing the sheet during pointerup handed that trailing click to
 *            the card below - which then toggled. The sheet now stays on as an
 *            invisible shield while it fades out, catches those events itself,
 *            and only then leaves. Measured before and after: mousedown,
 *            mouseup and click each arrived once below, now none do.
 * v2.25.0 — the same tap layer also carries navigation: an element marked
 *            `data-aurora-nav="/path"` jumps there. The view titles use it
 *            for a "back to the overview" chip, so every tab has a way home
 *            that does not depend on the tab bar being reachable.
 * v2.24.0 — the sheet opens every time, not just once per app start: the
 *            row is no longer opened by the synthesised `click` but by the
 *            pointer sequence itself (pointerdown + pointerup, with a
 *            tap-versus-swipe test), so WebKit's click synthesis is out of
 *            the path. Closing no longer rips a FOCUSED element out of the
 *            document - the documented way to leave iOS without a focused
 *            document, after which taps stop arriving. The sheet also has
 *            an ✕ that is always in reach, and a bad payload now warns in
 *            the console instead of failing silently.
 * v2.23.0 — the detail sheet reaches the phone: iOS only synthesises a click
 *            for elements it considers clickable, and a listener on `document`
 *            does not make one. The rows now carry an `onclick` that calls
 *            `window.auroraDetail(this)`. The sheet is also a size smaller on
 *            a phone, and box-sizing keeps it inside the screen - measured at
 *            422 px wide on a 390 px screen before.
 * v2.22.0 — the "x things need you" rows can be opened: any card may mark
 *            an element with data-aurora-detail and one delegated listener
 *            opens a sheet explaining the finding and what to do about it.
 *            The sheet lives in <body>, not in the card - a button-card
 *            re-renders on every trigger entity, which would tear an in-card
 *            panel down while it is being read. Enter and Space work too,
 *            because the rows carry role="button".
 * v2.21.0 — rain and snow keep moving on a phone. Freezing them read as a
 *            fault (motion for a moment, then still); the scene now halves
 *            the number of drops on a small screen instead.
 * v2.20.0 — snow gets the same treatment as rain: single flakes that
 *            tumble down and settle, so .snowlane's pseudo elements join
 *            the phone switch-off.
 * v2.19.0 — real rain: the drop layer is no longer one gradient of slanted
 *            lines but single drops on their own tracks, so the phone switch
 *            has to name .rainlane's ::before and ::after — turning the
 *            element off leaves pseudo-element animations running.
 * v2.18.0 — daily-bar values step aside on a phone: the labels over the bars
 *            are hidden below 700 px, where 14 to 30 of them would overlap.
 * v2.17.0 — the grid is right in the FIRST paint: the card's own column rule
 *            gets a phone fallback, so no observer has to find it first.
 * v2.16.0 — build-up is picked up at once, and a minimum width
 *            catches up when a wide card loads late: during build-up new
 *            cards are picked up at once instead of at the next 4 s pass.
 * v2.15.0 — a grid ignores cards it does not size: a hidden conditional card
 *            no longer costs the row an empty column.
 * v2.14.0 — small screens: a tile keeps a readable width, and a tile whose
 *            text needs more room grows instead of clipping it.
 * v2.13.0 — a part-filled last row is stretched to fill, but only where every
 *            card in it keeps the same width.
 * v2.12.0 — a grid never uses more columns than it has cards, so a row is
 *            never left part empty.
 * v2.11.0 — cards in a grid fill their cell, so neighbours share one frame height.
 * v2.10.0 — the halo fades in instead of popping; scan spot on the curve.
 * v2.9.2 — the scan spot is back: a soft bright dot travels left to right
 *          across every trend, and the time axis picks its tick count from
 *          the card width so narrow tiles stay readable.
 *
 * Injects two things into shadow DOM (which plain themes cannot reach):
 *  1. Glass blur on every ha-card — only while the Aurora theme is active
 *     (gated by the theme variable `aurora-fx`).
 *  2. The scan-pulse animation on every apexcharts-card series named "scan"
 *     (a short bright dash travelling along the curve, mission-control style).
 *
 * Every rule below lives in ONE shared constructable stylesheet that is adopted
 * by each shadow root — never copied into it. A room view holds ~100 cards; a
 * per-root <style> copy meant ~400 kB of duplicated CSS the browser had to parse
 * and re-match on every style recalculation, which is what made views slow to
 * open on a phone. See "Performance notes" in the README.
 *
 * No card-mod required. © 2026 Robert Manuwald — use only, see LICENSE.
 */
(() => {
  // Eine Stelle fuer die Versionsnummer. Vorher stand sie im Kopf UND in der
  // Konsolenzeile, und die beiden waren um fuenf Fassungen auseinander.
  const AE_VERSION = "2.47.2";

  // Phones get the same look minus the two things a mobile GPU cannot afford:
  // a backdrop blur per card (each one is its own compositing layer plus a
  // snapshot of everything behind it, at 3x device pixels) and a full-screen
  // animated sky underneath all of them, which forces every one of those
  // blurred layers to be recomputed on every frame.
  const MOBILE = "(max-width: 700px)";

  // Auf dem Handy braucht eine Kachel mehr Breite als auf dem Schreibtisch.
  // Gemessen auf einem 430-px-Bildschirm: mit der Schreibtisch-Mindestbreite
  // passen drei Kacheln nebeneinander (133 px) — dort bleibt vom Namen
  // "Heizungsthermostat Arbeitszimmer Batterie" nur "Heizungsth…", und der
  // Wert darueber wird oben abgeschnitten. Mit 176 px werden es zwei Kacheln,
  // und der Name steht vollstaendig da. Der Bildschirm scrollt ohnehin.
  const KACHEL_MIN_HANDY = 176;
  const BREIT_AB = 1700;

  // Home Assistant begrenzt die Ansicht (Abschnitte) auf Spaltenzahl x 500 px
  // und zentriert sie: bei 2000/2560 px blieben links und rechts leere Raender.
  // Die Obergrenze je Spalte ist eine oeffentliche Variable der Ansicht; hoch
  // gesetzt fuellen die Abschnitte (alle ueber die volle Spaltenzahl) die ganze
  // Fensterbreite. Auf dem Handy aendert sich nichts (eine Spalte, Fensterbreite).
  try {
    const st = document.createElement("style");
    st.id = "aurora-volle-breite";
    st.textContent = ":root { --ha-view-sections-column-max-width: 1400px; }";
    (document.head || document.documentElement).appendChild(st);
  } catch (e) {
    /* never break the frontend over eye candy */
  }
  const istHandy = () => {
    try {
      return window.matchMedia(MOBILE).matches;
    } catch (e) {
      return false;
    }
  };

  // Shared keyframe library. Adopted by every card shadow root so any
  // button-card template can reference these by name — a child template's
  // own `extra_styles` REPLACES its parent's, so keyframes defined in a
  // parent template would otherwise be lost.
  const KEYFRAMES = `
    /* The glow itself is STATIC and only its opacity breathes. Animating
       drop-shadow() (a paint property) re-rasterises the icon on every frame
       and, inside a card with backdrop-filter, the blur behind it too —
       measured at ~120 style recalculations per second in a room with several
       lights on. Opacity stays on the compositor and looks the same. */
    [style*="aurora-breathe"] {
      filter: drop-shadow(0 0 9px var(--aurora-glow,#89b4fa));
      will-change: opacity;
    }
    @keyframes aurora-breathe {
      0%,100% { opacity: .62; }
      50%     { opacity: 1; }
    }
    @keyframes aurora-pulse {
      0%,100% { transform: scale(1); opacity: 1; }
      50%     { transform: scale(1.22); opacity: .6; }
    }
    @keyframes aurora-spin { to { transform: rotate(360deg); } }
    /* The halo ring used to animate box-shadow. Painting a shadow inside a card
       that also has backdrop-filter forces the blur behind it to be recomputed
       on EVERY frame — measured at ~28% CPU for a single room. Now it is a
       static ring on a pseudo element, scaled and faded on the compositor. */
    @keyframes aurora-halo {
      0%       { transform: scale(.88); opacity: .55; }
      70%,100% { transform: scale(1.75); opacity: 0; }
    }
    /* Same idea, turned up: the ring on a lamp or socket tile sits on a busy
       tile next to a lit border and a glow, and at .55 peak on 2 px it simply
       did not read -- measured, it was there and animating correctly, it was
       just too faint to notice. Only opacity and reach change; the colour
       still comes from --aurora-glow, i.e. from the card. */
    @keyframes aurora-halo-strong {
      /* It has to FADE IN. Starting at .85 meant the ring appeared fully formed
         from one frame to the next — measured in a phone screen recording, the
         icon's brightness jumped by 11 of 255 in a single frame, three times in
         5.6 s, exactly 2.4 s apart. Everything else about the animation moved by
         less than 1.5 per frame. That one pop was the whole "jerky" impression.
         The pause at the end gives the pulse a breath between beats. */
      /* The card asks for ease-out, which is fastest at the START — exactly
         where the ring must be gentlest. Per-keyframe timing fixes that without
         touching the card: ease-in while it appears, ease-out as it travels. */
      0%       { transform: scale(.78);  opacity: 0;  animation-timing-function: ease-in-out; }
      22%      { transform: scale(.96);  opacity: .8; animation-timing-function: ease-out; }
      55%      { transform: scale(1.45); opacity: .3; }
      82%,100% { transform: scale(1.9);  opacity: 0; }
    }
    /* A compositor layer for the icons that ACTUALLY animate — never for all of
       them. will-change on every icon promoted 76 elements in a single room
       view to their own GPU layer; measured, that was the only source of
       dropped frames while scrolling (a 200 ms hitch, gone without it). */
    @media not all and ${MOBILE} {
      [style*="aurora-"], #img-cell::after { will-change: transform, opacity; }
    }
    /* Ring element; templates switch it on via --aurora-halo-anim. */
    #img-cell { position: relative; }
    #img-cell::after {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      box-shadow: 0 0 0 var(--aurora-halo-width, 2px) var(--aurora-glow, #f9e2af);
      opacity: 0;
      animation: var(--aurora-halo-anim, none);
    }
    /* gentle idle motion for small icons */
    @keyframes aurora-float {
      0%,100% { transform: translateY(0); }
      50%     { transform: translateY(-2.5px); }
    }
    @keyframes aurora-swing {
      0%,100% { transform: rotate(-7deg); }
      50%     { transform: rotate(7deg); }
    }
    @keyframes aurora-wobble {
      0%,100% { transform: rotate(0deg) scale(1); }
      25%     { transform: rotate(4deg) scale(1.05); }
      75%     { transform: rotate(-4deg) scale(1.05); }
    }
    /* opacity/transform only — animating filter() forces a style recalc and a
       repaint on every frame, and scene grids can hold dozens of these. */
    @keyframes aurora-shimmer {
      0%,100% { opacity: .6; transform: scale(1); }
      50%     { opacity: 1; transform: scale(1.06); }
    }
    @keyframes aurora-blink {
      0%,45%,100% { opacity: 1; }
      50%,55%     { opacity: .25; }
    }
    @keyframes aurora-bob {
      0%,100% { transform: translateY(0) rotate(0deg); }
      30%     { transform: translateY(-2px) rotate(-5deg); }
      70%     { transform: translateY(1px) rotate(5deg); }
    }
    /* This used to be a candle flicker on OPACITY: flat at 1, then a step down
       at 41->42% and again at 92%, driven with linear timing. Two problems.
       The steps read as a jump rather than a flicker, and -- because a lit
       light runs "aurora-breathe, aurora-flicker" and BOTH animated opacity --
       the later one in the list won the property outright. Measured on a lit
       icon: opacity sat at 1.00 for 2.6 s, then jumped 1.00 -> 0.66 in a
       single frame. That is what read as stuttering.
       It now moves SCALE instead. Breathe keeps opacity, flicker takes
       transform, so the two compose instead of fighting, both stay on the
       compositor (no repaint), and the motion is continuous rather than
       stepped. Amplitude is deliberately tiny (~1 px on a 28 px icon). */
    @keyframes aurora-flicker {
      0%   { transform: scale(1); }
      17%  { transform: scale(1.035); }
      33%  { transform: scale(.985); }
      52%  { transform: scale(1.045); }
      68%  { transform: scale(.99); }
      84%  { transform: scale(1.02); }
      100% { transform: scale(1); }
    }
    /* Idle decoration is off EVERYWHERE, not just on phones. A floating or
       shimmering icon says nothing about the house, and a room view holds ~50
       of them — measured, they were half of the CPU spent while scrolling
       (17 % → 7 %). Animations that MEAN something all keep running: a light
       that is on breathes and wears its halo, a low battery blinks, an open
       window pulses, an open valve spins, an active automation wobbles. */
    [style*="aurora-float"], [style*="aurora-swing"],
    [style*="aurora-bob"], [style*="aurora-shimmer"] {
      animation: none !important;
      /* An icon that does not move gets no compositor layer either. The rule
         above for the attribute selector style*="aurora-" would otherwise
         promote every one of them (older dashboards still carry these inline
         animations). */
      will-change: auto !important;
    }
    /* The scene used to be frozen outright on a phone. That killed exactly the
       thing people notice -- drifting clouds, the turning sun -- to save
       something that turns out not to cost much: measured in a phone-sized
       WebKit window, 60 fps frozen vs 58.6 fps with the whole scene running on
       the overview and 59.7 on the heaviest room view. Phone cards carry no
       backdrop-filter either, so nothing behind them is re-blurred per frame.
       What stays off here are the particle swarms. Rain, snow, falling leaves
       and fireflies are not one element each -- in bad weather they are dozens,
       each with its own animation, and a phone GPU is still a phone GPU. Rain
       drops carry their animation on ::before and ::after, so those pseudo
       elements have to be named explicitly -- switching the element off does
       not switch them off. The
       big, slow motions cost a handful of composited layers; the swarms scale
       with the weather. Note this is a headless measurement on desktop
       hardware, so it bounds the layout cost, not the GPU cost of a real
       handset.

       Rain and snow are NOT frozen here any more. Freezing them looked like a
       fault: the card animates on its first paint from its own styles, and the
       motion died a moment later when this sheet was adopted -- read as "it
       runs briefly and then hangs". They stay in motion and the scene halves
       the number of drops on a phone instead, so the cost is bounded by count
       rather than by switching the whole thing off. */
    @media ${MOBILE} {
      .sky { transform: translateZ(0); }
      .leaf, .firefly, .flash, .fogband { animation: none !important; }
    }
    /* Reduced motion: nothing moves, but every animation still lands on its
       end state. "animation: none" also dropped the end state of entry
       animations that fade content IN: mini-graph-card keeps its line and fill
       at opacity 0 until its reveal animation has run, so with the system
       setting on, every graph on every view was an empty frame. */
    @media (prefers-reduced-motion: reduce) {
      * {
        animation-duration: .01ms !important;
        animation-delay: 0s !important;
        animation-iteration-count: 1 !important;
      }
    }
  `;

  // Full glass treatment for top-level cards: strong blur, a diagonal light
  // sheen plus a faint top-edge highlight (::before overlay).
  const glassCss = (blur, solid) => `
    ha-card {
      position: relative;
      z-index: 1;
      backdrop-filter: var(--aurora-glass-blur, ${blur});
      -webkit-backdrop-filter: var(--aurora-glass-blur, ${blur});${solid}
      transition: border-color .3s ease, box-shadow .3s ease;
    }
    ha-card::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background:
        linear-gradient(125deg, rgba(255,255,255,0.09) 0%, rgba(255,255,255,0.02) 30%, transparent 55%),
        radial-gradient(130% 70% at 85% -15%, rgba(180,190,254,0.10), transparent 60%);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.07);
    }
    ha-card:hover {
      border-color: rgba(180,190,254,.25);
    }
    /* No blur on phones — a slightly more opaque card keeps the text readable
       over a bright sky without asking the GPU to blur the backdrop per card. */
    @media ${MOBILE} {
      ha-card {
        backdrop-filter: none;
        -webkit-backdrop-filter: none;
        background-color: rgba(30,31,48,0.86);
      }
    }
  `;
  const BLUR = "blur(18px) saturate(1.45)";
  const GLASS = glassCss(BLUR, "");

  // Safari / iOS get the phone treatment at ANY window size. WebKit does not
  // composite `backdrop-filter` the way Blink does: with a full-screen backdrop
  // behind them, every blurred card is re-resolved while scrolling, and a room
  // view has ~90 of them. Measured by the person using it: Chrome and Edge
  // smooth, Safari unusable, and the companion app on iOS is WebKit too.
  // Chromium also reports AppleWebKit in its UA, hence the negative test.
  const WEBKIT = (() => {
    try {
      const ua = navigator.userAgent || "";
      return /AppleWebKit/.test(ua) && !/Chrome|Chromium|Edg\/|OPR\//.test(ua);
    } catch (e) {
      return false;
    }
  })();
  const GLASS_WEBKIT = `
    ha-card {
      position: relative;
      z-index: 1;
      background-color: rgba(30,31,48,0.86);
      transition: border-color .3s ease;
    }
    ha-card::before {
      content: "";
      position: absolute;
      inset: 0;
      border-radius: inherit;
      pointer-events: none;
      background: linear-gradient(125deg, rgba(255,255,255,0.07) 0%, rgba(255,255,255,0.02) 30%, transparent 55%);
      box-shadow: inset 0 1px 0 rgba(255,255,255,0.06);
    }
  `;
  // Firefox (Gecko) behaves like WebKit here, not like Blink: with the animated
  // full-screen sky behind them every blurred card has to be recomputed on every
  // frame. A user measured it on desktop Firefox: ~92 % GPU / 56 W as shipped,
  // ~21-25 % / 35 W with the card blur off (animations still running) -- the
  // blur alone was about 70 % of the load. So Firefox keeps the full glass (the
  // sheen, the edge light, the transitions) but drops the blur and gets a more
  // opaque card colour instead, so the text stays readable over a bright sky.
  // `Firefox/` is absent from the UA of Firefox on iOS ("FxiOS"), which is
  // WebKit and handled above.
  const FIREFOX = (() => {
    try {
      return /Gecko\/\d/.test(navigator.userAgent || "") && /Firefox\//.test(navigator.userAgent || "");
    } catch (e) {
      return false;
    }
  })();
  // Theme variables, any browser: `aurora-glass-blur: none` drops the blur,
  // a filter list (e.g. "blur(18px) saturate(1.45)") brings it back in Firefox;
  // `aurora-glass-solid` sets the card colour used where the blur is off.
  // `--aurora-btn-idle` is the resting fill of the sky buttons: they have no
  // card colour of their own (the blur used to soften the sun glow behind
  // them), so without the blur they get a light tint instead.
  const GLASS_FIREFOX = glassCss("none", `
      background-color: var(--aurora-glass-solid, rgba(30,31,48,0.80));
      --aurora-btn-idle: rgba(30,31,48,0.55);`);
  // The sky is a full-screen fixed layer. Blink keeps it on the compositor by
  // itself; WebKit repaints it with the page unless it is promoted explicitly.
  //
  // It used to be frozen here as well ("motion not worth a repaint"). That was
  // too blunt: every one of the scene's animations moves transform or opacity
  // only, and in WebKit the cards carry no backdrop-filter (see GLASS_WEBKIT),
  // so nothing behind them has to be re-blurred per frame -- the reason that
  // made an animated backdrop expensive in the first place does not apply here.
  // Measured on WebKit with the scene running: no change on the overview
  // (59 fps before and after) and none on the heaviest room view either.
  // The promotion below is what makes that true, so it stays.
  const SKY_WEBKIT = `
    .sky { transform: translateZ(0); }
    .sky * { will-change: transform, opacity; }
  `;
  // Cards nested inside stack-in-card sit ON their parent's glass surface, so
  // they need no blur of their own — and a second backdrop-filter per segment
  // is one of the most expensive things a browser can be asked to composite.
  const GLASS_INNER = `
    ha-card { background: transparent; position: relative; z-index: 1; }
    @media ${MOBILE} { ha-card { background-color: transparent; } }
  `;
  // Karten in einem Raster fuellen ihre Zelle. HA streckt die Rasterzellen
  // bereits auf die Zeilenhoehe (gemessen: Zelle 408 px), nur die Glaskarte
  // darin blieb bei ihrer Inhaltshoehe (332 px) stehen — daher die ungleich
  // hohen Rahmen nebeneinander. Zwei Zeilen genuegen; die Zeilenhoehe rechnet
  // weiterhin das Raster aus, unabhaengig von Spaltenzahl und Fensterbreite.
  const FILL = `
    ha-card { height: 100%; box-sizing: border-box; }
  `;
  const APEX = `
    .apexcharts-series[seriesName="scan"] path {
      stroke-dasharray: 4 1200;
      stroke-linecap: round;
      animation: aurora-scan 7s linear infinite;
      filter: brightness(1.7) drop-shadow(0 0 4px rgba(255,255,255,0.9));
    }
    @keyframes aurora-scan {
      from { stroke-dashoffset: 0; }
      to   { stroke-dashoffset: -1204; }
    }
    @media ${MOBILE} {
      .apexcharts-series[seriesName="scan"] path { animation: none; visibility: hidden; }
    }
    /* A daily-bar chart writes its value above every bar. On a phone a bar is
       only a few pixels wide, and 14 to 30 bars of similar height stack their
       labels on top of each other. There the shape is what counts: the total
       stays in the card header, the single value in the tooltip.
       apexcharts' own \`responsive\` option is NOT an alternative — it replaces
       the whole dataLabels object including the formatter apexcharts-card
       installs at runtime, and the card then throws and stays on its spinner. */
    @media ${MOBILE} {
      .apexcharts-datalabels { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .apexcharts-series[seriesName="scan"] path {
        animation: none;
        visibility: hidden;
      }
    }
  `;

  // mini-graph-card draws the per-room trends. Give its line the same neon feel
  // the chart tiles had before: a thin stroke and a soft, STATIC glow. Static is
  // the whole point — an animated filter would repaint the card every frame.
  // mini-graph-card draws the per-room trends. Give its line the same neon feel
  // the chart tiles had before: a thin stroke and a soft, STATIC glow. Static is
  // the whole point — an animated filter would repaint the card every frame.
  // The card itself has no grid and no time axis, so both are added here: the
  // grid as a pure CSS background (painted once, costs nothing to scroll) and
  // the time axis as one row of labels derived from `hours_to_show`.
  const SKY_LAYER = `
    .sky { z-index: 0; }
    ha-card:has(.sky) { z-index: 0 !important; background: none !important; }
  `;

  const MINI = `
    .graph__container__svg svg { filter: drop-shadow(0 0 1.4px rgba(180,190,254,0.26)); }
    path.line { stroke-width: 1; stroke-linecap: round; stroke-linejoin: round; }
    .graph__legend { font-size: 11px; letter-spacing: .02em; opacity: .85; }
    .graph__container__svg {
      background-image:
        repeating-linear-gradient(to right, rgba(180,190,254,.07) 0 1px, transparent 1px 25%),
        repeating-linear-gradient(to top,   rgba(180,190,254,.07) 0 1px, transparent 1px 25%);
      background-position: left bottom;
    }
    .graph__labels.--secondary, .graph__labels { font-size: 10px !important; opacity: .75; }
    /* The scan dot rides ON the curve, the way the house cockpit draws it.
       It is a real little circle moved along the line by SVG <animateMotion> —
       NOT a stroke-dashoffset animation on a copy of the path. That was the
       obvious way and it was measured at 60 -> 6 fps on a room view: shifting a
       dash repaints the whole curve every frame, while a moving circle only
       repaints its own few pixels. */
    /* No glow around it. Measured on a room view: plain dot 57.6 fps, dot with
       a pale halo circle 51.6, dot with a drop-shadow 50.8 — against 60.4 with
       no dot at all. A thin bright rim gives it presence for free instead. */
    g.aurora-scandot { pointer-events: none; }
    g.aurora-scandot circle {
      stroke: rgba(205,214,244,.9);
      stroke-width: 1;
      paint-order: stroke;
    }
    /* …and it gets its OWN transparent svg on top of the chart. Sharing the
       chart's svg cost 60 -> 39 fps on a room view, because every step of the
       motion invalidated that whole gradient-filled drawing. On a layer of its
       own only the dot's few pixels are ever repainted. */
    .graph__container__svg { position: relative; }
    svg.aurora-scanlayer {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      overflow: visible;
      pointer-events: none;
      will-change: transform;
    }
    /* Out of view it is simply not drawn — SMIL ignores animation-play-state. */
    ha-card.aurora-offscreen g.aurora-scandot { display: none; }
    @media (prefers-reduced-motion: reduce) { g.aurora-scandot { display: none; } }

    .aurora-xaxis {
      display: flex;
      width: 100%;
      box-sizing: border-box;
      justify-content: space-between;
      padding: 2px 8px 6px 8px;
      font-family: ui-monospace, SFMono-Regular, Menlo, monospace;
      font-size: 10px;
      letter-spacing: .04em;
      color: var(--secondary-text-color, #a6adc8);
      opacity: .8;
      pointer-events: none;
      white-space: nowrap;
    }
  `;

  // One row of time ticks under the graph: -h ... now. Written once per card and
  // re-checked on the regular sweep, because the card rebuilds its own DOM.
  const xLabel = (h, frac) => {
    const back = h * (1 - frac);
    if (back <= 0.01) return worte().jetzt;
    if (h > 48) {
      const d = back / 24;
      return "−" + (d >= 10 ? Math.round(d) : d.toFixed(d % 1 ? 1 : 0)) + " d";
    }
    return "−" + (back >= 10 ? Math.round(back) : back.toFixed(back % 1 ? 1 : 0)) + " h";
  };
  // The number of ticks depends on the tile width. Asking for the width
  // (getBoundingClientRect) from inside a sweep forces a layout of the whole
  // page: measured on a room view, 3-10 s per sweep on a Raspberry Pi in WebKit,
  // because the sweep had just changed the DOM. A ResizeObserver reports the
  // width after the browser has laid the page out anyway, and it also follows a
  // later resize (rotating a phone).
  const ticksFor = (w) => (w < 210 ? 1 : w < 330 ? 2 : 4);
  const drawAxis = (row, ticks) => {
    if (row.dataset.ticks === String(ticks)) return;
    row.dataset.ticks = String(ticks);
    const h = Number(row.dataset.hours) || 24;
    while (row.firstChild) row.removeChild(row.firstChild);
    for (let i = 0; i <= ticks; i++) {
      const s = document.createElement("span");
      s.textContent = xLabel(h, i / ticks);
      row.appendChild(s);
    }
  };
  const roAxis = ("ResizeObserver" in window)
    ? new ResizeObserver((entries) => {
        for (const e of entries) {
          const row = e.target.querySelector(".aurora-xaxis");
          if (row) drawAxis(row, ticksFor(e.contentRect.width || 400));
        }
      })
    : null;
  const addAxis = (el, sr) => {
    try {
      const box = sr.querySelector(".graph");
      if (!box || box.querySelector(".aurora-xaxis")) return;
      const cfg = el.config || el._config || {};
      const row = document.createElement("div");
      row.className = "aurora-xaxis";
      row.dataset.hours = String(Number(cfg.hours_to_show) || 24);
      box.appendChild(row);
      // Narrow tiles (the sensor explorer packs two per row) cannot hold five
      // ticks — they wrap and turn into two lines of noise. Pick by width.
      if (roAxis) roAxis.observe(box);
      else drawAxis(row, ticksFor(box.getBoundingClientRect().width || 400));
    } catch (e) {
      /* eye candy only */
    }
  };
  const addScan = (el, sr) => {
    try {
      const karte = sr.querySelector("ha-card");
      if (karte && karte.classList.contains("aurora-offscreen")) return;
      const orig = sr.querySelector("path.line");
      if (!orig) return;
      const svg = orig.ownerSVGElement;
      const d = orig.getAttribute("d");
      // The line itself lives inside an SVG <mask>; anything placed next to it
      // would only brighten the mask. The dot belongs on the svg root, which
      // shares the very same coordinate system.
      if (!svg || !d || d.length < 8) return;
      const box = svg.parentNode;
      let layer = box.querySelector(":scope > svg.aurora-scanlayer");
      if (!layer) {
        layer = document.createElementNS(SVGNS, "svg");
        layer.setAttribute("class", "aurora-scanlayer");
        layer.setAttribute("preserveAspectRatio", svg.getAttribute("preserveAspectRatio") || "none");
        box.appendChild(layer);
      }
      const vb = svg.getAttribute("viewBox");
      if (vb && layer.getAttribute("viewBox") !== vb) layer.setAttribute("viewBox", vb);
      let dot = layer.querySelector(":scope > g.aurora-scandot");
      if (!dot) {
        dot = document.createElementNS(SVGNS, "g");
        dot.setAttribute("class", "aurora-scandot");
        const c = document.createElementNS(SVGNS, "circle");
        c.setAttribute("r", "3");
        c.setAttribute("cx", "0");
        c.setAttribute("cy", "0");
        dot.appendChild(c);
        const m = document.createElementNS(SVGNS, "animateMotion");
        m.setAttribute("dur", "6s");
        m.setAttribute("repeatCount", "indefinite");
        m.setAttribute("rotate", "0");
        dot.appendChild(m);
        layer.appendChild(dot);
      }
      const m = dot.querySelector("animateMotion");
      if (!m || m.getAttribute("path") === d) return;
      m.setAttribute("path", d);
      if (m.beginElement) m.beginElement();
      const cfg = el.config || el._config || {};
      const erste = (cfg.entities || [])[0] || {};
      const farbe = erste.color || cfg.line_color || "#b4befe";
      for (const c of dot.querySelectorAll("circle")) c.style.fill = farbe;
    } catch (e) {
      /* eye candy only */
    }
  };

  // Section headings are plain light text sitting directly on the background.
  // The sky can be bright (a sunny day, a snow-covered meadow), so give them a
  // soft dark shadow — cheap insurance that costs nothing to paint once.
  const HEADING = `
    .heading, .heading *, h1, h2, .title, .subtitle {
      text-shadow: 0 1px 3px rgba(9,9,16,.55), 0 0 14px rgba(9,9,16,.35);
    }
  `;

  // Animations outside the viewport still cost paint/composite every frame.
  // Pause them per card and let an IntersectionObserver switch them back on.
  const IDLE = `
    ha-card.aurora-offscreen *,
    ha-card.aurora-offscreen::before,
    ha-card.aurora-offscreen::after { animation-play-state: paused !important; }
  `;

  // One CSSStyleSheet object per rule set, shared by every shadow root that
  // needs it. Adopting costs a pointer; copying cost kilobytes per card.
  const canAdopt = (() => {
    try {
      const s = new CSSStyleSheet();
      s.replaceSync(":host{}");
      return "adoptedStyleSheets" in Document.prototype || "adoptedStyleSheets" in ShadowRoot.prototype;
    } catch (e) {
      return false;
    }
  })();
  const mkSheet = (css) => {
    if (!canAdopt) return css;
    const s = new CSSStyleSheet();
    s.replaceSync(css);
    return s;
  };
  // A card that can be tapped can also be reached with Tab; show where the
  // focus is, the same on every tile. Cards that cannot be tapped never take
  // focus, so this never shows on them.
  const FOCUS = `
    ha-card:focus-visible {
      outline: 2px solid #89b4fa;
      outline-offset: 2px;
    }
  `;
  // button-card marks a card with `tap_action: none` as `disabled`, and its own
  // stylesheet has `ha-card.disabled { pointer-events: none }`. pointer-events
  // is inherited, so every control INSIDE such a card goes dead with it: an
  // embedded page (iframe) shows all its buttons and none of them reacts, a
  // back chip with `onclick` cannot be tapped. Give the pointer back only where
  // the card carries something to press; the card itself still does nothing
  // (button-card switches its action handler off for a disabled card).
  // Templates that already say this in their own extra_styles are unaffected.
  const DISABLED_CONTROLS = `
    ha-card.disabled:has(iframe, a[href], button, input, select, textarea,
        [onclick], [role="button"], [data-aurora-nav], [data-aurora-detail]) {
      pointer-events: auto;
      cursor: default;
    }
  `;
  // Touch screens only (coarse pointer): the toolbar buttons of the frontend
  // (40 px) and the toggle switches / thermostat arrows (about 25x30 px) get a
  // 44 px target. One shared sheet adopted by the few frontend elements that
  // own these controls, never a rule per card. Switches and arrows keep their
  // look and layout: an invisible pseudo-element enlarges only the tap area.
  const GROB = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
  const TOUCH = `
    ha-icon-button, ha-menu-button, ha-button-menu, ha-assist-chip {
      --mdc-icon-button-size: 44px;
      --ha-icon-button-size: 44px;
    }
    ha-switch, ha-icon-button-prev, ha-icon-button-next, ha-control-button,
    .toggle, .buttons ha-icon-button {
      position: relative;
    }
    ha-switch::after, ha-icon-button-prev::after, ha-icon-button-next::after {
      content: "";
      position: absolute;
      left: 50%;
      top: 50%;
      min-width: 44px;
      min-height: 44px;
      width: 100%;
      height: 100%;
      transform: translate(-50%, -50%);
    }
  `;
  const TOUCH_TAGS = ["HUI-ROOT", "HA-ENTITY-TOGGLE", "HA-STATE-CONTROL-CLIMATE-TEMPERATURE",
    "HA-CARD-CONF", "HUI-THERMOSTAT-CARD", "HUI-ENTITIES-CARD", "HUI-ENTITY-CARD", "HA-SWITCH"];
  const SHEETS = {
    touch: mkSheet(TOUCH),
    base: mkSheet(KEYFRAMES + IDLE + SKY_LAYER + FOCUS + DISABLED_CONTROLS + (WEBKIT ? SKY_WEBKIT : "")),
    glass: mkSheet(WEBKIT ? GLASS_WEBKIT : FIREFOX ? GLASS_FIREFOX : GLASS),
    glassInner: mkSheet(GLASS_INNER),
    apex: mkSheet(APEX),
    mini: mkSheet(MINI),
    fill: mkSheet(FILL),
    heading: mkSheet(HEADING),
  };
  const adopt = (sr, ...sheets) => {
    if (!canAdopt) {
      const s = document.createElement("style");
      s.textContent = sheets.join("\n");
      sr.appendChild(s);
      return;
    }
    const have = sr.adoptedStyleSheets || [];
    const add = sheets.filter((s) => !have.includes(s));
    if (add.length) sr.adoptedStyleSheets = have.concat(add);
  };

  const seen = new WeakSet();
  const io = ("IntersectionObserver" in window)
    ? new IntersectionObserver((entries) => {
        for (const e of entries) e.target.classList.toggle("aurora-offscreen", !e.isIntersecting);
      }, { rootMargin: "250px 0px" })
    : null;

  const applyCols = (root, w) => {
    const info = baseCols.get(root);
    if (!info) return;
    if (w) info.w = w;
    if (!info.w) return;
    // Nie mehr Spalten als Karten. Zwei Karten in einem Dreierraster liessen
    // sonst ein Drittel der Zeile leer (gemessen: 421+421 px in 1280 px), eine
    // einzelne Karte in einem Zweierraster sogar die Haelfte. Die Karten bleiben
    // dabei untereinander gleich breit — es faellt nur die leere Spur weg.
    const frei = freieKinder(root);
    // Raster, in dem HA jede Breite selbst vergibt: Spaltenzahl unveraendert.
    const n = frei.length || info.cols;
    const min = istHandy() ? Math.max(info.min, KACHEL_MIN_HANDY) : info.min;
    // Sehr breite Raster (Ganzseite ab etwa 2000 px): bis zur doppelten
    // Spaltenzahl, solange jede Karte mindestens ihre Mindestbreite behaelt.
    // Darunter bleibt die konfigurierte Spaltenzahl, der Schreibtisch aendert
    // sich nicht.
    const grenze = (!istHandy() && info.w >= BREIT_AB) ? info.cols * 2 : info.cols;
    let cols = Math.max(1, Math.min(grenze, n, Math.floor(info.w / min)));
    cols = gleichmaessig(cols, n);
    if (root.dataset.auroraCols !== String(cols)) {
      root.dataset.auroraCols = String(cols);
      root.style.gridTemplateColumns = "repeat(" + cols + ", minmax(0, 1fr))";
    }
    fuelleLetzteZeile(root, cols, frei);
  };

  // Angebrochene letzte Zeile auffuellen — aber NUR, wenn dabei alle Karten der
  // Zeile gleich breit bleiben, also wenn die Spaltenzahl durch die Restzahl
  // teilbar ist (2 Spalten/1 Rest -> volle Breite, 4/2 -> je die Haelfte).
  // Bei 3 Spalten und 2 Resten waere eine Karte 1,5 Spuren breit — dann lieber
  // die Rasterbreite behalten, sonst ist eine Karte breiter als die daneben.
  // Die Karten, deren Breite dieses Raster ueberhaupt vergibt. Zwei Sorten
  // zaehlen NICHT mit:
  //  · Karten, deren Spaltenbreite Home Assistant selbst setzt (volle Breite) —
  //    sie belegen ohnehin die ganze Zeile.
  //  · bedingte Karten, die gerade unsichtbar sind. HA setzt auf ihrer hui-card
  //    das Attribut `hidden` (und display:none), sie belegen also keine Zelle.
  //    Mitgezaehlt fuehrten sie zu einer Spalte zu viel: die Uebersicht stellte
  //    Uhr und Kachelblock in ein Dreierraster und liess die dritte Spur leer
  //    (gemessen 516 + 516 px, 516 px Loch) — genau die Luecke im Tab.
  // `hidden` ist ein Attribut, die Pruefung kostet also weder Stil- noch
  // Layout-Berechnung.
  const freieKinder = (root) => {
    const frei = [];
    for (const el of root.children) {
      if (!("auroraSpanFrei" in el.dataset)) {
        el.dataset.auroraSpanFrei = el.style.gridColumn ? "0" : "1";
      }
      if (el.dataset.auroraSpanFrei !== "1") continue;
      if (el.hidden) continue;
      frei.push(el);
    }
    return frei;
  };

  // Wide grids (4+ columns) fed by a filter change their card count at will:
  // 6 cards in 5 columns left one card alone across the whole second row. Keep
  // the number of rows the grid needs anyway, but spread the cards over them
  // evenly (6 -> 3+3, 8 -> 4+4, 7 -> 4+3). Never more columns than before, so
  // no card gets narrower. Grids with 3 or fewer columns keep their old look.
  const gleichmaessig = (cols, n) => {
    if (cols < 4 || n <= cols) return cols;
    const zeilen = Math.ceil(n / cols);
    return Math.ceil(n / zeilen);
  };

  const fuelleLetzteZeile = (root, cols, frei) => {
    const n = frei.length;
    const rest = n % cols;
    const span = (rest && cols % rest === 0) ? cols / rest : 1;
    for (let i = 0; i < n; i++) {
      const el = frei[i];
      const soll = (span > 1 && i >= n - rest) ? "span " + span : "";
      if (el.style.gridColumn !== soll) el.style.gridColumn = soll;
    }
  };
  const ro = ("ResizeObserver" in window)
    ? new ResizeObserver((entries) => {
        for (const e of entries) applyCols(e.target, e.contentRect.width);
      })
    : null;

  const apexDone = new WeakSet();
  const hoeheBeobachtet = new WeakSet();
  const miniDone = new WeakSet();
  const glassDone = new WeakSet();
  const fillDone = new WeakSet();
  const headingDone = new WeakSet();
  const baseCols = new WeakMap();

  // Enthaelt der Grid-Inhalt "breite" Karten (Charts/Uhr/Stacks)?
  const WIDE = ["CLOCK-WEATHER-CARD", "STACK-IN-CARD", "APEXCHARTS-CARD", "HUI-VERTICAL-STACK-CARD"];
  const deepHas = (node, depth) => {
    if (!node || depth < 0) return false;
    const roots = node.shadowRoot ? [node.shadowRoot, node] : [node];
    for (const r of roots) {
      for (const c of r.children || []) {
        if (WIDE.includes(c.tagName)) return true;
        if (deepHas(c, depth - 1)) return true;
      }
    }
    return false;
  };

  // A grid's column count and minimum card width come from its CONFIG, not from
  // what happens to be on screen when the helper first sees it. Both used to be
  // read from the live page: the column count from the computed style (which
  // the phone rule below had already turned into "as many as fit" — a tile grid
  // first seen inside a half-width group read 1 and kept 1 for good), the
  // minimum width from the cards already rendered (a group card still loading
  // counted as narrow, so groups stood side by side on a phone). On a slow
  // connection the same page came out in three different layouts. The config
  // is there the moment the grid exists, so the result no longer depends on
  // load order or timing.
  const WIDE_TYPES = ["custom:clock-weather-card", "custom:stack-in-card", "custom:apexcharts-card", "vertical-stack"];
  const konfigSpalten = (el) => {
    const v = parseInt(el.style.getPropertyValue("--grid-card-column-count"), 10);
    if (v > 0) return v;
    const c = el._config && parseInt(el._config.columns, 10);
    return c > 0 ? c : 0;
  };
  const konfigBreit = (el) => {
    const cards = el._config && el._config.cards;
    return Array.isArray(cards) && cards.some((c) => c && WIDE_TYPES.includes(c.type));
  };
  const gridAnmelden = (el, root) => {
    if (baseCols.has(root)) return;
    const cols = konfigSpalten(el) || (preRead.has(root)
      ? preRead.get(root)
      : getComputedStyle(root).gridTemplateColumns.split(" ").length);
    baseCols.set(root, { cols, min: (konfigBreit(el) || deepHas(root, 4)) ? 300 : 132 });
    if (ro) ro.observe(root);
    else applyCols(root, root.getBoundingClientRect().width);
  };

  // Is this card element rendered inside a stack-in-card (composed tree)?
  const insideStack = (el) => {
    let n = el;
    for (let i = 0; i < 15 && n; i++) {
      n = n.parentNode;
      if (n && n.nodeType === 11) n = n.host; // hop out of shadow roots
      if (n && n.tagName === "STACK-IN-CARD") return true;
    }
    return false;
  };

  const auroraActive = (el) => {
    try {
      return getComputedStyle(el).getPropertyValue("--aurora-fx").trim() !== "";
    } catch (e) {
      return false;
    }
  };

  // mini-graph-card sets `updating` while it waits for its history and shows a
  // spinner; only when the answer arrives does it draw and schedule the next
  // update. If the answer never comes (a request lost while the connection was
  // re-established, or a slow client behind a long queue) the flag stays set,
  // the spinner stays, and the card never asks again. After 25 s of "updating"
  // the helper resets the flag once per round and lets the card ask again.
  const haengerSeit = new WeakMap();
  const haengerLoesen = (el) => {
    try {
      if (!el.updating) { haengerSeit.delete(el); return; }
      const seit = haengerSeit.get(el);
      if (!seit) { haengerSeit.set(el, Date.now()); return; }
      if (Date.now() - seit < 25000) return;
      haengerSeit.set(el, Date.now());
      el.updating = false;
      if (typeof el.updateData === "function") el.updateData();
    } catch (e) { /* a spinner that stays is no worse than before */ }
  };

  const handle = (el) => {
    const sr = el.shadowRoot;
    if (!sr) return;
    if (GROB && TOUCH_TAGS.includes(el.tagName)) adopt(sr, SHEETS.touch);
    if (el.tagName === "MINI-GRAPH-CARD") {
      if (!miniDone.has(sr)) {
        miniDone.add(sr);
        adopt(sr, SHEETS.mini);
      }
      addAxis(el, sr);
      addScan(el, sr);
      haengerLoesen(el);
    }
    // Kachel im Raster: fuellt die Zelle, damit Nachbarn gleich hohe Rahmen haben
    if (el.tagName === "STACK-IN-CARD" && !fillDone.has(el)) {
      const zelle = el.parentNode;
      if (zelle && zelle.tagName === "HUI-CARD") {
        fillDone.add(el);
        el.style.height = "100%";
        adopt(sr, SHEETS.fill);
      }
    }
    // Kachel mit fester Hoehe: braucht der Text mehr Platz, waechst sie mit,
    // statt ihn abzuschneiden. Gemessen auf einem 430-px-Bildschirm: sieben
    // Kacheln im System-Tab schoben ihren Wert oben aus dem Rahmen heraus.
    // Aus der festen Hoehe wird eine Mindesthoehe — kurze Kacheln bleiben
    // also exakt so hoch wie bisher —, und "height: 100%" haelt die Nachbarn
    // in derselben Zeile auf gleicher Hoehe (dieselbe Regel wie v2.11.0).
    // button-card schreibt die Hoehe als Inline-Stil; danach steht dort
    // "100%", die Umstellung passiert je Render also genau einmal.
    // Der Stil wird bei JEDEM Neuzeichnen neu geschrieben (update_timer, jede
    // Zustandsaenderung); bis der naechste Durchlauf kam, stand die Karte auf
    // der festen Hoehe und sprang — bei einer zu knappen Zahl sichtbar um
    // Pixel (Personenkarte alle 10 s). Darum zusaetzlich ein Beobachter am
    // Stil-Attribut: er stellt die Karte im selben Augenblick wieder um.
    if (el.tagName === "BUTTON-CARD") {
      const kachel = sr.querySelector("ha-card");
      if (kachel) {
        const umstellen = () => {
          if (kachel.style.height.endsWith("px")) {
            kachel.style.minHeight = kachel.style.height;
            kachel.style.height = "100%";
            el.style.height = "100%";
          }
        };
        umstellen();
        if (!hoeheBeobachtet.has(kachel) && typeof MutationObserver === "function") {
          hoeheBeobachtet.add(kachel);
          new MutationObserver(umstellen).observe(kachel, { attributes: true, attributeFilter: ["style"] });
        }
      }
    }
    if (el.tagName === "APEXCHARTS-CARD") {
      if (!apexDone.has(sr)) {
        apexDone.add(sr);
        adopt(sr, SHEETS.apex);
      }
      for (const li of sr.querySelectorAll(".apexcharts-legend-series")) {
        if (li.textContent.trim().toLowerCase().startsWith("scan")) li.style.display = "none";
      }
    }
    // Responsive: Spaltenzahl aus der TATSAECHLICHEN Breite ableiten statt aus
    // Breakpoints — ein Grid in einer schmalen Innenspalte ist genauso eng wie
    // eines auf dem Handy, und feste Media Queries sehen den Unterschied nicht.
    // Die Breite liefert ein ResizeObserver (kein erzwungenes Layout, und er
    // meldet sich auch, wenn die Karte erst spaeter ihre echte Breite bekommt).
    if (el.tagName === "HUI-GRID-CARD") {
      const root = sr.querySelector("#root");
      if (root && root.children.length) {
        if (!baseCols.has(root)) {
          gridAnmelden(el, root);
        } else {
          // Eine breite Karte (Uhr, Diagramm, stack-in-card) kann NACH dem
          // Registrieren dazukommen — custom cards werden spaeter geladen. Dann
          // stimmt die einmal gemerkte Mindestbreite nicht mehr: das Raster
          // stellte Uhr und Kachelblock auf einem 414-px-Handy nebeneinander,
          // die Uhr also auf 207 px. Solange die Mindestbreite noch die kleine
          // ist, wird sie deshalb weiter nachgeprueft.
          const info = baseCols.get(root);
          if (info && info.min < 300 && deepHas(root, 4)) info.min = 300;
          // Kartenzahl kann sich geaendert haben (bedingte Karten, Nachladen).
          // Kostenlos: nutzt die gespeicherte Breite, liest kein Layout.
          applyCols(root, 0);
        }
      }
    }
    if (el.tagName === "HUI-HEADING" && !headingDone.has(sr)) {
      headingDone.add(sr);
      adopt(sr, SHEETS.heading);
    }
    // Theme var may arrive late — keep re-checking until adopted.
    const card = sr.querySelector("ha-card");
    if (card && !glassDone.has(sr) && (preRead.has(el) ? preRead.get(el) : auroraActive(el))) {
      glassDone.add(sr);
      adopt(sr, SHEETS.base, insideStack(el) ? SHEETS.glassInner : SHEETS.glass);
    }
    if (io && card && !seen.has(card)) {
      seen.add(card);
      io.observe(card);
    }
    // button-card 7 gives a tappable card no tabindex and no role: the mouse
    // works, Tab skips it, and Enter has nothing to act on. button-card does
    // bind Enter itself (keyup), so making the card focusable is enough.
    // A card with `tap_action: none` carries `.disabled` and stays out.
    if (card && el.tagName === "BUTTON-CARD" && !card.dataset.auroraTap &&
        !card.classList.contains("disabled") && !card.hasAttribute("tabindex")) {
      card.dataset.auroraTap = "1";
      card.setAttribute("tabindex", "0");
      card.setAttribute("role", "button");
    }
  };

  // A sweep has two phases: first it only READS (computed styles), then it only
  // WRITES (stylesheets, inline styles). It used to alternate per card: every
  // write invalidated the styles, so the next getComputedStyle forced a new style
  // recalculation -- one per card, a hundred on a page with a hundred cards
  // (WebKit recomputes the card's surroundings each time). Now everything is read
  // once, before the first write.
  const preRead = new Map();

  const collect = (node, out) => {
    if (node.shadowRoot) {
      out.push(node);
      for (const c of node.shadowRoot.children) collect(c, out);
    }
    for (const c of node.children) collect(c, out);
  };

  const readPhase = (list) => {
    preRead.clear();
    for (const el of list) {
      const sr = el.shadowRoot;
      if (el.tagName === "HUI-GRID-CARD") {
        const root = sr.querySelector("#root");
        if (root && root.children.length && !baseCols.has(root)) {
          preRead.set(root, getComputedStyle(root).gridTemplateColumns.split(" ").length);
        }
      }
      const card = sr.querySelector("ha-card");
      if (card && !glassDone.has(sr)) preRead.set(el, auroraActive(el));
    }
  };

  // Duration of the last sweep: the build-phase observer paces itself by it
  // (see baldSweepen below).
  let sweepMs = 0;

  const sweep = () => {
    const t0 = performance.now();
    try {
      const list = [];
      collect(document.body, list);
      readPhase(list);
      for (const el of list) handle(el);
    } catch (e) {
      /* never break the frontend over eye candy */
    }
    preRead.clear();
    sweepMs = performance.now() - t0;
  };

  // Waehrend das Dashboard aufgebaut wird, reicht der 4-Sekunden-Takt nicht:
  // die Karten stehen dann bis zu vier Sekunden lang im Schreibtisch-Raster, auf
  // einem 414-px-Handy also z. B. sechs Kacheln nebeneinander (gemessen: bei
  // 800 ms noch 6 Spalten, korrigiert erst bei 1200 ms — auf einem echten
  // Telefon entsprechend spaeter). Deshalb hoert ein MutationObserver waehrend
  // der Aufbauphase zu und laesst neue Karten sofort mitlaufen. Er wird nach
  // sechs Sekunden Ruhe wieder abgeschaltet, damit im Betrieb nichts dauerhaft
  // an jeder DOM-Aenderung haengt — ein Dashboard voller button-cards baut sich
  // bei jeder Zustandsaenderung neu auf.
  let bremse = 0;
  let letzterLauf = 0;
  const baldSweepen = () => {
    if (bremse) return;
    // At least 120 ms apart, and at least three times as long as the last sweep
    // took: during the build the helper then takes at most a quarter of the main
    // thread. On a fast device (a sweep takes a few ms) it stays at 120 ms; on a
    // slow one (a Raspberry Pi, an older phone, ~500 ms per sweep) the page is no
    // longer searched at every tick while the build itself still has work.
    const wartet = Math.max(0, Math.max(120, 3 * sweepMs) - (performance.now() - letzterLauf));
    bremse = setTimeout(() => {
      bremse = 0;
      sweep();
      letzterLauf = performance.now();   // the gap counts from the END of the sweep
    }, wartet);
  };

  let aufbauEnde = 0;
  const beobachter = typeof MutationObserver === "function"
    ? new MutationObserver(baldSweepen)
    : null;
  const aufbauBeobachten = () => {
    if (!beobachter) return;
    clearTimeout(aufbauEnde);
    try {
      beobachter.observe(document.body, { childList: true, subtree: true });
    } catch (e) {
      return;
    }
    // 20 Sekunden: ein Dashboard laedt seine Karten in Wellen nach (custom
    // cards, Diagramme, alles ausserhalb des Bildschirms). Mit sechs Sekunden
    // fielen die spaeten Wellen wieder in den 4-Sekunden-Takt zurueck
    // (gemessen: bis 4003 ms falsches Raster). Danach ist Schluss, damit im
    // Betrieb nichts dauerhaft an jeder DOM-Aenderung haengt.
    aufbauEnde = setTimeout(() => beobachter.disconnect(), 20000);
  };

  // Damit das Raster schon im ERSTEN Bild stimmt und nicht erst, wenn der
  // Helfer die Karte gesehen hat: die Spaltenregel der Karte selbst ergaenzen.
  // Home Assistant rechnet die Spalten aus `--grid-card-column-count`, das es
  // je Karte inline setzt — auf einem Handy also die Schreibtisch-Zahl, bis
  // hier jemand eingreift. `hui-grid-card` ist eine Lit-Komponente: alle
  // Instanzen teilen dieselben Stylesheet-Objekte, ein einziger Eingriff wirkt
  // deshalb auf jede Karte, auch auf jede spaeter geladene — ohne dass ein
  // Beobachter sie erst finden muesste. Die Regel gilt nur, solange der Helfer
  // das Raster noch nicht angefasst hat (`data-aurora-cols`); danach gewinnt
  // wieder die feinere Rechnung aus applyCols.
  const grundregelEinbauen = () => {
    const K = customElements.get("hui-grid-card");
    if (!K || !K.elementStyles || K.auroraGrundregel) return;
    const regel = "@media " + MOBILE + " { #root:not([data-aurora-cols]) { " +
      "grid-template-columns: repeat(auto-fit, minmax(" + KACHEL_MIN_HANDY +
      "px, 1fr)) !important; } }";
    let gesetzt = false;
    for (const blatt of K.elementStyles) {
      const sh = blatt && blatt.styleSheet;
      if (!sh || !sh.cssRules) continue;
      let traegtRoot = false;
      for (const r of sh.cssRules) if (/#root/.test(r.cssText)) traegtRoot = true;
      if (!traegtRoot) continue;
      try {
        sh.insertRule(regel, sh.cssRules.length);
        gesetzt = true;
      } catch (e) {
        /* Blatt nicht beschreibbar — dann greift der Rueckfall unten */
      }
      break;
    }
    if (!gesetzt) {
      // Rueckfall: eigenes Blatt anhaengen. Lit adoptiert es dann in jede
      // Karte, die danach gebaut wird.
      try {
        const eigen = new CSSStyleSheet();
        eigen.replaceSync(regel);
        K.elementStyles = [...K.elementStyles, eigen];
        gesetzt = true;
      } catch (e) {
        /* dann bleibt es beim Nachziehen per JS */
      }
    }
    if (gesetzt) K.auroraGrundregel = true;
  };
  // Every grid registers itself the moment it has rendered, instead of waiting
  // until a sweep happens to find it. Cards inside a stack-in-card live in a
  // shadow root the build-phase observer cannot see, so before this they were
  // only picked up by the 4-second tick — on a slow phone long enough to show
  // the desktop grid. The ResizeObserver then reports the width before the
  // first paint, so the first frame already has the right columns. Only the
  // first update registers; later updates cost one map lookup.
  const gridHakenEinbauen = () => {
    const K = customElements.get("hui-grid-card");
    if (!K || K.prototype.auroraHaken) return;
    const vorher = K.prototype.updated;
    K.prototype.updated = function (geaendert) {
      if (vorher) vorher.call(this, geaendert);
      try {
        const root = this.shadowRoot && this.shadowRoot.querySelector("#root");
        if (root && root.children.length && !baseCols.has(root)) gridAnmelden(this, root);
      } catch (e) {
        /* never break the frontend over eye candy */
      }
    };
    K.prototype.auroraHaken = true;
  };
  const gridVorbereiten = () => {
    grundregelEinbauen();
    gridHakenEinbauen();
  };
  try {
    if (customElements.get("hui-grid-card")) gridVorbereiten();
    else customElements.whenDefined("hui-grid-card").then(gridVorbereiten, () => {});
  } catch (e) {
    /* never break the frontend over eye candy */
  }

  // ── Reserved card heights (no jumping while the view builds) ─────────
  // A card is an empty box until its custom element is loaded and has drawn
  // itself, so everything below it moves down when it finally appears (layout
  // shift 0.4-0.7 on the overview, in waves 4-5 s after the page opened). The
  // helper therefore REMEMBERS how tall each card ended up (per card
  // configuration, view and phone/tablet/desktop width class) and, the next
  // time that card is created, gives its `hui-card` that height at once as a
  // min-height - before a single line of the card has been drawn. Once the card
  // has drawn and been quiet for a moment the reservation is dropped and the
  // real height is read back (one batched read for all cards), so a card that
  // changed its size corrects the memory instead of leaving a gap. Nothing is
  // reserved for a hidden (conditional) card, and a reservation never outlives
  // 8 s. One shared hook on the `hui-card` class, nothing per card, no CSS in
  // any shadow root. Switch off: theme variable `aurora-reserve-heights: 0`.
  const HOEHEN_KEY = "aurora-card-heights";
  const HOEHEN_MAX = 600;
  const HOEHEN_RUHE = 350;       // ms without a size change = the card has drawn
  const HOEHEN_SPAETESTENS = 8000;
  let hoehen = null;
  const hoehenLaden = () => {
    if (hoehen) return hoehen;
    hoehen = {};
    try {
      const roh = JSON.parse(localStorage.getItem(HOEHEN_KEY) || "null");
      if (roh && roh.v === 1 && roh.m && typeof roh.m === "object") hoehen = roh.m;
    } catch (e) { /* no memory yet */ }
    return hoehen;
  };
  let hoehenSpeichern = 0;
  const hoehenSchreiben = () => {
    clearTimeout(hoehenSpeichern);
    hoehenSpeichern = 0;
    try {
      const m = hoehenLaden();
      const keys = Object.keys(m);
      if (keys.length > HOEHEN_MAX) {
        // oldest first (insertion order): keep the newest entries
        for (const k of keys.slice(0, keys.length - HOEHEN_MAX)) delete m[k];
      }
      localStorage.setItem(HOEHEN_KEY, JSON.stringify({ v: 1, m }));
    } catch (e) { /* storage full or blocked: then no memory */ }
  };
  const hoehenSichern = () => {
    if (!hoehenSpeichern) hoehenSpeichern = setTimeout(hoehenSchreiben, 600);
  };
  addEventListener("pagehide", () => { if (hoehenSpeichern) hoehenSchreiben(); });
  const hoehenAus = () => {
    try {
      const s = getComputedStyle(document.documentElement).getPropertyValue("--aurora-reserve-heights");
      return s.trim() === "0";
    } catch (e) { return false; }
  };
  // FNV-1a over the card's configuration: identical cards share one entry.
  const kartenSchluessel = (karte) => {
    const c = karte.config || karte._config;
    if (!c || typeof c !== "object") return null;
    let s;
    try { s = JSON.stringify(c); } catch (e) { return null; }
    if (!s) return null;
    let h = 2166136261;
    for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); }
    const ansicht = (location.pathname.split("/")[2] || "").slice(0, 24);
    const klasse = innerWidth < 600 ? "s" : innerWidth < 1000 ? "m" : "l";
    // The width matters (a tile is taller when narrow): a 30 px bucket
    return ansicht + ":" + klasse + Math.round(innerWidth / 30) + ":" + (h >>> 0).toString(36);
  };
  const hoehenWarteschlange = new Set();
  let hoehenFrame = 0;
  const hoehenAbschliessen = () => {
    hoehenFrame = 0;
    const karten = [...hoehenWarteschlange];
    hoehenWarteschlange.clear();
    // one pass: drop every reservation, then read every real height once
    for (const k of karten) k.style.minHeight = "";
    const gelesen = karten.map((k) => [k, k.isConnected ? k.getBoundingClientRect().height : 0]);
    const m = hoehenLaden();
    let geaendert = false;
    for (const [k, h] of gelesen) {
      const key = k.dataset.auroraHoehe;
      if (!key) continue;
      delete k.dataset.auroraHoehe;
      if (k.hidden) { if (key in m) { delete m[key]; geaendert = true; } continue; }
      if (h < 8) continue;
      const neu = Math.round(h);
      if (m[key] !== neu) { delete m[key]; m[key] = neu; geaendert = true; }
    }
    if (geaendert) hoehenSichern();
  };
  const hoehenFertig = (karte) => {
    hoehenWarteschlange.add(karte);
    if (!hoehenFrame) hoehenFrame = requestAnimationFrame(hoehenAbschliessen);
  };
  // ── Cold first visit: nothing is remembered, so nothing can be reserved ──
  // Cards without a remembered height are held back (visibility: hidden, they
  // still take their place and size) until every one of them has drawn and been
  // quiet, then shown all at once. Layout shifts of hidden elements do not count
  // and the eye sees one calm appearance instead of the cards below being pushed
  // down in waves. At most TOR_MAX ms; once a view has opened its gate, later
  // cards of that view (a conditional card turning up) are never held back.
  const TOR_MAX = 3000;
  const tor = { offen: new Set(), karten: new Set(), timer: 0, ansicht: "" };
  const torAnsicht = () => (location.pathname.split("/")[2] || "") || "-";
  const torOeffnen = () => {
    clearTimeout(tor.timer);
    tor.timer = 0;
    const karten = [...tor.karten];
    tor.karten.clear();
    tor.offen.add(tor.ansicht);
    for (const k of karten) {
      k.style.visibility = "";
      k.auroraTor = false;
    }
    try {
      const ruhig = matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (!ruhig) for (const k of karten) if (k.isConnected && k.animate) k.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 220, easing: "ease-out" });
    } catch (e) { /* no animation, the cards are simply there */ }
  };
  const torPruefen = () => {
    if (!tor.karten.size) return;
    for (const k of tor.karten) if (k.isConnected && k.auroraHoehe && !k.auroraHoehe.aus && !k.hidden) return;
    torOeffnen();
  };
  const torAnmelden = (karte) => {
    const ansicht = torAnsicht();
    if (tor.offen.has(ansicht) || karte.hidden) return;
    if (!tor.karten.size) { tor.ansicht = ansicht; tor.timer = setTimeout(torOeffnen, TOR_MAX); }
    else if (tor.ansicht !== ansicht) return;
    karte.auroraTor = true;
    karte.style.visibility = "hidden";
    tor.karten.add(karte);
  };
  const hoehenAnmelden = (karte) => {
    let z = karte.auroraHoehe;
    if (!z) {
      const key = kartenSchluessel(karte);
      if (!key) return;               // config not set yet: the next call retries
      z = karte.auroraHoehe = { ruhe: 0, ro: null, aus: false, spaet: 0, poll: 0 };
      karte.dataset.auroraHoehe = key;
      const gemerkt = hoehenLaden()[key];
      if (gemerkt > 0 && !karte.hidden) karte.style.minHeight = gemerkt + "px";
      else torAnmelden(karte);
      z.fertig = () => {
        if (z.aus) return;
        z.aus = true;
        clearTimeout(z.ruhe);
        clearTimeout(z.spaet);
        clearInterval(z.poll);
        if (z.ro) z.ro.disconnect();
        hoehenFertig(karte);
        if (karte.auroraTor) torPruefen();
      };
      z.spaet = setTimeout(z.fertig, HOEHEN_SPAETESTENS);
    }
    // Quiet = the card's own element drew itself and stopped changing size.
    // It does not exist yet while the custom card is still loading, so it is
    // picked up as soon as it is there (a later update, or the short poll: not
    // every way of adding the element makes the card update).
    const beobachten = () => {
      if (z.aus || z.ro || !karte.firstElementChild || typeof ResizeObserver !== "function") return;
      clearInterval(z.poll);
      z.ro = new ResizeObserver((eintraege) => {
        // an element that is still empty says nothing
        if (eintraege[eintraege.length - 1].contentRect.height > 0) {
          clearTimeout(z.ruhe);
          z.ruhe = setTimeout(z.fertig, HOEHEN_RUHE);
        }
      });
      z.ro.observe(karte.firstElementChild);
    };
    beobachten();
    if (!z.ro && !z.aus && !z.poll) z.poll = setInterval(beobachten, 200);
  };
  const kartenHakenEinbauen = () => {
    const K = customElements.get("hui-card");
    if (!K || K.prototype.auroraHoehenHaken || hoehenAus()) return;
    // `willUpdate` runs in the microtask after the card is attached, before its
    // first paint (a lifecycle callback like connectedCallback cannot be patched
    // after the element is defined, Lit's update methods are looked up by name).
    for (const name of ["willUpdate", "updated"]) {
      const vorher = K.prototype[name];
      K.prototype[name] = function () {
        if (vorher) vorher.apply(this, arguments);
        try { hoehenAnmelden(this); } catch (e) { /* never break the frontend over eye candy */ }
      };
    }
    K.prototype.auroraHoehenHaken = true;
  };
  try {
    if (customElements.get("hui-card")) kartenHakenEinbauen();
    else customElements.whenDefined("hui-card").then(kartenHakenEinbauen, () => {});
  } catch (e) {
    /* never break the frontend over eye candy */
  }

  // ── Detail sheet ────────────────────────────────────────────────────
  // Any card may mark an element with data-aurora-detail='{"t":…}'. One
  // delegated listener opens a sheet that is appended to <body>, NOT into
  // the card: a button-card re-renders whenever one of its trigger
  // entities changes, which would tear an in-card panel down mid-read.
  //
  // Payload keys are short because the whole object travels inside an
  // HTML attribute: t=title, w=why, f=[fix steps], n=navigation target,
  // nl=label for that button, e=entity for the more-info dialog,
  // c=accent colour, s=subtitle.
  const SHEET_ID = "aurora-detail-sheet";

  // Die Beschriftungen, die das Blatt SELBST mitbringt. Alles andere kommt
  // aus der Karte. Home Assistant setzt <html lang> auf die Sprache des
  // Benutzers - danach richten wir uns, statt eine Sprache festzuschreiben.
  const WORTE = {
    de: { jetzt: "jetzt", tun: "Was du tun kannst", zu: "Schließen", geraet: "Gerät öffnen", hin: "Hin da",
          werte: "Kennzahlen", verlauf: "Verlauf der letzten Zeit",
          spur24: "Farbe und Helligkeit der letzten 24 Stunden",
          spurhin: "Zeiger über den Streifen: Uhrzeit, Helligkeit, Lichtfarbe",
          spurleg: "Dunkelblau = aus · fast schwarz = keine Aufzeichnung · "
                   + "grau = Lampe war nicht erreichbar · helle Linie = Mitternacht.",
          gezeichnet: "gezeichnet", heute: "heute", gestern: "gestern",
          aus: "aus", an: "an", keineaufz: "keine Aufzeichnung",
          keinfenster: "Zeitfenster unbekannt — keine Uhrzeit angezeigt",
          keinbild: "Streifen nicht erreichbar",
          pzh: "zu Hause", pweg: "unterwegs", pseit: "seit", pniemand: "Niemand ist zu Hause",
          pvon: "von", pkopf: "zu Hause", ppers: "Personen",
          mnix: "Gerade läuft nichts", mlaeuft: "läuft",
          mpause: "pausiert", mbereit: "bereit", mspielt: "spielt gerade",
          mnixw: "Kein Wiedergabegerät spielt, pausiert oder wartet gerade.",
          min: "Min.", std: "Std.", tage: "T.",
          upd: "Neue Aurora-Fassung", updzu: "Diesen Hinweis ausblenden" },
    en: { jetzt: "now", tun: "What you can do", zu: "Close", geraet: "Open device", hin: "Take me there",
          werte: "Details", verlauf: "Recent history",
          spur24: "Colour and brightness of the last 24 hours",
          spurhin: "Pointer across the strip: time, brightness, light colour",
          spurleg: "Dark blue = off · near black = nothing recorded · "
                   + "grey = lamp was unreachable · bright line = midnight.",
          gezeichnet: "drawn", heute: "today", gestern: "yesterday",
          aus: "off", an: "on", keineaufz: "nothing recorded",
          keinfenster: "time window unknown — no time shown",
          keinbild: "strip unreachable",
          pzh: "home", pweg: "away", pseit: "for", pniemand: "Nobody is home",
          pvon: "of", pkopf: "at home", ppers: "People",
          mnix: "Nothing is playing", mlaeuft: "playing",
          mpause: "paused", mbereit: "idle", mspielt: "playing right now",
          mnixw: "No player is playing, paused or waiting right now.",
          min: "min", std: "h", tage: "d",
          upd: "New Aurora version", updzu: "Hide this notice" },
  };
  // 🔴 Erst beim Oeffnen nachsehen, nicht beim Laden: Home Assistant setzt
  //    <html lang> erst, wenn die Oberflaeche hochgekommen ist - dieses Modul
  //    laeuft davor. Einmal beim Laden gemerkt heisst: falsche Sprache.
  const worte = () => {
    let l = "";
    try {
      l = (document.documentElement.getAttribute("lang") ||
           navigator.language || "").toLowerCase();
    } catch (e) { /* dann eben Englisch */ }
    return l.indexOf("de") === 0 ? WORTE.de : WORTE.en;
  };
  // ── Sparkline ──────────────────────────────────────────────────────────
  // EINE Zeichenfunktion fuer beides: die Kachel im Dashboard und das Blatt.
  // Sie liegt hier und nicht im Karten-JS, weil eine zweite Kopie im
  // Dashboard-YAML sofort auseinanderlaeuft. Die Karten rufen
  // window.auroraSpark(...) und zeichnen nichts, wenn der Helfer fehlt.
  //
  // Die Y-Skala hat einen Boden (`floor`): ohne ihn blaest eine Reihe, die
  // zwischen 0,00 und 0,02 % pendelt, das Rauschen auf volle Kachelhoehe auf
  // und ein Leerlauf-Container sieht aus wie eine Lastspitze.
  const auroraSpark = (werte, farbe, opt) => {
    opt = opt || {};
    const h = opt.h || 26, boden = opt.floor == null ? 1 : opt.floor;
    const d = (werte || []).filter((v) => typeof v === "number" && isFinite(v));
    if (d.length < 2) return "";
    // 🔴 Die Skala haengt am WERTEBEREICH, nicht an der Null. Bei Null verankert
    //    fuellt eine Reihe, die zwischen 2,3 und 2,4 % pendelt, die ganze
    //    Flaeche - man sieht einen Block statt einer Kurve. Eine Sparkline
    //    zeigt die FORM; den Absolutwert nennen Beschriftung und min/max.
    //    Eine flache Reihe landet damit als waagerechte Linie in der Mitte,
    //    was genau das Richtige aussagt: hier aendert sich nichts.
    const lo0 = Math.min(...d), hi0 = Math.max(...d);
    const bereich = hi0 - lo0;
    const luft = bereich > 0 ? bereich * 0.22
                             : Math.max(Math.abs(hi0) * 0.12, boden * 0.5, 0.5);
    const min = lo0 - luft, max = hi0 + luft;
    const spanne = (max - min) || 1;
    const n = d.length;
    const px = (i) => (n === 1 ? 0 : (i / (n - 1)) * 100);
    const py = (v) => h - ((v - min) / spanne) * (h - 2) - 1;
    let linie = "", flaeche = "M0," + h.toFixed(1);
    d.forEach((v, i) => {
      const x = px(i).toFixed(2), y = py(v).toFixed(2);
      linie += (i ? " " : "") + x + "," + y;
      flaeche += " L" + x + "," + y;
    });
    flaeche += " L100," + h.toFixed(1) + " Z";
    const id = "g" + Math.random().toString(36).slice(2, 9);
    return (
      '<svg class="aspark" viewBox="0 0 100 ' + h + '" preserveAspectRatio="none"' +
      ' aria-hidden="true" focusable="false">' +
        '<defs><linearGradient id="' + id + '" x1="0" x2="0" y1="0" y2="1">' +
          '<stop offset="0%" stop-color="' + farbe + '" stop-opacity=".26"/>' +
          '<stop offset="100%" stop-color="' + farbe + '" stop-opacity="0"/>' +
        '</linearGradient></defs>' +
        '<path d="' + flaeche + '" fill="url(#' + id + ')"/>' +
        '<polyline points="' + linie + '" fill="none" stroke="' + farbe + '"' +
        ' stroke-width="1.4" stroke-linejoin="round" stroke-linecap="round"' +
        ' vector-effect="non-scaling-stroke"/>' +
      "</svg>"
    );
  };
  try { window.auroraSpark = auroraSpark; } catch (e) { /* egal */ }

  const SHEET_CSS = `
    #${SHEET_ID}{position:fixed;inset:0;z-index:9999;display:grid;
      place-items:center;padding:16px;
      background:rgba(17,17,27,.62);backdrop-filter:blur(3px);
      animation:aurora-sheet-in .18s ease-out both}
    /* border-box, sonst kommt der Innenabstand auf die Breite OBEN DRAUF:
       gemessen 422 px auf einem 390-px-Bildschirm, das Blatt stand seitlich
       ueber. */
    #${SHEET_ID} .sheet{width:min(560px,100%);box-sizing:border-box;
      max-height:86vh;max-height:86dvh;overflow-y:auto;overscroll-behavior:contain;
      /* The sheet hangs in <body>, outside HA's shadow trees - without an
         explicit stack it falls back to the browser default, which is a
         serif face. Found by looking at a screenshot, not by a test. */
      font-family:var(--primary-font-family,var(--paper-font-body1_-_font-family,
        system-ui,-apple-system,"Segoe UI",Roboto,"Helvetica Neue",Arial,sans-serif));
      background:#1e1e2e;color:#cdd6f4;border-radius:20px;
      border:1px solid rgba(205,214,244,.14);
      box-shadow:0 24px 60px rgba(0,0,0,.55);
      padding:22px 22px 18px;
      animation:aurora-sheet-rise .22s cubic-bezier(.2,.8,.3,1) both}
    #${SHEET_ID} .hd{display:flex;gap:12px;align-items:flex-start;margin-bottom:6px}
    #${SHEET_ID} .hd ha-icon{--mdc-icon-size:26px;flex:0 0 auto;margin-top:1px}
    #${SHEET_ID} .hd .txt{flex:1 1 auto;min-width:0}
    /* Ein Schliesskreuz, das immer in Reichweite ist: die Knopfreihe steht
       unter dem Text und kann bei einem langen Hinweis weggescrollt sein. */
    #${SHEET_ID} .x{flex:0 0 auto;margin:-6px -6px 0 0;padding:6px 9px;
      line-height:1;font-size:1.05rem;border:0;background:none;color:#a6adc8;
      border-radius:9px;cursor:pointer}
    #${SHEET_ID} .x:hover{background:rgba(205,214,244,.1);color:#cdd6f4}
    #${SHEET_ID} h2{margin:0;font-size:1.1rem;line-height:1.32;font-weight:700;
      font-family:ui-monospace,'SF Mono',Menlo,monospace;letter-spacing:.005em}
    #${SHEET_ID} .sub{margin:2px 0 0;font-size:.82rem;opacity:.62}
    #${SHEET_ID} .why{margin:14px 0 0;font-size:.93rem;line-height:1.5;opacity:.9}
    /* Die Knopfzeile bleibt stehen, wenn der Inhalt laenger ist als das Blatt -
       sonst muss man erst ans Ende scrollen, um schliessen zu koennen. */
    #${SHEET_ID} .btns{position:sticky;bottom:-1px;margin-top:16px;
      padding-top:12px;background:linear-gradient(to top,#1e1e2e 62%,rgba(30,30,46,0))}
    /* Kennzahlen: zwei Spalten, Werte rechtsbuendig mit Tabellenziffern, damit
       CPU/RAM/Netz untereinander vergleichbar bleiben. */
    #${SHEET_ID} .pl{margin:10px 0 0}
    #${SHEET_ID} .plh{display:flex;justify-content:space-between;align-items:baseline;
      font-size:.76rem;opacity:.66;margin-bottom:2px}
    #${SHEET_ID} .plh b{font-size:.86rem;opacity:1;font-variant-numeric:tabular-nums}
    #${SHEET_ID} .aspark{display:block;width:100%;height:44px}
    #${SHEET_ID} .plf{display:flex;justify-content:space-between;
      font-size:.66rem;opacity:.42;font-variant-numeric:tabular-nums;margin-top:1px}
    #${SHEET_ID} .kv{margin:10px 0 0;display:grid;grid-template-columns:auto 1fr;
      gap:5px 14px;font-size:.86rem}
    #${SHEET_ID} .kv dt{opacity:.6;white-space:nowrap}
    #${SHEET_ID} .kv dd{margin:0;text-align:right;font-variant-numeric:tabular-nums;
      overflow-wrap:anywhere}
    #${SHEET_ID} .fixh{margin:18px 0 8px;font-size:.74rem;letter-spacing:.09em;
      text-transform:uppercase;opacity:.55}
    #${SHEET_ID} ol{margin:0;padding-left:1.25em;font-size:.93rem;line-height:1.55}
    #${SHEET_ID} ol li{margin:0 0 6px}
    #${SHEET_ID} .btns{display:flex;flex-wrap:wrap;gap:9px;margin-top:20px}
    #${SHEET_ID} button{font:inherit;font-size:.9rem;font-weight:500;cursor:pointer;
      box-sizing:border-box;touch-action:manipulation;
      -webkit-tap-highlight-color:rgba(205,214,244,.18);
      border-radius:12px;padding:10px 16px;border:1px solid rgba(205,214,244,.16);
      background:rgba(205,214,244,.07);color:#cdd6f4;transition:background .15s}
    #${SHEET_ID} button:hover{background:rgba(205,214,244,.15)}
    #${SHEET_ID} button.go{background:var(--tone,#89b4fa);color:#11111b;
      border-color:transparent;font-weight:600}
    #${SHEET_ID} button.go:hover{filter:brightness(1.12)}
    #${SHEET_ID} button:focus-visible{outline:2px solid #89b4fa;outline-offset:2px}
    /* Ausblenden. Die Zeile animation:none ist noetig, weil die
       Einblend-Animation mit fill-mode both ihren Endzustand festhaelt und
       sonst jede Deckkraft hier ueberstimmt. Zeigerereignisse bleiben AN:
       das unsichtbare Blatt ist in dieser Zeit der Schild, der den
       nachlaufenden Klick abfaengt. (Kein Backtick in diesem Kommentar - er
       steht in einem Template-Literal und wuerde es beenden.) */
    #${SHEET_ID}.zu{animation:none;opacity:0;transition:opacity .2s ease;
      pointer-events:auto}
    #${SHEET_ID}.zu .sheet{animation:none;opacity:0;transform:translateY(8px);
      transition:opacity .2s ease,transform .2s ease}
    @media (prefers-reduced-motion:reduce){
      #${SHEET_ID}.zu,#${SHEET_ID}.zu .sheet{transition:none}}
    @keyframes aurora-sheet-in{from{opacity:0}to{opacity:1}}
    @keyframes aurora-sheet-rise{from{opacity:0;transform:translateY(14px) scale(.98)}
      to{opacity:1;transform:none}}
    @media (prefers-reduced-motion:reduce){
      #${SHEET_ID},#${SHEET_ID} .sheet{animation:none}}
    /* Auf dem Telefon nimmt das Blatt sonst ein Drittel des Bildschirms ein.
       Alles eine Stufe kleiner, weniger Rand, flachere Knoepfe. */
    @media (max-width:700px){
      #${SHEET_ID}{place-items:end center;padding:0}
      /* 🔴 vh ist auf iOS die Hoehe OHNE die dynamische Leiste - ein Blatt mit
         78vh reicht dort unter den Bildschirmrand, und die letzte Zeile klebt
         unten fest. dvh misst, was wirklich sichtbar ist; vh bleibt als
         Rueckfall fuer aeltere Browser davor stehen. */
      #${SHEET_ID} .sheet{width:100%;max-height:78vh;max-height:82dvh;
        border-radius:18px 18px 0 0;
        padding:15px 15px calc(15px + env(safe-area-inset-bottom))}
      #${SHEET_ID} .hd{gap:9px;margin-bottom:4px}
      #${SHEET_ID} .hd ha-icon{--mdc-icon-size:21px}
      #${SHEET_ID} .x{margin:-4px -4px 0 0;padding:5px 8px;font-size:1rem}
      #${SHEET_ID} h2{font-size:.96rem;line-height:1.28}
      #${SHEET_ID} .sub{font-size:.74rem}
      #${SHEET_ID} .why{margin-top:10px;font-size:.84rem;line-height:1.42}
      #${SHEET_ID} .kv{font-size:.78rem;gap:4px 10px}
      #${SHEET_ID} .fixh{margin:12px 0 5px;font-size:.67rem}
      #${SHEET_ID} ol{font-size:.84rem;line-height:1.42;padding-left:1.15em}
      #${SHEET_ID} ol li{margin-bottom:4px}
      #${SHEET_ID} .btns{gap:7px;margin-top:13px}
      #${SHEET_ID} button{padding:8px 13px;font-size:.83rem;border-radius:10px}}
  `;

  const escHtml = (s) =>
    String(s).replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  // HA's router listens for this pair; a plain <a href> would reload the app.
  const navigateTo = (path) => {
    try {
      history.pushState(null, "", path);
      window.dispatchEvent(new CustomEvent("location-changed", { detail: { replace: false } }));
    } catch (e) {
      location.href = path;
    }
  };

  const openMoreInfo = (entityId) => {
    try {
      const root = document.querySelector("home-assistant");
      if (!root) return;
      root.dispatchEvent(new CustomEvent("hass-more-info", {
        detail: { entityId }, bubbles: true, composed: true,
      }));
    } catch (e) {
      /* the sheet stays open, the reader loses nothing */
    }
  };

  // Ein Blatt zu schliessen heisst NICHT einfach `remove()`: liegt der Fokus
  // in dem Element, das aus dem Dokument fliegt, bleibt das Dokument auf dem
  // iPhone ohne Fokus zurueck - und danach kommt kein Tippen mehr an. Genau
  // genau das war der Befund vom Geraet: "klappt einmal, dann erst wieder
  // nach einem App-Neustart".
  // Also: erst den Fokus herausnehmen, dann entfernen. Und ueber ALLE Knoten
  // laufen, nicht nur ueber den ersten mit der Kennung.
  // Fenster, in dem die aus einer Beruehrung nachgereichten Mausereignisse
  // ankommen. Kuerzer als jede bewusste zweite Beruehrung, laenger als der
  // Nachlauf des Browsers.
  const GEIST_MS = 400;
  // So lange bleibt das geschlossene Blatt unsichtbar liegen und faengt ab.
  // Muss laenger sein als der Nachlauf des Browsers (gemessen: bis ~300 ms).
  const SCHILD_MS = 350;
  let letztesZu = 0;

  // Hartes Entfernen - fuer den Fall, dass sofort ein neues Blatt kommt.
  const entferneBlaetter = () => {
    for (const n of document.querySelectorAll("#" + SHEET_ID)) {
      const a = document.activeElement;
      if (a && a !== document.body && n.contains(a) && a.blur) {
        try { a.blur(); } catch (e) { /* Fokus ist Beiwerk */ }
      }
      n.remove();
    }
    document.removeEventListener("keydown", onSheetKey, true);
    spurWeg();                      // weiter unten definiert, hier erst gerufen
  };

  // `geist` = das Schliessen kam aus einer Zeiger-/Beruehrungsgeste, auf die
  // der Browser noch Mausereignisse nachreicht. Nur dann sperren - nach
  // Escape gibt es keinen Geisterklick, und eine Sperre wuerde dort nur den
  // naechsten ehrlichen Klick fressen (gemessen: Escape, dann Klick = nichts).
  // 🔴 NICHT sofort entfernen. Eine Beruehrung erzeugt ihre Mausereignisse
  //    SPAETER als die Zeigerereignisse: wer das Blatt waehrend `pointerup`
  //    aus dem Dokument nimmt, reicht `mousedown`/`mouseup`/`click` an die
  //    Karte darunter weiter - und die schaltet dann ("schliesse ich das
  //    Blatt, geht das darunterliegende Fenster auf").
  //    Nachgemessen vorher: je 1x mousedown, mouseup, click unten. Jetzt: 0.
  //    Das Blatt bleibt darum sichtbar ausgeblendet, aber weiter fangend
  //    liegen und geht erst danach.
  const closeSheet = (geist) => {
    const nodes = document.querySelectorAll("#" + SHEET_ID);
    if (geist && nodes.length) letztesZu = performance.now();
    spurWeg();
    document.removeEventListener("keydown", onSheetKey, true);
    for (const n of nodes) {
      if (n.dataset.zu) continue;                 // blendet schon aus
      const a = document.activeElement;
      if (a && a !== document.body && n.contains(a) && a.blur) {
        try { a.blur(); } catch (e) { /* Fokus ist Beiwerk, nie ein Grund zu scheitern */ }
      }
      n.dataset.zu = String(Date.now());
      n.__getan = 1;                              // nimmt selbst nichts mehr an
      n.classList.add("zu");
      setTimeout(() => { try { n.remove(); } catch (e) { /* schon weg */ } }, SCHILD_MS);
    }
  };

  // Sicherheitsnetz: im Hintergrund friert das Telefon Zeitgeber ein. Ein
  // Schild, dessen Zeitgeber nie feuert, wuerde alles abfangen - genau die
  // Art unsichtbares Overlay, hinter dem man den Fehler ewig sucht.
  const schildeAufraeumen = () => {
    const jetzt = Date.now();
    for (const n of document.querySelectorAll("#" + SHEET_ID + "[data-zu]")) {
      if (jetzt - Number(n.dataset.zu) > SCHILD_MS + 1000) n.remove();
    }
  };
  setInterval(schildeAufraeumen, 2000);
  document.addEventListener("visibilitychange", schildeAufraeumen);

  function onSheetKey(ev) {
    // Nach Escape gibt es keinen nachlaufenden Klick - also auch keinen Grund,
    // die Seite 350 ms lang abzuschirmen. Sofort weg.
    if (ev.key === "Escape") { ev.stopPropagation(); entferneBlaetter(); }
  }

  // Fokus ist eine Tastatur-Hilfe. Auf dem Telefon bringt er nichts, kann die
  // Seite verspringen lassen - und ist die halbe Miete des Fehlers oben.
  const zeigerGeraet = (() => {
    try { return window.matchMedia("(hover: hover) and (pointer: fine)").matches; }
    catch (e) { return false; }
  })();

  // Der Klickwaechter EINES Overlays - geteilt vom Ratblatt und vom grossen
  // Streifen, damit es nicht zwei Fassungen gibt, die auseinanderlaufen.
  //
  // Auch hier zaehlt der Zeiger, nicht der Klick: der Hintergrund ist ein
  // schlichtes div, und dafuer erzeugt WebKit nicht verlaesslich einen Klick.
  // `getan` sorgt dafuer, dass ein nachlaufender Klick nichts doppelt macht.
  const blattWirken = (wrap) => (ev) => {
    if (wrap.__getan) return;
    // 🔴 Geisterklick: das Blatt geht bei `pointerup` auf, und der Klick, den
    //    der Browser aus derselben Beruehrung NACHTRAEGLICH erzeugt, faellt
    //    dann schon auf den frisch entstandenen Hintergrund - der schliesst
    //    es im selben Wimpernschlag wieder. Ergebnis: es blitzt nur kurz auf.
    //    Gemessen im Ereignisprotokoll: pointerup [ZEILE] -> click [DIV].
    if (performance.now() - wrap.__geboren < GEIST_MS) return;
    const t = ev.target;
    const b = t && t.closest ? t.closest("button") : null;
    if (!b) {
      // Nur der Hintergrund schliesst - ein Tippen auf den Inhalt nicht.
      if (t === wrap || (t && t.id === SHEET_ID)) { wrap.__getan = 1; closeSheet(true); }
      return;
    }
    wrap.__getan = 1;
    if (b.dataset.close) { closeSheet(true); return; }
    if (b.dataset.mi) { closeSheet(true); openMoreInfo(b.dataset.mi); return; }
    if (b.dataset.go) { closeSheet(true); navigateTo(b.dataset.go); }
  };

  const openSheet = (d, mitFokus) => {
    entferneBlaetter();
    const W = worte();
    const tone = d.c || "#89b4fa";
    const wrap = document.createElement("div");
    wrap.id = SHEET_ID;
    wrap.innerHTML =
      `<style>${SHEET_CSS}</style>` +
      `<div class="sheet" role="dialog" aria-modal="true" style="--tone:${escHtml(tone)}">` +
        `<div class="hd">` +
          (d.i ? `<ha-icon icon="${escHtml(d.i)}" style="color:${escHtml(tone)}"></ha-icon>` : "") +
          `<div class="txt"><h2>${escHtml(d.t || "")}</h2>` +
          (d.s ? `<p class="sub">${escHtml(d.s)}</p>` : "") + `</div>` +
          `<button class="x" data-close="1" aria-label="${escHtml(W.zu)}">✕</button>` +
        `</div>` +
        (d.w ? `<p class="why">${escHtml(d.w)}</p>` : "") +
        (Array.isArray(d.plots) && d.plots.length
          ? `<div class="fixh">${escHtml(W.verlauf)}</div>` +
            d.plots.map((p) => {
              const rows = (p.d || []).filter((v) => typeof v === "number");
              if (rows.length < 2) return "";
              const jetzt = rows[rows.length - 1];
              const lo = Math.min(...rows), hi = Math.max(...rows);
              const nk = (v) => (Math.abs(v) >= 100 ? v.toFixed(0) : v.toFixed(1));
              return `<div class="pl"><div class="plh"><span>${escHtml(p.n || "")}</span>` +
                     `<b style="color:${escHtml(p.c || tone)}">${escHtml(nk(jetzt))} ${escHtml(p.u || "")}</b></div>` +
                     auroraSpark(rows, p.c || tone, { h: 26, floor: p.floor }) +
                     `<div class="plf"><span>min ${escHtml(nk(lo))}</span>` +
                     `<span>max ${escHtml(nk(hi))}</span></div></div>`;
            }).join("")
          : "") +
        (Array.isArray(d.kv) && d.kv.length
          ? `<div class="fixh">${escHtml(W.werte)}</div><dl class="kv">` +
            d.kv.map((r) => `<dt>${escHtml(r[0])}</dt><dd>${escHtml(r[1])}</dd>`).join("") +
            `</dl>`
          : "") +
        (Array.isArray(d.f) && d.f.length
          ? `<div class="fixh">${escHtml(W.tun)}</div><ol>` +
            d.f.map((x) => `<li>${escHtml(x)}</li>`).join("") + `</ol>`
          : "") +
        `<div class="btns">` +
          (d.n ? `<button class="go" data-go="${escHtml(d.n)}">${escHtml(d.nl || W.hin)}</button>` : "") +
          (d.e ? `<button data-mi="${escHtml(d.e)}">${escHtml(W.geraet)}</button>` : "") +
          `<button data-close="1">${escHtml(W.zu)}</button>` +
        `</div>` +
      `</div>`;

    const wirken = blattWirken(wrap);
    wrap.addEventListener("pointerup", wirken);
    wrap.addEventListener("click", wirken);

    wrap.__geboren = performance.now();
    document.body.appendChild(wrap);
    document.addEventListener("keydown", onSheetKey, true);
    if (mitFokus || zeigerGeraet) {
      const first = wrap.querySelector("button.go") || wrap.querySelector("button.x");
      if (first) first.focus();
    }
  };

  // ── Lichtspur: der 24-Stunden-Farbstreifen ───────────────────────────────
  // Ein Streifen ist ein reines Bild. In einem <img> laeuft nichts: kein
  // Skript, kein <title>, kein Hover — und weil der Balken mit
  // preserveAspectRatio="none" auf die Kartenbreite gezogen wird, darf auch
  // kein Text darin stehen. Uhrzeit unter dem Zeiger und Vergroessern muessen
  // deshalb von AUSSEN kommen. Beides haengt an einer Markierung:
  //
  //     data-aurora-spur="<dateiname ohne .svg>"
  //     data-spur-name="<Anzeigename>"  data-spur-entity="<entity_id>"
  //
  // 🔴 Die Uhrzeit wird NICHT aus Date.now() geraten. Ein Streifen zeigt das
  //    Fenster [Zeichenzeit − 24 h, Zeichenzeit]; gezeichnet wird alle 60 s,
  //    und im zweiten Haus liegen zwischen Zeichnen und Ankommen noch bis zu
  //    zwei Minuten Versand. Wer "jetzt" an den rechten Rand schreibt, liegt
  //    dort um Minuten daneben. Der rechte Rand steht darum IM Bild
  //    (data-jetzt) und in lichtspur.json. Fehlt beides, zeigt die Anzeige
  //    GAR KEINE Uhrzeit — lieber nichts als eine erfundene. Das ist dieselbe
  //    Linie, auf der der Streifen selbst die Zeit vor seiner ersten
  //    Stuetzstelle schwarz laesst.
  const SPUR_ORT = "/local/lichtspur/";
  const SPUR_TIP = "aurora-spur-tip";
  const SPUR_FENSTER = 24 * 3600 * 1000;          // nur der Rueckfall

  // Ein gemeinsamer Stand fuer alle Streifen: sie werden in EINEM Durchgang
  // gezeichnet, also haben sie auch denselben rechten Rand. Ein Abruf, nicht
  // einer je Karte — und hoechstens alle 30 s einer.
  //
  // `werte.json` bringt neben dem Fenster auch die Stuetzstellen je Lampe mit.
  // `lichtspur.json` ist der Rueckfall: aelter, ohne Werte, aber mit dem
  // Fenster — dann steht die Uhrzeit da und sonst nichts.
  const spurStand = { wert: null, geholt: 0, laeuft: false };
  const spurVersuch = (list) => {
    if (!list.length) return Promise.resolve();
    const datei = list[0];
    return fetch(SPUR_ORT + datei, { cache: "no-store" })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => {
        if (!j || !j.jetzt) return spurVersuch(list.slice(1));
        spurStand.wert = { t: j.jetzt * 1000, f: (j.fenster_s || 86400) * 1000,
                           l: j.lampen || null };
      })
      .catch(() => spurVersuch(list.slice(1)));
  };
  const spurFenster = () => {
    if (!spurStand.laeuft &&
        (!spurStand.wert || performance.now() - spurStand.geholt > 30000)) {
      spurStand.laeuft = true;
      spurVersuch(["werte.json", "lichtspur.json"])
        .catch(() => { /* kein Stand = keine Uhrzeit, kein Fehler im Bild */ })
        .then(() => { spurStand.laeuft = false; spurStand.geholt = performance.now(); });
    }
    return spurStand.wert;
  };

  // Die Stuetzstelle, die zum Zeitpunkt t GILT — die letzte mit ts <= t; eine
  // Stuetzstelle gilt bis zur naechsten.
  //   undefined = fuer diese Lampe liegen gar keine Werte vor
  //   null      = t liegt VOR der ersten Aufzeichnung (der schwarze Teil)
  const spurPunkt = (slug, t) => {
    const w = spurStand.wert;
    const p = w && w.l && w.l[slug];
    if (!p || !p.length) return undefined;
    const s = t / 1000;
    if (s < p[0][0]) return null;
    let lo = 0, hi = p.length - 1;
    while (lo < hi) {
      const m = (lo + hi + 1) >> 1;
      if (p[m][0] <= s) lo = m; else hi = m - 1;
    }
    return p[lo];
  };

  // 🔴 Dieselbe Lesart wie die Beschriftung der Karte (Vorlage
  //    `aurora_lichtspur`): Prozent, dann Kelvin, sonst Farbton/Saettigung.
  //    Zwei Anzeigen derselben Lampe duerfen nicht verschieden rechnen.
  const spurText = (p) => {
    const W = worte();
    if (p === undefined) return null;
    if (p === null) return { t: W.keineaufz, leise: true };
    if (p[1] !== "on") return { t: p[1] === "off" ? W.aus : p[1], leise: true };
    const teile = [];
    if (p[2] != null) teile.push(Math.round(p[2] / 2.55) + " %");
    if (p[3]) teile.push(p[3] + " K");
    else if (p[4] != null) teile.push(Math.round(p[4]) + "° / " + Math.round(p[5]) + " %");
    // Der Farbtupfer zeigt die REINE Lichtfarbe. Der Streifen daneben zeigt
    // sie abgedunkelt — die Helligkeit steht ja als Zahl dabei.
    const c = /^[0-9a-f]{6}$/i.test(String(p[6] || "")) ? "#" + p[6] : null;
    return { t: teile.length ? teile.join(" · ") : W.an, c: c };
  };

  const zwei = (n) => (n < 10 ? "0" : "") + n;
  const spurUhr = (ms) => {
    const d = new Date(ms);
    return zwei(d.getHours()) + ":" + zwei(d.getMinutes());
  };
  const tagAnfang = (d) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();
  const spurTag = (ms) => {
    const W = worte();
    const tage = Math.round((tagAnfang(new Date()) - tagAnfang(new Date(ms))) / 86400000);
    if (tage <= 0) return W.heute;
    if (tage === 1) return W.gestern;
    try { return new Date(ms).toLocaleDateString(); } catch (e) { return ""; }
  };

  // Die Anzeige unter dem Zeiger haengt in <body>, nicht in der Karte: eine
  // button-card zeichnet sich bei jeder Aenderung ihrer Entitaet neu und
  // risse alles mit, was in ihr liegt — dieselbe Begruendung wie beim Blatt.
  const SPUR_TIP_CSS = `
    #${SPUR_TIP}{position:fixed;inset:0;z-index:10000;pointer-events:none;
      font-family:var(--primary-font-family,system-ui,-apple-system,"Segoe UI",
        Roboto,"Helvetica Neue",Arial,sans-serif)}
    /* 🔴 Heller Kern zwischen zwei dunklen Flanken. Eine einzelne helle Linie
       verschwindet auf dem cremeweissen Abschnitt einer hellen Lampe, eine
       einzelne dunkle im fast schwarzen „keine Aufzeichnung". Das Paar traegt
       ueber den ganzen Streifen. (Am Bild gefunden, nicht im Quelltext.) */
    #${SPUR_TIP} .li{position:absolute;width:1px;background:#f5e0dc;
      box-shadow:-1px 0 0 0 rgba(17,17,27,.92),1px 0 0 0 rgba(17,17,27,.92)}
    #${SPUR_TIP} .et{position:absolute;white-space:nowrap;background:#11111b;
      color:#cdd6f4;border:1px solid rgba(205,214,244,.24);border-radius:8px;
      padding:4px 9px;font-size:11px;line-height:1.35;text-align:center;
      font-variant-numeric:tabular-nums;
      box-shadow:0 6px 18px rgba(0,0,0,.45)}
    #${SPUR_TIP} .et .z{display:block}
    #${SPUR_TIP} .et .z b{color:#f9e2af;font-weight:600;letter-spacing:.02em}
    #${SPUR_TIP} .et .z i{font-style:normal;color:#9399b2;margin-left:6px}
    #${SPUR_TIP} .et .w{display:block;margin-top:1px;font-size:10px;
      color:#a6adc8}
    #${SPUR_TIP} .et .w.leise{color:#7f849c}
    /* Der Farbtupfer bekommt aussen einen hellen und innen einen dunklen
       Rand — sonst verschwindet ein fast schwarzer Ton im Kasten und ein
       cremeweisser an seinem Rand. */
    #${SPUR_TIP} .et .pk{display:inline-block;width:8px;height:8px;
      border-radius:2px;margin-right:6px;vertical-align:-1px;
      border:1px solid rgba(17,17,27,.75);
      box-shadow:0 0 0 1px rgba(205,214,244,.3)}
  `;

  let spurTipEl = null;
  const spurTipHolen = () => {
    if (spurTipEl && spurTipEl.isConnected) return spurTipEl;
    spurTipEl = document.createElement("div");
    spurTipEl.id = SPUR_TIP;
    // Sichtbarkeit ueber den Stilwert am Element, nicht ueber [hidden]: eine
    // Regel mit #id schlaegt das Attribut, und dann haengt eine Anzeige da,
    // die niemand mehr wegbekommt.
    spurTipEl.style.display = "none";
    spurTipEl.innerHTML = "<style>" + SPUR_TIP_CSS + "</style>" +
      '<div class="li"></div><div class="et"></div>';
    document.body.appendChild(spurTipEl);
    return spurTipEl;
  };
  const spurWeg = () => { if (spurTipEl) spurTipEl.style.display = "none"; };

  const spurZeigen = (el, x) => {
    const r = el.getBoundingClientRect();
    if (!r.width || !r.height) return spurWeg();
    const meta = spurFenster();
    // Das grosse Bild bringt sein Fenster selbst mit (es hat das SVG gelesen);
    // die kleine Karte nimmt den gemeinsamen Stand.
    const t1 = Number(el.dataset.spurT) || (meta && meta.t) || 0;
    const fen = Number(el.dataset.spurF) || (meta && meta.f) || SPUR_FENSTER;
    if (!t1) return spurWeg();
    const xk = Math.max(r.left, Math.min(r.right, x));
    const t = t1 - (1 - (xk - r.left) / r.width) * fen;
    const tip = spurTipHolen();
    const li = tip.querySelector(".li");
    const et = tip.querySelector(".et");
    li.style.left = xk + "px";
    li.style.top = (r.top - 4) + "px";
    li.style.height = (r.height + 8) + "px";
    const wert = spurText(spurPunkt(el.dataset.auroraSpur, t));
    et.innerHTML =
      '<span class="z"><b>' + escHtml(spurUhr(t)) + '</b><i>' +
      escHtml(spurTag(t)) + "</i></span>" +
      (wert
        ? '<span class="w' + (wert.leise ? " leise" : "") + '">' +
          (wert.c ? '<span class="pk" style="background:' + wert.c + '"></span>' : "") +
          escHtml(wert.t) + "</span>"
        : "");
    // Ueber dem Streifen — ausser er klebt schon am oberen Rand. Mit der
    // zweiten Zeile braucht die Anzeige mehr Platz als vorher.
    const oben = r.top > 46;
    et.style.top = (oben ? r.top - 7 : r.bottom + 7) + "px";
    et.style.transform = oben ? "translate(-50%,-100%)" : "translate(-50%,0)";
    et.style.left = Math.max(48, Math.min(window.innerWidth - 48, xk)) + "px";
    tip.style.display = "block";
  };

  // Dieselbe Technik wie bei den antippbaren Zeilen: Capture-Phase und
  // composedPath, sonst bleibt der Streifen im Schatten-DOM der Karte unsichtbar.
  const spurIn = (ev) => {
    const path = ev.composedPath ? ev.composedPath() : [];
    for (const el of path) {
      if (el && el.dataset && el.dataset.auroraSpur) return el;
      if (el === document) break;
    }
    return null;
  };

  document.addEventListener("pointermove", (ev) => {
    const el = spurIn(ev);
    if (!el) return spurWeg();
    // 🔴 Ein Finger faehrt nicht "darueber". Auf der Karte waere jedes
    //    Wischen ein Aufblitzen der Anzeige; im grossen Bild ist das Ziehen
    //    dagegen die ausdrueckliche Geste, dort zaehlt sie.
    if (ev.pointerType === "touch" && !(el.closest && el.closest("#" + SHEET_ID))) {
      return spurWeg();
    }
    spurZeigen(el, ev.clientX);
  }, true);
  document.addEventListener("pointerleave", spurWeg, true);
  document.addEventListener("pointercancel", spurWeg, true);
  document.addEventListener("pointerup", (ev) => {
    if (ev.pointerType === "touch") spurWeg();
  }, true);
  // Beim Scrollen wandert der Streifen unter der Anzeige weg — dann stimmt sie
  // nicht mehr und muss verschwinden, nicht nachziehen.
  document.addEventListener("scroll", spurWeg, true);
  window.addEventListener("resize", spurWeg);
  window.addEventListener("blur", spurWeg);
  document.addEventListener("visibilitychange", spurWeg);

  // ── Das grosse Bild ──────────────────────────────────────────────────────
  // Es benutzt dieselbe Kennung wie das Detailblatt (SHEET_ID). Damit gelten
  // ohne eine Zeile Zusatz: Escape, der Schild gegen den nachlaufenden Klick,
  // das Aufraeumen eingefrorener Overlays und die Sperre gegen doppeltes
  // Oeffnen. Ein zweites Overlay-Konzept waere eine zweite Baustelle.
  const SPUR_BLATT_CSS = `
    #${SHEET_ID} .sheet.spur{width:min(1080px,100%)}
    #${SHEET_ID} .spurbild{height:132px;margin-top:14px;border-radius:10px;
      overflow:hidden;background:#0b0b12;cursor:crosshair;
      border:1px solid rgba(147,153,178,.22);
      box-shadow:inset 0 0 0 1px rgba(0,0,0,.35);
      touch-action:pan-y}
    #${SHEET_ID} .spurbild svg{display:block;width:100%;height:100%}
    #${SHEET_ID} .spurachse{position:relative;height:15px;margin-top:7px;
      font-family:ui-monospace,'SF Mono',Menlo,monospace;font-size:10px;
      letter-spacing:.04em;color:#7f849c}
    #${SHEET_ID} .spurachse .tk{position:absolute;top:0;
      transform:translateX(-50%);white-space:nowrap}
    #${SHEET_ID} .spurachse .tk.mn{color:#cba6f7;font-weight:600}
    #${SHEET_ID} .spurachse .tk.li{transform:none;left:0}
    #${SHEET_ID} .spurachse .tk.re{transform:translateX(-100%)}
    #${SHEET_ID} .spurachse .kein{position:static;transform:none;color:#f38ba8}
    #${SHEET_ID} .spurfuss{display:flex;justify-content:space-between;gap:12px;
      margin-top:11px;font-size:.72rem;color:#7f849c}
    #${SHEET_ID} .spurleg{margin-top:9px;font-size:.78rem;line-height:1.5;
      color:#9399b2}
    @media (hover:none){#${SHEET_ID} .spurfuss .hin{display:none}}
    @media (max-width:700px){
      #${SHEET_ID} .spurbild{height:104px;margin-top:11px}
      #${SHEET_ID} .spurfuss{flex-direction:column;gap:2px}
      #${SHEET_ID} .spurleg{font-size:.74rem}}
  `;

  // Die Achse traegt jetzt ECHTE Uhrzeiten, keine "vor 18 h" mehr — das geht
  // erst, seit das Fenster genau bekannt ist. Gerechnet wird ueber Date, nicht
  // ueber Millisekunden-Arithmetik: an einem Zeitumstellungstag ist ein Tag
  // nicht 24 h lang, und dann saessen die Marken daneben.
  const spurAchse = (t0, t1, breit) => {
    const schritt = breit < 620 ? 6 : 3;
    const d = new Date(t0);
    d.setMinutes(0, 0, 0);
    if (d.getTime() < t0) d.setHours(d.getHours() + 1);
    let schutz = 0;
    while (d.getHours() % schritt !== 0 && schutz++ < 24) d.setHours(d.getHours() + 1);
    const spanne = t1 - t0;
    const aus = [];
    while (d.getTime() <= t1 && aus.length < 32) {
      const p = ((d.getTime() - t0) / spanne) * 100;
      const rand = p < 3 ? " li" : (p > 97 ? " re" : "");
      aus.push('<span class="tk' + (d.getHours() === 0 ? " mn" : "") + rand +
               '" style="left:' + p.toFixed(3) + '%">' + zwei(d.getHours()) + ":00</span>");
      d.setHours(d.getHours() + schritt);
    }
    return aus.join("");
  };

  const spurLaden = (wrap, slug) => {
    const bild = wrap.querySelector(".spurbild");
    const achse = wrap.querySelector(".spurachse");
    const stand = wrap.querySelector(".spurstand");
    const W = worte();
    fetch(SPUR_ORT + slug + ".svg?m=" + Math.floor(Date.now() / 60000),
          { cache: "no-store" })
      .then((r) => (r.ok ? r.text() : null))
      .then((txt) => {
        if (!bild.isConnected) return;
        // Eigene Datei, eigener Ursprung — trotzdem nur einbauen, was wie der
        // erwartete Balken aussieht.
        if (!txt || txt.slice(0, 200).indexOf("<svg") < 0 || txt.indexOf("<script") >= 0) {
          achse.innerHTML = '<span class="kein">' + escHtml(W.keinbild) + "</span>";
          return;
        }
        const mj = /data-jetzt="(\d+)"/.exec(txt);
        const mf = /data-fenster="(\d+)"/.exec(txt);
        const meta = spurFenster();
        const t1 = mj ? Number(mj[1]) * 1000 : (meta && meta.t) || 0;
        const fen = mf ? Number(mf[1]) * 1000 : (meta && meta.f) || SPUR_FENSTER;
        bild.innerHTML = txt;
        if (!t1) {
          achse.innerHTML = '<span class="kein">' + escHtml(W.keinfenster) + "</span>";
          return;
        }
        bild.dataset.spurT = String(t1);
        bild.dataset.spurF = String(fen);
        achse.innerHTML = spurAchse(t1 - fen, t1,
                                    bild.getBoundingClientRect().width || 900);
        if (stand) stand.textContent = W.gezeichnet + " " + spurUhr(t1);
      })
      .catch(() => {
        if (bild.isConnected) {
          achse.innerHTML = '<span class="kein">' + escHtml(W.keinbild) + "</span>";
        }
      });
  };

  const openSpur = (el) => {
    if (document.getElementById(SHEET_ID)) return false;
    if (performance.now() - letztesZu < GEIST_MS) return false;
    const slug = el.dataset.auroraSpur;
    if (!slug || !/^[a-z0-9_-]+$/i.test(slug)) return false;
    const name = el.dataset.spurName || slug;
    const ent = el.dataset.spurEntity || "";
    const W = worte();
    const wrap = document.createElement("div");
    wrap.id = SHEET_ID;
    wrap.innerHTML =
      "<style>" + SHEET_CSS + SPUR_BLATT_CSS + "</style>" +
      '<div class="sheet spur" role="dialog" aria-modal="true" style="--tone:#cba6f7">' +
        '<div class="hd">' +
          '<ha-icon icon="mdi:gradient-horizontal" style="color:#cba6f7"></ha-icon>' +
          '<div class="txt"><h2>' + escHtml(name) + "</h2>" +
          '<p class="sub">' + escHtml(W.spur24) + "</p></div>" +
          '<button class="x" data-close="1" aria-label="' + escHtml(W.zu) + '">✕</button>' +
        "</div>" +
        '<div class="spurbild" data-aurora-spur="' + escHtml(slug) + '"' +
        ' data-spur-name="' + escHtml(name) + '"></div>' +
        '<div class="spurachse"></div>' +
        '<div class="spurfuss"><span class="spurstand"></span>' +
        '<span class="hin">' + escHtml(W.spurhin) + "</span></div>" +
        '<p class="spurleg">' + escHtml(W.spurleg) + "</p>" +
        '<div class="btns">' +
          (ent ? '<button data-mi="' + escHtml(ent) + '">' + escHtml(W.geraet) + "</button>" : "") +
          '<button data-close="1">' + escHtml(W.zu) + "</button>" +
        "</div>" +
      "</div>";

    const wirken = blattWirken(wrap);
    wrap.addEventListener("pointerup", wirken);
    wrap.addEventListener("click", wirken);
    wrap.__geboren = performance.now();
    document.body.appendChild(wrap);
    document.addEventListener("keydown", onSheetKey, true);
    if (zeigerGeraet) {
      const first = wrap.querySelector("button.x");
      if (first) first.focus();
    }
    spurLaden(wrap, slug);
    return true;
  };

  // Capture-Phase + composedPath: die markierte Zeile liegt im Schatten-DOM
  // der Karte, wo ein gewoehnlicher Horcher am document sie nie zu sehen bekommt.
  const markedIn = (ev) => {
    const path = ev.composedPath ? ev.composedPath() : [];
    for (const el of path) {
      if (el && el.dataset &&
          (el.dataset.auroraDetail || el.dataset.auroraNav || el.dataset.auroraSpur)) return el;
      if (el === document) break;
    }
    return null;
  };

  // EIN Eingang fuer alle Wege (Zeiger, Klick, Tastatur, `onclick`-Attribut).
  // Liegt schon ein Blatt oben, passiert nichts - so kann derselbe Tipp nicht
  // ueber zwei Wege doppelt oeffnen.
  const openFrom = (el, mitFokus) => {
    if (document.getElementById(SHEET_ID)) return false;
    // Gerade erst zugemacht? Dann ist das hier der Geisterklick derselben
    // Beruehrung und kein neuer Wunsch.
    if (performance.now() - letztesZu < GEIST_MS) return false;
    let payload;
    try {
      payload = JSON.parse(el.dataset.auroraDetail);
    } catch (e) {
      // 🔴 Ein stiller catch macht aus einem Fehler ein Nichts-passiert.
      console.warn("[aurora] Detail-Nutzlast unlesbar:", e, el.dataset.auroraDetail);
      return false;
    }
    openSheet(payload, mitFokus);
    return true;
  };

  // Zwei Markierungen, ein Weg: `data-aurora-nav` springt, `data-aurora-detail`
  // klappt auf. Alles andere - Zeigerkette, Geisterklick-Sperre, Tastatur -
  // gilt fuer beide gleich.
  let letzteNav = 0;
  const actOn = (el, mitFokus) => {
    const ziel = el.dataset.auroraNav;
    if (ziel) {
      // Derselbe Tipp darf nicht zweimal in die Geschichte schreiben.
      if (performance.now() - letzteNav < GEIST_MS) return false;
      letzteNav = performance.now();
      closeSheet();
      navigateTo(ziel);
      return true;
    }
    if (el.dataset.auroraSpur) return openSpur(el);
    return openFrom(el, mitFokus);
  };

  // ── Antippen ueber die Zeigerkette, nicht ueber den Klick ────────────────
  // WebKit erzeugt einen `click` nur fuer Elemente, die es fuer anklickbar
  // haelt - und selbst mit `onclick` blieb es auf dem iPhone beim ersten Mal.
  // Darum werten wir pointerdown/pointerup selbst aus. Ein Tippen ist kurz und
  // bleibt fast auf der Stelle; alles andere ist Wischen und wird verworfen -
  // sonst oeffnet jedes Scrollen, das auf einer Zeile beginnt, das Blatt.
  const TAP_SLOP = 12;     // px
  const TAP_MS = 900;      // laenger ist Halten
  const tip = { s: null, weg: 0 };

  const tipAn = (el, x, y) => { tip.s = { el, x, y, t: Date.now() }; tip.weg = 0; };
  const tipZieht = (x, y) => {
    if (!tip.s) return;
    tip.weg = Math.max(tip.weg, Math.abs(x - tip.s.x), Math.abs(y - tip.s.y));
  };
  const tipAus = (ev) => {
    const s = tip.s;
    if (!s || markedIn(ev) !== s.el) return;
    tip.s = null;
    if (Date.now() - s.t > TAP_MS) return;     // gehalten, kein Tippen
    if (tip.weg > TAP_SLOP) return;            // gewischt, also gescrollt
    ev.stopPropagation();
    actOn(s.el, false);
  };

  document.addEventListener("pointerdown", (ev) => {
    const el = markedIn(ev);
    if (el) tipAn(el, ev.clientX, ev.clientY); else tip.s = null;
  }, true);
  document.addEventListener("pointermove", (ev) => tipZieht(ev.clientX, ev.clientY), true);
  document.addEventListener("pointerup", tipAus, true);
  // 🔴 `pointercancel` NICHT als Abbruch werten: der Browser schickt es, sobald
  //    er sich das Scrollen offenhaelt - bei einem gewoehnlichen Tippen auf eine
  //    Zeile ohne `touch-action: manipulation` also fast immer. Wer hier den
  //    Merker loescht, hat einen Knopf gebaut, der nie ausloest (gemessen).
  //    Die Beruehrungsereignisse laufen weiter und entscheiden; gewischt wird
  //    ueber die Strecke aussortiert, nicht ueber den Abbruch.
  document.addEventListener("touchstart", (ev) => {
    const el = markedIn(ev);
    const t = ev.touches && ev.touches[0];
    if (el && t) tipAn(el, t.clientX, t.clientY);
  }, true);
  document.addEventListener("touchmove", (ev) => {
    const t = ev.touches && ev.touches[0];
    if (t) tipZieht(t.clientX, t.clientY);
  }, true);
  document.addEventListener("touchend", tipAus, true);
  document.addEventListener("touchcancel", () => { tip.s = null; }, true);

  // Der Klick bleibt als zweiter Weg stehen (Maus, Tastatur-Enter, aeltere
  // Browser ohne Zeigerereignisse). `openFrom` verhindert das Doppelte.
  const handleDetail = (ev, mitFokus) => {
    const hit = markedIn(ev);
    if (!hit) return;
    ev.stopPropagation();
    ev.preventDefault();
    actOn(hit, mitFokus);
  };
  document.addEventListener("click", (ev) => handleDetail(ev, false), true);
  // Die Zeilen tragen role="button", also muessen Enter und Leertaste wirken -
  // sonst verspricht die Beschriftung etwas, das die Tastatur nicht einloest.
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== "Enter" && ev.key !== " " && ev.key !== "Spacebar") return;
    if (!markedIn(ev)) return;
    handleDetail(ev, true);
  }, true);

  // Oeffentlicher Eingang fuer das `onclick`-Attribut an der Zeile. Das
  // Attribut bleibt: es ist fuer WebKit das Signal "dieses Element ist
  // anklickbar" und sorgt fuer die Tipp-Rueckmeldung.
  window.auroraDetail = (elOrData) => {
    try {
      if (elOrData && elOrData.dataset &&
          (elOrData.dataset.auroraDetail || elOrData.dataset.auroraNav ||
           elOrData.dataset.auroraSpur)) {
        actOn(elOrData, false);
        return;
      }
      if (elOrData && typeof elOrData === "object" &&
          !document.getElementById(SHEET_ID)) openSheet(elOrData, false);
    } catch (e) {
      console.warn("[aurora] Detailblatt liess sich nicht oeffnen:", e);
    }
  };

  // Eigener Name fuer den Sprung - im Kartentext liest sich `auroraNav`
  // richtiger als `auroraDetail`, es ist aber derselbe Eingang.
  window.auroraNav = (el) => window.auroraDetail(el);

  // Eigener Name fuer den Streifen. Das onclick-Attribut an der Karte bleibt:
  // fuer WebKit ist es das Signal "dieses Element ist anklickbar" — ohne das
  // kommt auf dem iPhone beim ersten Mal nichts an.
  window.auroraSpur = (el) => window.auroraDetail(el);


  // ── Kachel -> Blatt (Anwesend, Medien) ───────────────────────────────────
  // Die Uebersichts-Kacheln springen alle auf eine Ansicht - ausser zwei, fuer
  // die es keine eigene Ansicht gibt (wer ist zu Hause, was laeuft). Die
  // bekommen dasselbe Antippen wie die anderen (button-card: Zeiger, Enter,
  // Leertaste, Welle), nur mit `action: fire-dom-event`: HA schickt dann ein
  // `ll-custom` mit der Aktion, und wir antworten mit dem Blatt. Die Liste
  // wird erst beim Tippen gebaut, die Karte rechnet dafuer nichts vor.
  let letzteTaste = 0;
  document.addEventListener("keydown", () => { letzteTaste = Date.now(); }, true);

  const ago = (iso, W) => {
    const t = Date.parse(iso);
    if (!isFinite(t)) return "";
    const m = Math.max(0, Math.round((Date.now() - t) / 60000));
    if (m < 60) return W.pseit + " " + Math.max(1, m) + " " + W.min;
    const h = Math.floor(m / 60);
    if (h < 48) return W.pseit + " " + h + " " + W.std + (m % 60 ? " " + (m % 60) + " " + W.min : "");
    return W.pseit + " " + Math.floor(h / 24) + " " + W.tage;
  };
  const haStates = () => {
    try {
      const root = document.querySelector("home-assistant");
      return (root && root.hass && root.hass.states) || null;
    } catch (e) { return null; }
  };
  const fname = (st) => (st.attributes && st.attributes.friendly_name) || st.entity_id;

  const kachelBlatt = (art) => {
    const S = haStates();
    if (!S) return null;
    const W = worte();
    const all = Object.keys(S).map((k) => S[k]);
    if (art === "persons") {
      const ps = all.filter((s) => s.entity_id.indexOf("person.") === 0)
        .sort((a, b) => (b.state === "home") - (a.state === "home") ||
                        fname(a).localeCompare(fname(b)));
      const heim = ps.filter((s) => s.state === "home");
      return {
        i: "mdi:account-group", c: "#a6e3a1",
        t: ps.length ? heim.length + " " + W.pvon + " " + ps.length + " " + W.pkopf : W.ppers,
        s: heim.length ? heim.map(fname).join(" · ") : (ps.length ? W.pniemand : ""),
        kv: ps.map((s) => {
          const wo = s.state === "home" ? W.pzh : s.state === "not_home" ? W.pweg
            : (s.state === "unknown" || s.state === "unavailable") ? "?" : s.state;
          const seit = (s.state === "home" || s.state === "not_home") ? ago(s.last_changed, W) : "";
          return [fname(s), wo + (seit ? " · " + seit : "")];
        }),
        e: heim.length ? heim[0].entity_id : (ps[0] && ps[0].entity_id),
      };
    }
    if (art === "media") {
      const rang = { playing: 0, paused: 1, buffering: 1, idle: 2, on: 2 };
      const ms = all.filter((s) => s.entity_id.indexOf("media_player.") === 0 &&
                                   rang[s.state] !== undefined)
        .sort((a, b) => rang[a.state] - rang[b.state] || fname(a).localeCompare(fname(b)));
      const spielt = ms.filter((s) => s.state === "playing");
      const titel = (s) => {
        const a = s.attributes || {};
        return [a.media_artist || a.media_series_title, a.media_title].filter(Boolean).join(" – ");
      };
      return {
        i: "mdi:music", c: "#cba6f7",
        t: spielt.length ? spielt.length + " " + W.mlaeuft : W.mnix,
        s: spielt.length ? spielt.map(fname).join(" · ") : "",
        w: ms.length ? "" : W.mnixw,
        kv: ms.map((s) => [fname(s), (s.state === "playing" ? (titel(s) || W.mspielt)
          : s.state === "paused" || s.state === "buffering" ? W.mpause : W.mbereit)]),
        e: (spielt[0] || ms[0] || {}).entity_id,
      };
    }
    return null;
  };

  // Space presses a focused tile as well (Enter is button-card's own).
  document.addEventListener("keydown", (ev) => {
    if (ev.key !== " " && ev.key !== "Spacebar") return;
    const c = ev.composedPath && ev.composedPath()[0];
    if (!c || !c.dataset || !c.dataset.auroraTap) return;
    ev.preventDefault();
    c.dispatchEvent(new KeyboardEvent("keyup", { key: "Enter", code: "Enter", bubbles: true, composed: true }));
  }, true);

  window.addEventListener("ll-custom", (ev) => {
    const art = ev && ev.detail && ev.detail.aurora_sheet;
    if (!art) return;
    try {
      // Dieselbe Sperre wie beim Blatt der Zeilen: ein Tipp, ein Blatt.
      if (document.getElementById(SHEET_ID)) return;
      if (performance.now() - letztesZu < GEIST_MS) return;
      const d = kachelBlatt(art);
      if (d) openSheet(d, Date.now() - letzteTaste < 600);
    } catch (e) {
      console.warn("[aurora] Kachelblatt liess sich nicht oeffnen:", e);
    }
  });

  // ── Quiet update hint ──────────────────────────────────────────────────
  // The helper arrives by HACS, the dashboard YAML and the theme by hand: this
  // tells you that a newer release exists, nothing more. One request at most
  // every 12 h (If-None-Match, a 304 is free), one small pill, no popup. Off:
  // input_boolean.aurora_update_check = off, or theme variable
  // `aurora-update-check: 0`. `window.AURORA_UPDATE_URL` / `_DELAY_MS` exist for tests.
  const UPD_KEY = "aurora-update-cache";
  const UPD_SKIP = "aurora-update-skip";
  const UPD_EVERY = 12 * 3600 * 1000;
  const UPD_URL = () => window.AURORA_UPDATE_URL ||
    "https://api.github.com/repos/robeertm/aurora-dashboard/releases/latest";
  const vergleich = (a, b) => {
    const x = String(a).replace(/^v/, "").split(".").map(Number);
    const y = String(b).replace(/^v/, "").split(".").map(Number);
    for (let i = 0; i < 3; i++) {
      const d = (x[i] || 0) - (y[i] || 0);
      if (d) return d;
    }
    return 0;
  };
  const updAn = () => {
    try {
      const S = haStates();
      const b = S && S["input_boolean.aurora_update_check"];
      if (b && b.state === "off") return false;
      const v = getComputedStyle(document.documentElement).getPropertyValue("--aurora-update-check");
      if (String(v).trim() === "0") return false;
      return true;
    } catch (e) { return true; }
  };
  const updLesen = () => {
    try { return JSON.parse(localStorage.getItem(UPD_KEY) || "null") || {}; } catch (e) { return {}; }
  };
  const updSchreiben = (o) => {
    try { localStorage.setItem(UPD_KEY, JSON.stringify(o)); } catch (e) { /* dann eben ohne Cache */ }
  };
  const updPille = () => document.getElementById("aurora-update-pill");
  const updZeigen = (c) => {
    const ist = updPille();
    const neu = c && c.tag && vergleich(c.tag, AE_VERSION) > 0;
    let skip = "";
    try { skip = localStorage.getItem(UPD_SKIP) || ""; } catch (e) { /* ignore */ }
    if (!neu || skip === c.tag || !updAn()) { if (ist) ist.remove(); return; }
    if (ist) return;
    const W = worte();
    const el = document.createElement("div");
    el.id = "aurora-update-pill";
    el.setAttribute("role", "status");
    el.style.cssText = "position:fixed;left:12px;bottom:12px;z-index:5;display:flex;align-items:center;" +
      "gap:2px;max-width:calc(100vw - 24px);font:500 12px/1 system-ui,sans-serif;color:#cdd6f4;" +
      "background:rgba(49,50,68,.92);border:1px solid rgba(203,166,247,.45);border-radius:999px;" +
      "box-shadow:0 2px 10px rgba(0,0,0,.35)";
    const a = document.createElement("a");
    a.textContent = W.upd + " " + c.tag.replace(/^v/, "");
    a.href = /^https:\/\//.test(c.url || "") ? c.url : "https://github.com/robeertm/aurora-dashboard/releases";
    a.target = "_blank";
    a.rel = "noopener noreferrer";
    // Touch screens: both targets at least 44 px tall (the close button 44 wide).
    const grob = !!(window.matchMedia && matchMedia("(pointer: coarse)").matches);
    a.style.cssText = "color:inherit;text-decoration:none;padding:8px 6px 8px 12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis" +
      (grob ? ";display:flex;align-items:center;min-height:44px;box-sizing:border-box" : "");
    const x = document.createElement("button");
    x.type = "button";
    x.textContent = "×";
    x.setAttribute("aria-label", W.updzu);
    x.title = W.updzu;
    x.style.cssText = "all:unset;cursor:pointer;padding:8px 12px 8px 6px;font-size:15px;color:#a6adc8" +
      (grob ? ";display:flex;align-items:center;justify-content:center;min-width:44px;min-height:44px;box-sizing:border-box" : "");
    x.addEventListener("click", () => {
      try { localStorage.setItem(UPD_SKIP, c.tag); } catch (e) { /* ignore */ }
      el.remove();
    });
    el.append(a, x);
    document.body.appendChild(el);
  };
  const updPruefen = () => {
    try {
      if (!updAn()) { updZeigen(null); return; }
      const c = updLesen();
      updZeigen(c);
      if (c.at && Date.now() - c.at < UPD_EVERY) return;
      const h = { Accept: "application/vnd.github+json" };
      if (c.etag) h["If-None-Match"] = c.etag;
      fetch(UPD_URL(), { headers: h, cache: "no-cache" }).then((r) => {
        if (r.status === 304) { c.at = Date.now(); updSchreiben(c); return null; }
        if (!r.ok) { c.at = Date.now() - UPD_EVERY + 3600 * 1000; updSchreiben(c); return null; }
        const etag = r.headers.get("ETag") || "";
        return r.json().then((j) => {
          const n = { at: Date.now(), etag, tag: String((j && j.tag_name) || ""), url: String((j && j.html_url) || "") };
          updSchreiben(n);
          updZeigen(n);
        });
      }).catch(() => { /* offline: beim naechsten Mal */ });
    } catch (e) { /* ein Hinweis darf nie etwas stoeren */ }
  };
  setTimeout(() => { updPruefen(); setInterval(updPruefen, 60000); },
    window.AURORA_UPDATE_DELAY_MS != null ? window.AURORA_UPDATE_DELAY_MS : 20000);

  sweep();
  aufbauBeobachten();
  setInterval(sweep, 4000);
  window.addEventListener("location-changed", () => {
    setTimeout(sweep, 300);
    aufbauBeobachten();
  });
  console.info("%c AURORA-EFFECTS %c v" + AE_VERSION + " ready (" + (WEBKIT ? "WebKit-Modus" : FIREFOX ? "Firefox-Modus" : "Blink") + ") ", "background:#cba6f7;color:#11111b;font-weight:700", "background:#313244;color:#cdd6f4");
})();
