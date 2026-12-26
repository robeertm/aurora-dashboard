# Changelog

> **Versions follow `dist/aurora-effects.js` from 2.26.0 on.** The helper and
> the dashboard were counted separately before (helper 2.x, repo 0.x), which
> made it impossible to tell from a release which helper you were getting.
> The previous release was 0.30.0; the next one is 2.26.0.

## Unreleased

## 2.47.2

### Fixed
- Full width on large screens: Home Assistant caps a sections view at columns × 500 px and centres it, which left empty margins at 2000 and 2560 px. The helper now lifts that cap (the public view variable), and grids of the overview that are 1700 px or wider may use up to twice their configured columns (never narrower than the card minimum), so rows stay filled without a hole. Phones and desktops up to about 1440 px are unchanged. Test: `tests/test_grid_columns_browser.py`.

## 2.47.1

### Fixed
- Calm first visit: a browser that has never opened the dashboard has no remembered card heights, so the cards below each drawing card were pushed down in waves (layout shift 0.166, one card jumping 230 px). Cards without a remembered height are now held back (`visibility: hidden`, they keep their place) until every one of them has drawn and been quiet, then shown together with a short fade (at most 3 s, never for a view that has already opened, no fade with reduced motion). Hidden elements are not counted as shifts and nothing is seen moving. Returning visitors are unchanged (heights reserved up front). Test: `tests/test_card_heights_browser.py` checks the hold-back and the real Chromium layout-shift score of a cold load.

## 2.47.0

### Added
- Test stage (`tools/pruefbuehne/`): every view of the public dashboard on one static page that needs neither Home Assistant nor a network. A stand-in `hass` is built from an anonymised snapshot of the states (entity ids, names and free text replaced; only numbers and short state words kept), `callService` is a stub that only counts and never leaves the page, and the real `dist/aurora-effects.js` is loaded as it is. `rundgang.py` tours all views in WebKit at 390 and 1440 px. First test file of the repo for it: `tests/test_pruefbuehne.py`.

## 2.46.0

### Added
- No more jumping while a view builds. Cards are empty boxes until their custom element has loaded and drawn, so everything below them moved down in waves (layout shift 0.4-0.7 on the overview). The helper now remembers how tall each card ended up (per card configuration, view and width class, in the browser's local storage) and reserves exactly that height on the card's `hui-card` the next time it is created, before a line of it has been drawn. After the card has drawn and been quiet for a moment the reservation is dropped and the real height is read back in one batch, so a card that changed size corrects the memory instead of leaving a gap. Nothing is reserved for hidden (conditional) cards, a reservation never outlives 8 s, and it is one shared hook on the card class (no per-card styles, no observers on the page). The first visit of a browser has nothing to reserve and still builds as before. Switch off with the theme variable `aurora-reserve-heights: 0`.
- `tools/perf/cls.py` measures the layout shift of the views against a running Home Assistant (real Layout Instability API in Chromium, a per-frame estimate in WebKit; `--warm` for a returning visitor).

## 2.45.3

### Fixed
- The generated car view follows the interface language's number format like every other card: the generator's fallback no longer prints a dot, and `tools/localize_numbers.py` and its test no longer make an exception for the car view.

## 2.45.2

### Fixed
- Phones and tablets: the frontend's toolbar buttons (40 px) now reach 44 px, and toggle switches and thermostat arrows (about 25x30 px) get a 44 px tap area. One shared stylesheet, adopted only on touch screens by the few elements that own these controls, not per card. The overview's tile block ending flush with the weather card was already settled by matching the weather card versions (2.36 era) and is unchanged.

## 2.45.1

### Fixed
- A mini-graph-card whose history request never gets an answer (a request lost while the connection is re-established, a slow client) showed its loading circle for good and never asked again: the card keeps an `updating` flag that only a reply clears. The helper now resets a card that has been waiting for 25 seconds and lets it ask again.
- Cards that build their number with `toFixed` printed a dot in every language ("16.5 °C" next to "9,4 °C" on the heating view). Their templates now use the decimal separator of the interface language; `tools/localize_numbers.py` applies the change to a dashboard file or a live config and can be run again at any time.

## 2.45.0

### Added

- Overview: all people in ONE card (`aurora_persons`) instead of one tile per person, which saves a whole row on a phone and tablet. Each person keeps name, state, duration, the colour by how long since the last change, and the pulse setting (`input_select.person_pulse`). Tiles fill whole rows (three across on a phone, four as 2x2), and tapping opens the existing people sheet. Text in German and English. `aurora_person` stays available for custom views.

## 2.44.0

### Changed

- Sky scene: in daylight the meadow at the bottom of the screen gets a dark veil (heavier on snow). The scene is fixed to the screen, so the bottom quarter of every view sat over a nearly white winter meadow and the glass cards scrolling over it lost contrast.
- Car view: the 7-day tyre pressure chart is in bar like the tiles (hourly long-term statistics, rescaled), and the charging power chart never shows an axis from 0 to 0 (at least 0–11 kW). With `--charger-power` it shows the home charger's meter as an area under the car's own line, because the car does not always report while it charges.
- Car view: a car away from home reads "parked · away" instead of a word that sounded like driving.
- Car view: all 7-day lines (charge level, range, temperatures, tyres, charging power) come from hourly long-term statistics instead of mini-graph-card: one small request per chart instead of every raw state change, so the view no longer loads mini-graph-card at all. Charts retry a failed fetch after 5 minutes instead of 15, so a connection that drops while the page loads no longer leaves them empty for a quarter of an hour.
- Car view tiles: open/closed, plugged and running sensors use short words ("Closed", "Unplugged"), version numbers can break at their dots, and a value or name that is still too long wraps or shrinks with the tile instead of being cut off with an ellipsis.

### Fixed

- Grid columns no longer depend on load order. The helper read a grid's column count from the computed style and its minimum card width from the cards already drawn; on a slow connection the same view came out in three different layouts on a phone (groups side by side with icon-only tiles, one tile per row, or two). Both now come from the grid's own config, and every grid registers itself on its first render instead of waiting for a sweep to find it.
- With the system setting "reduce motion" on, every mini-graph on every view stayed an empty frame: the helper switched all animations off, and mini-graph-card fades its line and fill in with an animation. Animations are now cut to their last frame instead, so nothing moves and everything is drawn.

### Added

- Car view: when a door, hatch or window reports open while the car reports locked, the hero card says so in its first line. A message older than the lock is marked as probably stale (amber, doors grey and still); otherwise the line is red.

## 2.43.0

### Added

- **Car view** (`car`): a read-only tab for an electric car. Hero card with a top-down picture of the car: the battery fills up when the tab opens, a cable with flowing dots while charging, tyre pressure per wheel (coloured outside `tyre_min`/`tyre_max`), open doors, boot, bonnet and windows highlighted, lock state, cabin temperature, status line (driving/charging/plugged in/parked and zone), charge line (power, finish time, target) and data freshness. Grouped tiles for battery and charging, charging sessions and consumption, climate and seats, doors/lock/security, driving and location (zone only, never coordinates), software and connection; 7-day trends for state of charge, range, charge power, temperatures and tyre pressures; 30-day charts for the lowest and highest state of charge per day, the average range per day, kilometres driven per day, energy used while parked per day and home charging per day. The 30-day charts read long-term statistics, so they keep working after the recorder has purged its short-term history (10 days by default).
- `aurora_service`: service card with two rings (days and kilometres left of the interval), turns amber inside the car's own notice window and red when due.
- `aurora_car_value`: tile on top of `aurora_metric` with formats for bar, hours and minutes, finish time, compass heading, weather words, consumption per 100 km and word maps, all in the number format of the interface language.
- `tools/build_car_view.py`: generates the car view for any entity prefix, in English or German, optionally with a home charger energy sensor.

## 2.42.3

### Fixed

- `aurora_metric` formats numbers in the number format of the interface language (German `19,1 °C`, English `19.1 °C`, thousands separators) instead of always using a decimal point; negative zero no longer shows as `-0`.

## 2.42.2

- Update hint: on touch screens the link and the close button are now at least 44 px tall (the close button 44 px wide); they measured 28 px and 31 px before. Desktop look is unchanged.

## 2.42.1

Docs/example only (the helper is unchanged).

- The example dashboard now configures the hero weather card with the
  clock-weather-card 3.x option names (`sections.header.animated_icons`,
  `sections.forecast_list.count`). The v2 keys it used before (`forecast_rows`,
  `time_format`, `animated_icon`) are ignored by v3, so the row count did not
  take effect. 3.x also adds an hourly strip, which makes the card taller than
  2.x; if the tile block next to it should end on the same edge, tune
  `forecast_list.count` and `row_height` (a CSS length such as `27px`).
- README: the card table names the 3.x requirement.
- README: new section "Privacy and network connections" describes the one outbound request (the update hint: GitHub release API, ETag, once every 12 h per browser), what is never sent, and how to switch it off.

## 2.42.0

Updater: a quiet, switchable "new version" hint.

- **New-version pill.** The helper compares its own version with the latest
  GitHub release at most once every 12 h (conditional request with the ETag, so
  an unchanged answer costs no rate limit; a failed request is retried after an
  hour). Only when a newer release exists it shows one small pill in the lower
  left corner: tap opens the release notes, the x hides that version. Never a
  popup, nothing blocks, nothing is installed or changed by the hint.
- **Off switch.** `input_boolean.aurora_update_check` (new in
  `packages/aurora_helpers.yaml`, optional) set to off, or the theme variable
  `aurora-update-check: 0`. Switched off, the helper makes no request at all.
- Both words (German, English) follow `<html lang>` like every other label.
- README: HACS as the one-click update path, and a YAML update guide with a
  backup first. New browser test with a fake release source (old -> new, same
  version, off switch, hide, 304).

## 2.41.0

Performance: the page builds faster, measured in real WebKit.

- **Helper sweep reads before it writes.** A sweep used to ask for a computed
  style, write a stylesheet, ask for the next one, ... so every read after the
  first write forced a new style recalculation, one per card. It now reads every
  value once and writes afterwards. Summed over the twelve views of the demo
  instance (Raspberry Pi, WebKit, two runs each) the time spent in sweeps fell
  from 23.2 s to 14.1 s; living room 6.7 -> 3.4 s, lights 3.3 -> 1.3 s,
  automations 1.5 -> 0.4 s, system 1.6 -> 0.24 s, network 1.0 -> 0.4 s.
- **Trend axis without a layout read.** The number of ticks depends on the tile
  width. The helper asked for it with `getBoundingClientRect()` inside the sweep,
  which forces a layout of the whole page (up to 5 s in a room view). A
  `ResizeObserver` reports it after the browser has laid the page out anyway, and
  the axis now follows a resize (rotating a phone) too.
- **Paced build-phase sweeps.** While a view is being built the helper sweeps
  after every DOM change, at most every 120 ms. It now waits at least three times
  as long as its last sweep took, so on a slow device it takes at most a quarter
  of the main thread; on a fast one nothing changes.
- **No compositor layer for switched-off icons.** The helper has always turned
  the float, swing, bob and shimmer animations of idle icons off, but the rule
  that promotes an animated icon to its own layer still matched them. The same
  rule now removes the layer: promoted elements 50 -> 34 on the Overview, 36 -> 29
  in a room view. Animations that carry meaning (breathe, pulse, blink, spin,
  halo, wobble) keep theirs. This works with every dashboard YAML, also older ones.
- **Templates:** `aurora_chip`, `aurora_metric`, `aurora_scene`, `aurora_window`,
  `aurora_room`, `aurora_group_header`, `aurora_action` no longer emit the
  switched-off animations (five of them were a JavaScript template per icon and
  render); `aurora_battery` keeps its pulse and blink and returns `none` above
  40 %. Nothing visible changes.
- **Measured and left alone:** the apexcharts glow (`dropShadow`) and the chart
  animation on the Overview did not move build time in WebKit (three runs each,
  within the noise), and the JavaScript templates of the tiles cost about 0.3 s
  of the whole build, so none of that was touched.
- **Tool:** `tools/perf/measure.py` (WebKit, against the demo instance) reports
  build time, cards, main-thread blocking, sweep time and promoted layers per
  view; `--helper` compares two helper files in the same browser.
- **Checker rule 11 and tests:** a template that emits one of the switched-off
  animations is a finding; the helper checks cover read-before-write, the observer
  axis, the layer rule and the pacing. `tests/test_perf_budget.py` pins the
  causes in WebKit and Chromium (reads after the first write of a sweep: 0; axis
  width from the observer, also after a resize; a switched-off icon keeps no
  layer, a pulsing one does) and has an optional end-to-end budget on the demo
  instance (`AURORA_PERF_LIVE=1`). The old helper fails the first two.
- If you keep your own dashboard YAML: update the helper file (`?v=2.41.0`) —
  that alone brings the sweep and layer gains. Removing the `animation:` entries
  that name `aurora-float`, `aurora-swing`, `aurora-bob` or `aurora-shimmer` from
  your own templates saves the JavaScript template per icon.

## 2.40.2

Fix: controls inside a silent card did not react.

- A card with `tap_action: none` gets the class `disabled` from button-card, and
  button-card's own stylesheet gives that `pointer-events: none`. The property is
  inherited, so everything inside the card went dead with it: a page embedded in
  an `<iframe>` (a timeline with period buttons, filter chips, a search field and
  drop-downs) was drawn completely and not one of its controls reacted, on the
  desktop and on a phone alike. `document.elementFromPoint` on any of those
  buttons returned the card's wrapper, never the frame.
- **Helper:** hands the pointer back to exactly those silent cards that carry
  something to press (`iframe`, link, `button`, `input`, `select`, `textarea`,
  `onclick`, `role="button"`, `data-aurora-nav`, `data-aurora-detail`), via
  `:has()` in the shared base stylesheet. The card itself still does nothing on a
  tap: button-card switches its action handler off for a disabled card.
- **Checker rule 10:** a template with `tap_action: none` (own or inherited) whose
  `custom_fields` render controls must carry
  `ha-card.disabled { pointer-events: auto }` in its `extra_styles`; the helper
  feature is checked as well. Both shipped templates of that kind
  (`aurora_status`, `aurora_view_title`) already had it.
- **Tests:** seeded defects for both checks; a browser test
  (`tests/test_silent_card_browser.py`, Playwright, skipped without it) puts an
  iframe button and a back chip into a card with button-card's own `disabled`
  rule: without the helper neither reacts, with it both do (Chromium and WebKit).
- If you keep your own dashboard YAML: add the `ha-card.disabled` line to every
  template of yours that has `tap_action: none` and renders an iframe, a link or
  a button, and update the helper file (`?v=2.40.2`).

## 2.40.1

Maintenance: a real test suite for the checkers. No change to the dashboard or
the helper behaviour; the helper only gets a new version number.

- **New `tests/`** (standard library `unittest` plus PyYAML, `node` optional):
  `python3 -m unittest discover -s tests -t .`
  - runs `scripts/check_dashboard.py` on a copy of the repo and on copies with one
    seeded defect each (unguarded `entity.state`, hard-coded path, apexcharts
    without `update_interval`, old sky helper, version mismatch, Firefox glass
    blur, missing / extra / private package helper entities) and expects the
    matching finding;
  - YAML / JSON / JS syntax of the shipped files, version agreement between
    constant, header and changelog, no private instance or backup tracked, no
    addresses in the shipped YAML;
  - `scripts/check_commit_identity.py` with good and bad identities, fixtures in
    `tests/fixtures/`.
- `scripts/check_dashboard.py` honours `AURORA_ROOT` so it can be pointed at a copy.

## 2.40.0

Wish: one ready-made file with all the helper entities.

- **New `packages/aurora_helpers.yaml`**: a Home Assistant package that defines
  every helper the dashboard reads (`sky_mode`, `person_pulse`, five
  `room_setpoint_*` sliders) with generic names. Copy it to `config/packages/`,
  load packages, restart. README section "Helper entities as a package".
- `install.sh` downloads it to `packages/` (never overwrites an existing file).
- `scripts/check_dashboard.py` checks the file: valid YAML, defines every helper
  the dashboard uses (and nothing it does not), correct options, no private
  names, addresses or secrets.
- The helper file only gets a new version number; the dashboard YAML is unchanged.

## 2.39.0

Wish: keep chosen switches out of the **Switches on** counter.

- **New option `switch_ignore`** on the *Switches on* tile (`variables` in
  `dashboard/aurora.yaml`): a list of entity ids or `*` patterns that do not
  count, e.g. an always-on socket or a status LED. Empty by default, so nothing
  changes unless you set it. Case-insensitive; the switches stay visible and
  switchable in the lights view. README section "Keeping switches out of the
  counter". If you keep your own dashboard YAML, copy the tile's `variables`
  block and `name` template too; the helper file only gets a new version number.
- `scripts/check_dashboard.py` now runs that template against sample states
  (ids, patterns, case, missing list) when Node is available.

## 2.38.0

Idea from issue #1: make all the overview tiles consistently clickable. The
helper and the dashboard both change.

- **Every tile of the overview opens something, and always the same way.**
  Until now *Lights on*, *Windows open*, *Batteries*, *Updates* and *Ø indoor*
  jumped to a view while *At home*, *Media playing* and *Switches on* did
  nothing. *Switches on* now goes to the lights view (it lists every switch),
  *At home* and *Media playing* open the detail sheet: who is home and for how
  long, which players are playing and what. The sheet is built from the live
  states at the moment of the tap, so the cards compute nothing extra. The
  five tiles of the Smart Home view jump the same way (climate, lights,
  automations).
- **The tiles work from the keyboard.** button-card 7 gives a tappable card
  neither `tabindex` nor a role, so Tab skipped it. The helper now makes every
  tappable card focusable (`role="button"`), Enter and Space act like a tap,
  and one focus ring is drawn on all of them. A card with `tap_action: none`
  stays out. The sheet opened from the keyboard takes the focus, from a tap
  it does not.
- A check (`scripts/check_dashboard.py`) now fails when a chip of the overview
  has no tap action again.
- Copy the template changes too if you keep your own YAML: the chips
  *At home*, *Media playing* and *Switches on* of the overview
  (`aurora_chip_kompakt`, new `tap_action`), the five `aurora_chip` tiles of the
  Smart Home view, and the helper file.

## 2.37.1

Documentation only; the helper is unchanged apart from the version number.

- The README (*The person pulse → If you keep your own dashboard YAML*) and the
  installer's closing notes now say what a hand-maintained dashboard needs for
  the pulse setting of 2.37.0: the `triggers_update` entry and the new
  `--aurora-person-anim` template, copied verbatim from `dashboard/aurora.yaml`.
  A new helper file plus the helper entity is not enough on its own.
- Convention from now on: release notes for any version that changes
  `dashboard/aurora.yaml` end with the line "copy the template changes too if
  you keep your own YAML", and name the templates that changed.

## 2.37.0

- **The pulse of the person cards is now a setting** (idea from issue #2: pulse
  only when the status changes). A dropdown helper `input_select.person_pulse`
  with the options *Always*, *On change*, *Off* (in that order) decides. *Always*
  is the default and is exactly the old behaviour, also when the helper does not
  exist. *On change* plays two beats (about 5 s) after a person arrives or
  leaves and then rests; it counts from `last_changed`, so it is correct after
  a page reload as well. See *The person pulse* in the README.
- With the system setting *reduce motion* the person card no longer pulses at
  all (it used to pulse at half strength). Colour and glow strength still show
  how long the person has been home or away.

## 2.36.0

A round of fixes after an unusually thorough bug report. The helper and the
dashboard both change; Firefox users should notice the biggest difference.

- **Firefox no longer pays for a backdrop blur per card.** Measured on a
  2560 px / 166 Hz desktop display: about 92 % GPU load as shipped, about
  21-25 % with the per-card blur off and all animations still running - the
  blur alone was roughly 70 % of the load. Firefox now gets the glass without
  the blur (sheen, edge light and transitions stay) and a more opaque card
  colour so text stays readable over a bright sky. Chrome, Edge and Safari are
  unchanged. Two optional theme variables override it in any browser:
  `aurora-glass-blur` (`none`, or a filter such as `blur(18px) saturate(1.45)`)
  and `aurora-glass-solid` (card colour where the blur is off).
- **The person card and the sky buttons no longer jump in height.** Both
  templates forced a fixed pixel height smaller than their content, so the card
  switched between that height and its natural height on every re-render (the
  person card did it every 10 s, shifting everything below it by several
  pixels). They now use `min-height` with `height: 100%`, and so does the
  phone rule of the person card (its 92 px was also too small). The helper
  additionally converts any fixed pixel card height at the moment button-card
  writes it, not only on its next sweep.
- **The sky buttons now change the sky.** The scene read
  `input_select.aurora_himmel` (German values) while the buttons write
  `input_select.sky_mode` (`Auto`, `Day`, `Dusk`, `Night`), so the scene always
  fell back to the sun position. The scene now reads `sky_mode`. The README and
  the installer now say that this helper has to exist.
- **Links work under any dashboard URL.** Eleven `navigation_path` values were
  hard-coded to `/aurora-home/...`; they are built from `location.pathname`
  like the status card and the back chip already were.
- **No more red template-error cards for missing entities.** Every
  `entity.state`, `entity.attributes`, `entity.entity_id` and
  `entity.last_changed` read in a template is now optional-chained; the nine
  per-card `state_display` overrides show a dash instead of throwing or
  printing `NaN`. Cards whose entity exists look exactly as before.
- **Charts no longer flash a loading spinner.** All apexcharts cards refresh
  on a one-minute interval and have `show.loading: false`; before, every state
  change of a fast sensor re-fetched the history and showed the spinner.
- **Clouds glide instead of hopping.** The slow animations (clouds, fog, the
  star layers) moved less than a pixel per frame and were drawn on whole
  pixels; a constant 0.02 degree rotation makes the browser render them at
  sub-pixel positions. Invisible, but smooth.
- Leftover German heading "Energy & Kosten" is now "Energy & Cost".
- The resource URL in the README and the installer output carries `?v=<version>`
  and says to change it on every manual update, because browsers (Firefox in
  particular) keep an unversioned resource even after a hard reload.
- New `scripts/check_dashboard.py` finds unguarded `entity.` reads, hard-coded
  dashboard paths, apexcharts cards without `update_interval`, fixed pixel
  heights on the two templates above, the sky helper mismatch and the Firefox
  glass rule.

## 2.35.2

Helper only; the dashboard files are unchanged.

- **Wide grids that a filter fills no longer end on a lone card.** The signal
  tiles of the radio view are fed by a filter, so their count changes at will:
  six tiles in a five-column grid left one tile alone in a second row. For
  grids of four or more columns the helper now keeps the number of rows the
  grid needs but spreads the cards evenly over them (6 become 3+3, 8 become
  4+4, 7 become 4+3). It never uses more columns than before, so no card gets
  narrower. Grids with three or fewer columns and single-row grids look as
  before, and a single leftover card still spans the full width.

## 2.35.1

Dashboard only; `dist/aurora-effects.js` is byte-for-byte the 2.35.0 file.

- **The signal tile no longer breaks when its entity is missing.** The
  `aurora_signal` template read `entity.state` and
  `entity.attributes.friendly_name` directly, so a signal sensor that was
  disabled or removed turned the tile into a template error card. It now
  reads `entity?.state` and falls back to a dash for the name, a crossed-out
  signal icon and grey. Tiles whose entity exists look exactly as before.

## 2.35.0

- The "now" tick on the history-graph axis is translated through the helper's
  word table (German and English) instead of being hard-coded in German. It
  was the last hard-coded visible word in the helper.
- README pictures retaken; the System picture now shows the charts.
- Example dashboard: `time_format` of the weather clock card is now a string
  (`"24"`), as version 3.x of that card requires; the number was ignored.

## 2.34.1

Documentation and pictures only; `dist/aurora-effects.js` is byte-for-byte the
2.34.0 file.

- **The README pictures show the current dashboard.** They dated from before
  2.28 and did not show the presence cards, the thinner trend lines or the
  24-hour strips. All of them are retaken at 1440 px wide and phone width, and
  two views are added: lights with their colour strips, and radio.
- **The pictures can be retaken.** `tools/demo/` builds a throwaway Home
  Assistant in Docker with invented entities and history, reachable only on
  `127.0.0.1` with no route to the internet or the local network, takes the
  screenshots in WebKit and compares them with the stored ones
  (`compare.py`). Nothing in it reads a real installation.
- **The example light tiles said `AN`/`AUS`.** The tile of the bundled
  dashboard hard-coded German state words; it now says `ON`/`OFF`.

## 2.34.0

- **The strip readout says what the lamp was doing.** Under the pointer you now
  get the brightness in per cent, the colour temperature or hue/saturation, and
  a swatch of the actual light colour — not only the time. None of that can be
  read back out of the strip: it is drawn already dimmed by brightness, rounded
  to steps of three, with equal neighbours merged, and inside an `<img>` nothing
  can read a pixel anyway. A generator therefore writes the values beside the
  strips (`werte.json`, keyed by file name) and the helper looks up the support
  point in effect at that moment. The reading follows the card's own label
  exactly (per cent, then kelvin, else hue/saturation), so two views of one
  lamp cannot disagree. Before the first recorded point it says so instead of
  inventing a value; where the file is missing, the time still works.

## 2.33.0

- **A 24-hour colour strip can be read and opened.** A strip is a plain image,
  so neither a hover readout nor a zoom can live in the file; both now come from
  the helper, hung on one marker (`data-aurora-spur`). Moving the pointer across
  a strip shows a crosshair with the clock time under it; a tap opens the strip
  large, with a real hour axis and a per-lamp legend. The time is never guessed
  from `Date.now()`: a strip covers [drawn - 24 h, drawn], so the right edge is
  read from the file itself (`data-jetzt`) or from `lichtspur.json`, and with
  neither no time is shown at all. The large view reuses the detail sheet's id,
  so escape, the ghost-click shield and the frozen-overlay sweeper apply to it.
  The strips themselves are produced outside this repository; without them the
  helper does nothing new.

## 2.32.0

- **The trend lines are drawn thinner.** The stroke width of every
  `mini-graph-card` curve lives in the helper, not on the card: the sheet sets
  `path.line`, and CSS beats the `line_width` a card asks for — so a card
  asking for a thinner line never got one. The stroke goes from 1.4 to 1, the
  halo around the curve is turned down with it (2.5 px at .45 → 1.4 px at .26)
  and the background grid from .11 to .07, so a one-pixel line is not read
  against a cage. Every chart in the bundled dashboard asks for the same
  thinner line as well, and the `apexcharts-card` line series with it.

## 2.31.0

- **The sparkline shows a shape again.** Its y-scale follows the data range
  with a little headroom instead of being anchored at zero: a series idling
  between 2.3 and 2.4 % filled the whole box and read as a solid block. A flat
  series now draws as a centred horizontal line.

## 2.30.0

- **Plots.** `window.auroraSpark(values, colour)` draws one sparkline and is
  used by both the dashboard tiles and the detail sheet, so the same series
  cannot be drawn two different ways. The sheet takes a `plots` list of
  `{n,u,c,d}` and shows each with its current value and its min/max. The
  y-scale has a floor — without it a series idling between 0.00 and 0.02 %
  fills the whole tile.

## 2.29.0

- **The sheet fits the phone.** iOS counts its dynamic toolbar out of `vh`, so
  a 78vh sheet reached past the bottom of the screen and the last row sat under
  the edge. Now `dvh` (with `vh` as the older fallback), more room under the
  safe area, and a button row that sticks to the bottom so "close" is never
  scrolled away.

## 2.28.0

- **The presence card says how long — and breathes while it says it.** Name and
  state are noticeably larger, and a third line gives the exact figure: *just
  now*, *for 40 min*, *for 5.0 h*, *for 3 days*. The card's colour steps with
  that time — green at home, red away, vivid right after a change and calm once
  it has settled — and the whole tile pulses in that colour. The step carries
  colour and amplitude; the beat is the same for every card, because different
  speeds side by side read as noise rather than information.
- **The empty image row is gone.** The card asked for an `entity_picture` and
  left a 38 px row blank when a person had none. It now shows an icon there
  instead, and still shows the photo when there is one — button-card draws the
  icon only when no picture exists, so both cases work without a setting.
- **Two chips per row on a phone.** The overview's chip block put one chip per
  row on a narrow screen and ten of them filled 732 px. They now sit two abreast
  in a slightly shorter tile, which halves the block. Nothing changes on a
  desktop: the chips stay exactly where they were.
- **Three per row would have been worse.** Measured, not guessed: at three the
  tiles drop to 133 px and a longer label is cut off. So it is always two, and
  an odd one out gets its own full-width row rather than leaving a hole.

### Under the hood, in case you build on this

- A pseudo-element on `ha-card` is **never painted** — `ha-card` is a shadow host
  and a host's pseudo-element is not slottable. Measured on a running dashboard:
  moving the fill from 10 % to 60 % opacity changed the painted pixel by 3 of
  255 there, and by 161 on `#container::before` inside button-card's own shadow
  root. Compute-time styles look perfectly healthy either way.
- Only `opacity` is animated. `box-shadow` and `background-color` repaint the
  whole card every frame on the main thread, which stutters on a phone next to
  the animated sky.
- The animation string is **constant**. A value recomputed on every render
  restarts the animation; the cards are created in the same frame and run in
  step anyway (measured 0 ms apart across three cards).
- `update_timer` in button-card 7 **replaces** the entity update rather than
  adding to it, so it is kept short — otherwise an arrival would show up late.
- `prefers-reduced-motion` keeps the pulse, at half the swing and the same beat.
  The setting may switch off decoration; this pulse carries information.

## 2.27.1

- **The weather card is no longer forced into German.** `locale: de` sat hard-coded
  in the template — twice — left over from the author's own instance. Without the
  key the card follows your Home Assistant language.
- **A circuit is called "Lights", not "Xmas lights".** Same kind of leftover, in
  the energy view.
- **Real screenshots.** They come from a throwaway instance with placeholder data:
  every name, room and value in them is made up. Both findings above were found by
  taking those screenshots and looking at them.

## 2.27.0

- **The status card's rows open their explanation.** Every finding the card
  reports — window open while heating, a low battery, an unusual power draw —
  can be tapped and says what it means, why it matters and what you can do,
  with a button that jumps to the matching view or opens the device.
- **Every view has a way back to the overview.** The new `aurora_view_title`
  template puts the view's heading, its label and a back chip in one row; the
  overview itself is marked `back: false` and does not offer a way to itself.
  Both the chip and the row targets are built from the dashboard the card is
  rendered in, so they keep working whatever you named it on install.
- **The sheet speaks the language of the interface.** Its own labels (close,
  open device, what you can do) follow `<html lang>` — German for a German
  Home Assistant, English otherwise. The card only ever supplies its own texts.
  Read at open time, not at load time: Home Assistant sets that attribute once
  the frontend is up, which is after this module runs.

## 2.26.0

- **Any element can open an explanation.** Mark it with
  `data-aurora-detail='{"t":…}'` and the helper opens a sheet: what was found,
  why it matters, what to do about it, and buttons that jump to the right view
  or open the device. The sheet is appended to `<body>`, never into the card —
  a button-card re-renders whenever one of its trigger entities changes, which
  would tear an open panel down mid-read.
- **`data-aurora-nav="/path"` jumps there** instead, through Home Assistant's
  own `pushState` + `location-changed`, so nothing reloads.
- **Taps are read from the pointer chain, not from the synthesised click.**
  Safari only produces a click for elements it considers clickable, and once an
  overlay had opened and closed it stopped producing one at all — the row then
  reacted exactly once per app start. `pointerdown`/`pointerup` plus
  `touchstart`/`touchend` with a tap test (≤ 12 px of travel, ≤ 900 ms) takes
  that guess out of the path. `pointercancel` is deliberately *not* treated as a
  cancel: the browser sends it as soon as it keeps scrolling open, so acting on
  it gives you a button that never fires. A swipe is sorted out by distance.
- **Closing an overlay no longer sets off whatever is underneath it.** A touch
  delivers its mouse events later than its pointer events, so removing the sheet
  during `pointerup` handed the trailing `mousedown`/`mouseup`/`click` to the
  card below — which then toggled. The sheet now stays on as an invisible shield
  while it fades out and catches them itself. Measured with a card underneath:
  one of each arrived before, none do now.
- **Focus is never ripped out of the document.** A sheet that removed its own
  focused element left the page with no focus at all, after which iOS stopped
  delivering taps. Focus is now given only on a pointer/keyboard device, and
  dropped before the element leaves.
- An unreadable payload warns in the console instead of looking like nothing
  happened.

## 0.30.0

- **Rain is drops, not lines.** The old layer was a single
  `repeating-linear-gradient` of slanted stripes, shifted diagonally. Now each
  drop falls on its own track and bursts where it lands: an invisible marker
  sits at the impact point, the drop comes down to it as `::before`, the crown
  sits on it as `::after`. Both share duration and delay, so the splash happens
  exactly on impact — no timing code.
- **Snow the same way**, with its own physics: flakes tumble (the sideways
  offset lives in the keyframes) and *settle* instead of bursting.
- **Near precipitation falls in front of the meadow**, far precipitation behind
  the treeline. That is the depth cue the old flat layer could not give.
- **Rain and snow bring clouds.** The count is no longer capped at 6 but at 13
  when it is wet, wrapped over seven heights so the last ones do not slide off
  the bottom.
- **Snow makes a snow landscape** whatever the month; an explicit
  `variables.season` still wins, because that is the preview switch.
- **Phones keep the motion** and get half the drops. Freezing them read as a
  fault: the card animates on its first paint and went still a moment later,
  when the helper's stylesheet was adopted.
- Only `transform` and `opacity` are animated. Measured: 2 elements versus 58,
  same CPU, zero layout and zero style recalculation.


## 0.29.0

- **Daily-bar values step aside on a phone.** A daily-consumption chart writes
  its value above every bar. On a narrow screen a bar is only a few pixels
  wide, and 14 to 30 bars of similar height stack their labels on top of one
  another. Below 700 px the labels are now hidden: the shape stays, the total
  stays in the card header, and the single value is still in the tooltip.
- Note for anyone tempted by ApexCharts' own `responsive` option: it replaces
  the whole `dataLabels` object, including the formatter `apexcharts-card`
  installs at runtime. The card then throws and never leaves its spinner.
  Hiding the labels in CSS is the working route.

## 0.28.0

- **A lamp's icon now shows what the lamp is doing, and what it can do.** While a
  light is on, its icon takes the lamp's own colour: the real RGB for a colour
  lamp, and a warm-to-cool ramp for a white-ambiance one. The colour is
  normalised to full brightness and mixed 35 % toward white, so a deep blue or a
  dark red stays legible on dark glass and still reads as blue or red.
- **Colour temperature is deliberately exaggerated.** 6500 K is almost pure white
  in RGB and would be indistinguishable from 4000 K, so the ramp runs peach
  (2000 K) through white (4000 K) to pale blue (6500 K). A lamp in white mode is
  read from its Kelvin value even when it also reports an rgb_color, otherwise
  every warm white would look like pale orange.
- **Brightness is visible without reading the number.** The icon disc fills from
  the bottom like a glass — the fill height *is* the brightness — and the icon's
  glow radius scales with it (3 px dark, 12 px full). The card border and shadow
  follow the same value.
- **An unlit lamp still shows its capability**: a colour lamp gets a faint colour
  wheel behind its icon, a white-ambiance lamp a warm-to-cool gradient, and a
  plain on/off or dimmable lamp stays neutral.
- Note for anyone extending this: the icon's `opacity` cannot carry the
  brightness, because `aurora-breathe` animates that very property and a running
  animation beats a static declaration. It was measured at 0.68 where 1.00 was
  set. The glow radius is used instead.

---

## 0.27.0

- **The grid is right in the very first paint on a phone.** Home Assistant works
  out a grid's columns from `--grid-card-column-count`, which it sets inline per
  card — on a phone that is the desktop number until something intervenes, and
  until 0.26.0 that something was a JavaScript pass that had to find the card
  first. `hui-grid-card` is a Lit component, so every instance shares the same
  stylesheet objects: the helper now adds one phone fallback rule to that shared
  sheet, which applies to every card including all cards loaded later, with no
  observer involved. The rule only holds while the helper has not touched the
  grid (`#root:not([data-aurora-cols])`), so the finer column logic still wins
  once it runs.
- Measured on a 414 px viewport across three cold loads per installation: grids
  narrower than 150 px per tile were visible for **0 ms** in five of six runs,
  and for under 40 ms in the sixth. Before 0.26.0 this was 3617-3729 ms.

---

## 0.26.0

- **The layout is right from the first paint.** The helper ran once at load and
  then every four seconds, so while a dashboard built itself its cards stood in
  the desktop grid — on a 414 px phone that meant six tiles side by side at
  65 px each, corrected only when the next pass came round. Measured with the
  previous build: **3617-3729 ms of wrong layout per grid**. A MutationObserver
  now picks up new cards during build-up (throttled to one pass per 120 ms) and
  switches itself off after twenty seconds of the view being open, so nothing
  hangs on every DOM change during normal use. Measured now: **0-132 ms**.
- **A minimum column width catches up when a wide card loads late.** It was
  worked out once, when the grid was first seen — but a custom card such as the
  clock loads later, so the grid kept the small minimum and put the clock beside
  the tile block at 207 px on a phone. It is now re-checked until a wide card
  turns up.

---

## 0.25.0

- **A grid no longer counts cards whose width it does not decide.** Two kinds
  were being counted: a conditional card that is currently hidden (Home
  Assistant marks its `hui-card` with the `hidden` attribute, so it occupies no
  cell) and a card whose column span Home Assistant sets itself. The overview
  put the clock and the tile block into a three-column grid and left the third
  track empty — measured 516 + 516 px with a 516 px hole beside them. Both are
  now skipped when the column count is worked out, and the same set decides
  which cards a part-filled last row stretches. `hidden` is an attribute, so
  the check costs neither a style nor a layout calculation.
- **The people strip moved out of that grid into its own full-width row.** It
  is a flat bar of person cards and does not belong beside a tall clock card;
  as the grid's fourth child it either squeezed into a narrow third column or
  pushed the row layout around. The card itself is unchanged, only relocated.
- Measured at 1600 px: rows with unused width **11 -> 10** and **10 -> 9**;
  the overview is now free of gaps at 1280, 1600 and 2560 px.

---

## 0.24.0

- **On a phone, a tile keeps a readable width.** Measured on a 430 px screen,
  the desktop minimum let three tiles share a row at 133 px each: the name was
  cut to an ellipsis after twelve characters and the value above it was clipped
  off the top of the frame. On screens up to 700 px wide a tile now asks for
  176 px, which makes it two tiles per row with the whole name in place. The
  screen scrolls anyway. Desktop layouts are untouched.
- **A tile whose text needs more room grows instead of clipping it.** The tile
  templates set a fixed frame height; that height is now treated as a minimum,
  so a long name pushes the frame taller rather than sliding out of the top of
  it. `height: 100%` keeps every tile in the same row the same height, so the
  frames still line up (the same rule as 0.21.4).
- Measured across every view of both installations at 430 px: tiles with
  clipped content went from dozens to **0**, grids too narrow to read to **0**,
  and rows of unequal height stayed at **0**.

---

## 0.23.0

- **A part-filled last row is stretched to fill — but only where every card in
  it keeps the same width.** Nine charts in two columns left the ninth alone at
  half width with bare space beside it; it now spans the row. The rule is
  arithmetic: stretch only when the column count divides by how many cards are
  left over (two columns with one left over becomes full width, four with two
  becomes half each). Three columns with two left over would need one and a half
  tracks per card, so those keep the grid width rather than making one card
  wider than its neighbour.
- Cards where Home Assistant sets the column span itself (full-width cards) are
  recognised and left alone.
- Measured at 1600 px across both installations: rows with unused width went
  41 -> 26 -> **11** and 64 -> 38 -> **10**. Eighteen of twenty-two views and
  twenty-one of twenty-six are now completely free of unused width; what remains
  is exactly the arithmetic that cannot come out even.

---

## 0.22.0

- **A grid never uses more columns than it has cards.** A room tab whose control
  section held two cards laid them out in a three-column grid: two cards of
  421 px and 430 px of empty row. A grid holding a single card gave it half the
  width and left the other half bare. The responsive column logic now caps the
  column count at the number of cards, so the row is filled and the cards stay
  exactly as wide as each other.
- Measured across both installations at 1600 px: rows with unused width dropped
  from 41 to 26 and from 64 to 38. Every case of "fewer cards than columns" is
  gone; what remains are trailing part-rows of larger grids, where the cards
  keep the grid's column width so a chart is never wider than the one above it.
- Widths *within* a row were already equal everywhere — the only exceptions are
  inside the weather card's own forecast layout, which is not ours to change.

---

## 0.21.4

- **Neighbouring cards now share one frame height.** Two charts side by side
  could end at visibly different heights — one frame 332 px, the one next to it
  408 px. The cause was not the per-card chart heights: Home Assistant already
  stretches every grid cell to the row height, but the glass card inside stopped
  at its own content height and left the rest of the cell empty. Two CSS lines
  adopted into the tile's shadow root make the card fill its cell, so the row
  decides the frame height — in every grid, at every window width and column
  count, and for cards added later.
- Measured across both installations, 48 views, at 1280 / 1600 / 2560 px:
  crooked rows went from twelve to zero. The sensor explorer (202 and 231 tiles)
  is level too.
- A card with much less content than its neighbour now shows empty glass below
  its content rather than a short frame. That is the trade-off of a shared row
  height; where the difference was large it comes from a chart whose sensor has
  no data at all.
- No colour changed — only height and box-sizing.

---

## 0.21.3

- **The moon is visible again.** The sky draws the real moon — its position from
  the observer's latitude and longitude, its phase as a proper lune — but two
  rules had made it disappear in practice. It was suppressed entirely above 85 %
  cloud cover, and on an overcast night that is most nights; and at 92 px behind
  a frosted card it read as a faint smudge rather than a moon. Cloud cover now
  *dims* the moon instead of deleting it (never below 0.8 opacity), and the disc
  is 132 px, large enough to carry its shape through the glass. Verified on a
  night with 88 % and 95 % cover: previously nothing rendered, now the disc is
  present with the correct label ("waxing gibbous, 94 % lit").
- No colour changed — only opacity, size, and the visibility rule.

---

## 0.21.2

- **The halo around a lit icon fades in instead of popping.** It had been
  starting at 85 % opacity, so the ring appeared fully formed from one frame to
  the next. Measured from a phone screen recording of a room view: the icon's
  brightness jumped by 11 of 255 in a single frame, three times in 5.6 seconds,
  exactly 2.4 s apart — the halo's own period. Everything else in the animation
  moved by less than 1.5 per frame, so that one pop was the entire "jerky"
  impression. The ring now grows out of nothing over the first fifth of the
  cycle, travels, fades, and rests before the next beat. Frame-accurate figures
  after the change: the steepest step is 0.046 of opacity per frame instead of
  0.85, and the icon underneath was already smooth (0.008 opacity and 0.001
  scale per frame).
- **Per-keyframe easing.** The card asks for `ease-out`, which is fastest at the
  start — exactly where a ring must be gentlest. The fade-in carries its own
  `ease-in-out` inside the keyframes, so the card's declaration stays untouched
  and nothing snaps at either end of the rise.


## 0.21.1

- **A flat series is drawn flat.** Where zero is the natural floor of a
  measurement — power, energy, illuminance, current, water, gas, cost, runtime —
  the chart is pinned to it. Without that, mini-graph scales to the range it
  finds, so a sensor sitting at 0.00 all day had its last digit of noise
  stretched over the full height and painted a bright hill where there was no
  traffic at all. Battery and humidity are pinned to 0–100 for the same reason.
- **No separate view for per-device network rates.** They are back in the list
  view with the other things a curve cannot describe: on a real installation
  most of those sensors read zero most of the time, which is exactly the case
  the paragraph above is about, and a view of two hundred empty charts earns
  nobody anything.


## 0.21.0

- **Every trend now says what it shows.** A chart with a title, two lines and a
  Min/Max block is not self-explanatory — the washing machine view was the proof:
  its "remaining time" plot drew the countdown and the elapsed time on top of
  each other, filled both, and crossed them into an X that means nothing. Each
  plot header carries a plain-language line under its title now, naming what the
  curve is and in which unit ("How far the radiator valve was open — 100 % is
  full heat, 0 % is shut"). The wording is checked against the entity's real
  unit, which is how twenty-three captions that named the wrong one were caught.
- **The Min/Max block is gone.** It cost three lines above every chart and often
  said nothing at all — a socket that was off all day reported "Min 0 W 18:40 /
  Max 0 W 18:40". The header already carries the current value and the axis the
  range.
- **Step-shaped quantities are no longer smoothed.** Valve positions, battery
  levels, fill levels and countdowns move in steps; drawing them as a soft curve
  invents values that were never measured.
- **Long windows are outlier-proof.** Thirty-day plots take one point every two
  hours and aggregate by median, so a single dropped radio reading no longer
  drags a battery curve to the floor.
- **A sensor that reports nothing reads as zero, not as its last value.** An
  appliance that goes `unknown` when idle used to leave its last number standing
  flat across the whole day.
- **The scan dot is back, and it rides on the curve.** A small bright dot travels
  along every trend, the way the old apexcharts series looked. Getting there was
  a lesson in what costs frames: a copy of the path with a travelling dash
  measured 60 → 6 fps on a room view (shifting a dash repaints the entire
  curve); moving a real circle with `<animateMotion>` inside the chart's own svg
  still cost 60 → 39 (the motion invalidates that whole gradient-filled
  drawing); the same circle on its own transparent layer above the chart costs
  nothing measurable — 60.4 fps with the dot and 60.4 without. A drop-shadow
  glow around it costs another 7 fps, so it wears a thin bright rim instead.
- **A sensor explorer made of small charts.** Every measurement in the house as
  its own tile — name, current value, a six-hour sparkline — two per row on a
  phone and six across on a desktop. `auto-entities` cannot build this
  (`mini-graph-card` needs an `entities` list, and auto-entities injects a
  single `entity`), so `tools/build_explorer.py` generates the views from the
  live states.
- **Measured limits, written down rather than guessed.** Roughly 250 tiles per
  view is the ceiling: 512 tiles measured 14 fps, 231 measured 34, 163 measured
  43. One glass card per class instead of one per tile is worth 18.5 → 44 fps.
  Per-device network rates alone halve whatever view they sit in, so they get a
  view of their own.
- **New template `aurora_plot_tile`** — the plot header squeezed for two-across
  tiles: the name takes the full width over two lines, the time window and the
  value share the row below. Same colours, no new tone.
- **The time axis picks its tick count from the card width**, so narrow tiles
  show "−6 h … now" instead of five labels wrapping into two lines of noise.


## 0.20.1

- **The sky moves on phones too.** It had been frozen outright below 700px —
  which is what made it look, on a handset, as though the animation simply died
  once the page finished updating: the card animates on first paint, then the
  shared stylesheet is adopted into its shadow root and `animation: none` wins.
  Measured in a phone-sized WebKit window: 60 fps frozen versus 58.6 fps with
  the whole scene running on the overview and 59.7 on the heaviest room view.
  Phone cards carry no `backdrop-filter` either, so nothing behind them is
  re-blurred per frame. What stays off there are the particle swarms — rain,
  snow, falling leaves, fireflies — because those are not one element each but
  dozens in bad weather, and they scale with the forecast rather than with the
  layout.

## 0.20.0

- **The sky moves again in Safari.** The whole scene — sun, drifting clouds,
  birds, swaying grass — had been frozen on WebKit since the performance pass,
  on the assumption that a full-screen animated layer was not worth a repaint
  per frame there. That was too blunt. Every animation in the scene moves
  `transform` or `opacity` only, and on WebKit the cards carry no
  `backdrop-filter` at all, so nothing behind them has to be re-blurred — the
  very thing that made an animated backdrop expensive does not apply. Measured
  with the scene running: 59 fps on the overview before and after, and no loss
  on the heaviest room view either. The compositor promotion that makes this
  true stays in place.
- **Lit icons breathe smoothly instead of stuttering.** A lamp that is on ran
  `aurora-breathe` and `aurora-flicker` at the same time — and both animated
  `opacity`, so the later one in the list won the property outright. The
  flicker's stepped candle keyframes were all you ever saw: measured, opacity
  sat at 1.00 for 2.6 s and then jumped to 0.66 in a single frame. The flicker
  now moves `scale` instead, so the two compose rather than fight, both stay on
  the compositor, and the largest change per frame drops from a visible step to
  0.008.
- **The halo ring on lamps and sockets is actually visible.** It was running
  correctly all along, just too faint to notice next to a lit border and a glow.
  A stronger variant (`aurora-halo-strong`) and a ring width variable
  (`--aurora-halo-width`, default 2px) give those tiles a ring that reads. Every
  other template keeps the original `aurora-halo` untouched.

## 0.19.0

- **The moon is real now.** It rises where the moon actually is (position
  computed from the installation's own latitude/longitude, no service, no extra
  integration), travels across the sky as the night goes on, and is drawn with
  its **true phase** — the lit part is a computed lune, so a waxing crescent
  looks like a waxing crescent. Hovering it names the phase and the illuminated
  percentage. It also appears at dusk when it is already up, and stays hidden
  below the horizon or behind thick cloud
- **The trend charts got their axes back.** Every chart now has a grid, a time
  axis underneath (`−24 h … now`, in days for longer spans), value labels on the
  left, and min/max with unit *and* the time they occurred. The helper draws the
  grid and the time axis itself — `mini-graph-card` has neither
- **Charts drawn finely, not chunkily**: 30 points per hour instead of 4, a
  1.4 px line with a soft static glow, so they read like the old chart tiles
  again
- **Charts standing next to each other are exactly the same height.** A legend
  costs vertical space, so charts that have one get a correspondingly shorter
  plot area — the cards line up either way
- Series that sit at a constant value (a full battery, a closed valve) are drawn
  on a fixed 0–100 scale without an area fill, instead of as one solid block
- **Any chart series with more than ~2000 points per day is drawn by
  mini-graph-card**, not apexcharts: fetching and laying out tens of thousands
  of raw points is what made the Overview take 150 s in Safari (**now 1.8 s**).
  Remaining apexcharts series are grouped into 2–10 minute averages

## 0.18.0

The 0.17.0 pass was measured in Chrome, and Chrome was never the problem: on
**Safari — and therefore on every browser on an iPhone, because Apple requires
WebKit there** — a room view took up to **160 seconds** to finish and scrolled
at **4 fps**. Measured in real WebKit this time.

- **Per-room trend charts now use `mini-graph-card` instead of
  `apexcharts-card`.** In WebKit a room view of 92 cards with four apexcharts
  took 160 s; without the charts, 2.3 s; with mini-graph, **4.7 s and 53 fps**.
  The charts are not slow by themselves — the same four in a view of their own
  render in 1 s. ApexCharts forces layout measurements while drawing and WebKit
  re-lays-out the whole page for each one, so the cost is charts × page
  complexity. The analysis views (Overview, Energy, Network, Radio) keep
  apexcharts: there the charts *are* the content and the views are small.
  Bar charts stay on apexcharts too — mini-graph has no equivalent
- **Safari and iOS now get the phone treatment at any window size**: no
  per-card backdrop blur (WebKit re-resolves every blurred card against the
  full-screen backdrop while scrolling), a still sky, and the sky promoted to
  its own layer
- **Idle decoration no longer animates anywhere** — floating, swinging,
  shimmering icons. Measured in Chrome, they were half of the CPU spent while
  scrolling a room view (17 % → 7 %). Animations that carry meaning all stay: a
  light that is on breathes and wears its halo, a low battery blinks, an open
  window pulses, an open valve spins, an active automation wobbles
- **`will-change` only on elements that actually animate.** Setting it on every
  icon promoted 76 elements per room view to their own GPU layer and was the
  only source of dropped frames while scrolling

## 0.17.0

Performance release — room views were slow to open and could take the Home
Assistant companion app down on a phone. Everything below was measured on a
real installation (1450 entities) with Chrome in phone emulation (390×844 at
3× device pixels, CPU throttled 4×), against the same installation's
stock dashboard as the reference.

- **One shared stylesheet instead of a copy per card.** The effects helper used
  to append its `<style>` block to every card's shadow root. A room view holds
  ~100 cards, so the browser had to parse and re-match **428 kB of duplicated
  CSS in 175 stylesheets**. It is now a single constructable `CSSStyleSheet`
  adopted by every root: **89 kB in 13 stylesheets**. Opening a room view went
  from 1.8–3.6 s to 0.8–2.2 s, and one view that never settled at all (43 s)
  now opens in 0.8 s
- **`aurora_base` no longer ships `extra_styles`.** button-card copies a
  template's `extra_styles` into every card that inherits it — ~90 copies per
  room of a keyframe block the helper already provides, including an outdated
  `box-shadow` halo that 0.13.0 had replaced for being a paint animation
- **Counter chips no longer scan every entity.** Each chip ran
  `Object.values(hass.states)` — through button-card's proxy, that is one
  property read per entity, three times per chip (text, colour, animation), on
  every render. They now pre-filter by domain on the key first. On the Overview
  this alone took idle CPU from **~46 % to ~20 %**
- **`aurora-breathe` no longer animates `drop-shadow()`.** The glow is now
  static and only its opacity breathes — same look, on the compositor. In a
  room with several lights on this was worth ~40 % of that view's CPU
- **Phone mode.** Under 700 px the cards drop their backdrop blur (each blurred
  card is its own compositing layer plus a snapshot of everything behind it, at
  3× device pixels) and become slightly more opaque instead; the sky keeps its
  picture but stops moving; idle decoration (floating, swinging, shimmering
  icons) stops. Animations that *mean* something — a blinking low battery, a
  pulsing open window, the halo on a light that is on — keep running
- **The clock/weather card gets a still icon on phones.** Its animated icons are
  SVG images that animate inside their own image document, so neither CSS nor
  JavaScript can pause them — they repainted continuously and measured ~20 % CPU
  on their own. The card is now declared twice behind `conditional` cards with a
  `screen` condition, animated above 700 px, still below
- Measured result: a room view is now **4.9 % idle CPU against the stock
  dashboard's 5.5 %**, and the Overview 19.6 % against 7.6 %

## 0.16.0

- **Per-room trend charts**: every room view now ends with a *Trends* section —
  actual vs. target temperature and the valve position over 24 h, in the same
  mission-control style as the rest
- **The WAN chart header now shows total throughput** (down + up) instead of
  just the download figure the header entity happened to carry
- **Plot headers no longer print `NaN`** when a sensor is unknown (a washing
  machine that is not running, a counter that has not started) — they show `—`
- **The Phone view is gone.** With one view per room, Home Assistant already
  lays every tab out well on a phone; a separate mobile tab was one more place
  to keep in sync for no gain

## 0.15.0

- **The sky now reflects the weather at your location.** The palette follows
  the condition, the number of clouds follows `cloud_coverage`, their speed
  follows the real `wind_speed`, and rain, snow, fog and lightning are drawn on
  top while the sun fades out behind thick cover
- **A seasonal meadow instead of a dark hill silhouette.** Fresh green with
  spring flowers, deep green with poppies in summer, golden with falling leaves
  in autumn, snow-covered in winter — plus a hand-drawn tree line on the
  horizon, grass swaying along the bottom edge, birds on calm days and
  fireflies on summer nights. Set the sky template's `season` variable to pin
  one instead of following the month
- **The sky switch is now a visible row of four labelled buttons** (Auto / Day
  / Dusk / Night) under the status card, with the active one lit. The previous
  cycle-through tile was simply not recognised as a switch
- New **weather tile** showing the current condition
- Section headings get a soft text shadow from the effects helper, so they stay
  readable over a bright sky or a snow-covered meadow
- Measured: every weather condition lands in the same 15–25 % idle-CPU band as
  before — heavy rain is the *lowest* reading, so the spread is noise

## 0.14.1

- Night sky polish: the moon is larger, sits just below the header where a gap
  usually remains, and has a tighter glow plus an inset shadow — behind a glass
  card the backdrop blur otherwise smeared it into a featureless bright spot.
  Day clouds are a touch more present

## 0.14.0

- **A sky that follows the sun.** Three hand-drawn full-screen scenes — Day
  (blue sky, drifting clouds, rotating sun rays), Dusk (violet to amber with
  the first stars) and Night (drifting constellations plus a moon). It switches
  automatically with the real sun elevation or by hand via the new
  `input_select.sky_mode` helper and the *Sky* tile. In Day and Dusk the sun is
  placed by the real azimuth and elevation. Everything is CSS gradients and
  hand-placed SVG points — no third-party artwork and no image files
- **House traffic light** (`aurora_status`): one card at the top of the
  Overview that surfaces what needs attention — window open while that room is
  heating, low batteries, device faults, laundry finished, lights on with
  nobody home, unusual power draw, pending updates, holiday mode. When nothing
  is pending it reads *All clear* and the ring stops pulsing. All checks run
  client-side; devices to ignore and the fault sensors to watch are explicit
  variables, so "since boot" flags cannot make the card red forever
- **Phone view**: one compact tab (status, quick switches, room temperatures,
  what is on, what is open) for use away from the desk
- Room tiles no longer truncate their name on a phone
- Fixed the open-windows list in the new views: `auto-entities` has no
  top-level `device_class` rule — the device class belongs under `attributes:`

## 0.13.0

Performance release — measured, not guessed (Chrome `Performance.getMetrics`,
15 s idle, 1450-entity installation).

- **One view per room** instead of a single view holding all of them:
  **~73 % → 9–29 % CPU while idle**. The Smart Home tab is now a light overview
  (key figures + one tile per room) that links into each room's own view
- `triggers_update: all` removed from the room and automation templates and
  replaced with explicit entity lists on the counter chips — this alone took
  the dashboard from 120 style recalculations per second down to HA's own
  baseline
- Animations reworked to stay on the compositor: the halo ring is now a scaled
  pseudo element instead of an animated `box-shadow`, scene shimmer uses
  `opacity`/`transform` instead of `filter`, and animated icons get their own
  layer. Animating paint properties inside a `backdrop-filter` card forces the
  blur to be recomputed every frame — one permanently pulsing badge cost 9 % CPU
- The window badge only pulses when a window is actually open
- Cards scrolled out of view have their animations paused (IntersectionObserver)
- Grid columns are now driven by a `ResizeObserver` instead of a one-off
  measurement, so a grid that gets its real width late is corrected

## 0.12.0

- **Smart Home view rebuilt**: one section per room with three columns —
  climate (thermostat, setpoint slider, valve, batteries, window), light +
  scenes, switches + media + automations. Lights, scenes, switches and
  automations are discovered **by area**; room group entities are excluded so
  a room is not counted twice
- New **Automations** view: every automation as a toggle tile, plus scripts,
  toggle helpers and number helpers
- New templates: `aurora_automation` (wobbling robot), `aurora_valve` (icon
  spins faster the wider the valve is open), `aurora_action` (script runner),
  `aurora_group_header`
- **Every icon animates** — shared keyframe library shipped by
  `aurora-effects.js` (v1.5.0) into every card shadow root, so child templates
  can use the animations even though their `extra_styles` replaces the parent's
- `aurora_metric` now rounds raw values (4.57999992370605 kWh → 4.58 kWh) and
  lets Home Assistant translate enum states
- **Responsive rewrite**: grid columns are now derived from the measured width
  instead of viewport breakpoints, so a grid inside a narrow inner column gets
  the same treatment as one on a phone

## 0.11.0

- New **Radio** view: BLE scanner cards with a rotating radar sweep
  (`aurora_radar` template), every `signal_strength` sensor auto-discovered as
  a traffic-light dBm tile that pulses when weak (`aurora_signal` template),
  plus RSSI history charts
- **Glass 2.0** (`aurora-effects.js` v1.3.0): stronger backdrop blur with
  saturation boost, a diagonal light sheen and top-edge highlight on top-level
  cards; cards nested inside `stack-in-card` stay blur-only so a tile reads as
  one pane of glass

## 0.10.0

- New **Smart Home** view: one glass card per room with a monospace room
  header (live temperature, pulsing *window open* badge via the new
  `aurora_room` button-card template), the native Home Assistant thermostat
  dial as the heating control, animated light/switch tile grids, and optional
  media player rows
- Summary chips on top: average room temperature, heating active, windows
  open, lights on (all computed client-side)
- Rooms are laid out as three masonry-style columns that collapse to a single
  column on phones (handled by `aurora-effects.js`)

## 0.9.2

- One-click install: HACS support for the effects helper (`hacs.json`,
  helper moved to `dist/`) and an `install.sh` that sets up theme, helper,
  and dashboard YAML in one command
- License changed from MIT to a source-available "use only" license

## 0.9.1

- Responsive layout on phones/tablets: `aurora-effects.js` now reduces fixed
  grid columns on narrow screens (chart/clock groups collapse to one column,
  button grids to 3/2 columns at 900/600 px)
- Fluid plot-header typography (`clamp()`), no more truncated labels on mobile

## 0.9.0

Initial version.

- Aurora theme (Catppuccin Mocha, glass cards, static aurora gradient background)
- 7 views: Overview, Lights, Climate, Energy, Network, System, Sensor Explorer
- `aurora-effects.js`: dependency-free helper for glass blur, the scan glow-spot
  on charts, and legend cleanup — no card-mod required
- Animated constellation background (inline SVG, drift + twinkle,
  `prefers-reduced-motion` aware)
- Mission-control chart tiles: monospace header, glowing live value, neon
  step-lines with native ApexCharts drop-shadow glow and a travelling scan pulse
- Animated button-card templates: breathing lights with pulsing halo, switches,
  scenes, persons, windows, batteries, metric tiles, counter chips
- Auto-discovery throughout (auto-entities): lights, switches, scenes, climate,
  windows, batteries, RSSI, trackers, updates, and an Explorer covering every
  sensor by device class
- Zero backend Jinja card templates by design (performance-safe)
