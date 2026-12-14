#!/usr/bin/env python3
"""Build the "Car" view of an Aurora dashboard.

The view reads one car whose entities share a prefix, e.g. ``car`` gives
``sensor.car_battery``, ``binary_sensor.car_charging``,
``device_tracker.car_location`` ... (the suffix list is in README, section
"Car view"). It never adds a control: no lock, climate, charge or wake button,
only values, so the car cannot be changed from the dashboard by a stray tap.

What it builds:

* a hero card (template ``aurora_car``): the car from above with the battery
  filling up, a charging flow, tyre pressures at the wheels, open doors,
  hatches and windows, the lock, and a status line;
* seven blocks of tiles (``aurora_car_value``) grouped by topic, plus the
  service ring (``aurora_service``);
* trends: charge level, range, charging power, temperatures, tyre pressures,
  odometer, and two bar charts (distance per day, energy charged per day).

Tile counts per block are chosen so that no row is left with a gap: with three
columns a rest of one spans the whole row (the helper does that), a rest of two
would leave a hole, so every block has 3n or 3n+1 tiles.

Usage::

    python3 tools/build_car_view.py --prefix car --lang en > car_view.yaml
    python3 tools/build_car_view.py --prefix my_car --lang de --title "My car" \
        --charger-energy sensor.charger_energy_today --charger-power sensor.charger_power --format json

The output is one view (YAML or JSON). Paste it into ``views:`` of your
dashboard, or send it with ``lovelace/config/save`` after reading the current
config.
"""
import argparse
import json
import sys

import yaml

TXT = {
    "en": {
        "view": "Car", "sub": "Everything at a glance",
        "bat": "Battery & charging", "ses": "Charging & consumption", "cli": "Climate & cabin",
        "seat": "Seats & steering wheel", "door": "Doors, lock & security", "drive": "Driving & location",
        "svc": "Service & tyres", "sw": "Software & connection", "trends": "Trends",
        "soc": "Charge", "range": "Range", "cstate": "Charging", "power": "Power",
        "remain": "Time left", "eta": "Done at", "limit": "Limit", "climit": "Max current",
        "current": "Current", "voltage": "Voltage", "port": "Charge port", "preheat": "Preheating",
        "lastkwh": "Last charge", "lastmin": "Duration", "lastkm": "+Range", "fastkm": "Fast +km",
        "home": "Charger today", "plug": "Cable", "parkd": "Parked today", "parky": "Parked y'day",
        "drop": "Loss today", "cap": "Usable", "perkm": "Per 100 km", "odo": "Odometer", "rtype": "Estimate",
        "cabin": "Inside", "set": "Set", "ac": "Climate", "auto": "Auto", "fan": "Fan",
        "defrost": "Defrost", "mirror": "Mirrors", "qwarm": "Quick heat", "qcool": "Quick cool",
        "sched": "Schedules", "next": "Next start", "outside": "Outside", "preon": "Pre-run",
        "sdrv": "Driver", "spas": "Passenger", "wheel": "Wheel", "srl": "Rear left",
        "srr": "Rear right", "vdrv": "Vent left", "vpas": "Vent right",
        "dfl": "Driver door", "dfr": "Front right", "drl": "Rear left", "drr": "Rear right",
        "trunk": "Tailgate", "bonnet": "Front trunk", "windows": "Windows", "lock": "Lock",
        "sentinel": "Sentry", "cam": "Camera", "socket": "Socket", "stimer": "Socket timer", "tlock": "Short lock",
        "gear": "Gear", "speed": "Speed", "mode": "Mode", "where": "Location", "weather": "Weather",
        "heading": "Heading",
        "tfl": "Front left", "tfr": "Front right", "trl": "Rear left", "trr": "Rear right",
        "os": "Software", "ota": "Update", "otachk": "Checked", "autoup": "Auto update",
        "model": "Model year", "plant": "Plant", "live": "Live link", "cred": "Login", "poll": "Polling",
        "lastdata": "Last data", "nextpoll": "Next poll", "renew": "Renewed", "caps": "Remote functions",
        "p_soc7": "Charge level · 7 d", "p_soc30": "Charge level · 30 d", "p_rng7": "Range · 7 d",
        "p_rng30": "Range · 30 d", "p_pwr": "Charging power · 7 d", "p_tmp": "Inside & outside · 7 d",
        "p_tyre": "Tyre pressure · 7 d", "p_park": "Parked loss per day · 30 d", "p_km": "Distance per day · 30 d",
        "p_kwh": "Charged at home per day · 30 d",
        "l_soc7": "Battery level in percent — rises while charging, falls while driving",
        "l_soc30": "Lowest and highest level per day — how deep it goes before charging", "lo": "Lowest", "hi": "Highest", "avg": "Average",
        "l_rng7": "Range the car itself expects at the current level",
        "l_rng30": "Average range per day — winter and summer show here",
        "l_pwr": "Charging power in kW; each block is one charge",
        "l_pwr2": "Home charger (area) and car (line) in kW, hourly peak; each block is one charge",
        "wallbox": "Home charger",
        "l_tmp": "Cabin temperature and the weather at the car",
        "l_tyre": "All four wheels in bar — one line drifting away means a slow leak",
        "l_park": "Energy the parked car used per day (standby, guard, climate)", "l_km": "Kilometres driven per day",
        "l_kwh": "Energy the home charger delivered per day",
        "total30": "30 days total", "tyres": "Tyres",
    },
    "de": {
        "view": "Auto", "sub": "Alles im Blick",
        "bat": "Akku & Laden", "ses": "Ladevorgänge & Verbrauch", "cli": "Klima & Innenraum",
        "seat": "Sitze & Lenkrad", "door": "Türen, Schloss & Sicherheit", "drive": "Fahren & Standort",
        "svc": "Wartung & Reifen", "sw": "Software & Verbindung", "trends": "Verläufe",
        "soc": "Ladezustand", "range": "Reichweite", "cstate": "Ladestatus", "power": "Ladeleistung",
        "remain": "Restzeit", "eta": "Fertig um", "limit": "Ladegrenze", "climit": "Stromgrenze",
        "current": "Ladestrom", "voltage": "Spannung", "port": "Ladeklappe", "preheat": "Vorwärmung",
        "lastkwh": "Letzte Ladung", "lastmin": "Ladedauer", "lastkm": "+Reichweite",
        "fastkm": "Schnell +km", "home": "Wallbox heute", "plug": "Kabel", "parkd": "Stand heute",
        "parky": "Stand gestern", "drop": "Verlust heute", "cap": "Akku nutzbar",
        "perkm": "je 100 km", "odo": "km-Stand", "rtype": "Prognose",
        "cabin": "Innen", "set": "Soll", "ac": "Klimaanlage", "auto": "Automatik", "fan": "Lüfter",
        "defrost": "Entfrostung", "mirror": "Spiegel", "qwarm": "Schnellheizen", "qcool": "Schnellkühlen",
        "sched": "Zeitpläne", "next": "Startzeit", "outside": "Außen", "preon": "Vorlauf",
        "sdrv": "Fahrersitz", "spas": "Beifahrersitz", "wheel": "Lenkrad", "srl": "Hinten links",
        "srr": "Hinten rechts", "vdrv": "Sitzlüftung L", "vpas": "Sitzlüftung R",
        "dfl": "Fahrertür", "dfr": "Beifahrertür", "drl": "Hinten links", "drr": "Hinten rechts",
        "trunk": "Kofferraum", "bonnet": "Frunk", "windows": "Fenster", "lock": "Schloss",
        "sentinel": "Wächter", "cam": "Kamera", "socket": "Steckdose", "stimer": "Dosen-Timer", "tlock": "Kurzsperre",
        "gear": "Gang", "speed": "Tempo", "mode": "Modus", "where": "Standort", "weather": "Wetter",
        "heading": "Richtung",
        "tfl": "Vorne links", "tfr": "Vorne rechts", "trl": "Hinten links", "trr": "Hinten rechts",
        "os": "Software", "ota": "Update", "otachk": "Geprüft", "autoup": "Auto-Update",
        "model": "Baujahr", "plant": "Werk", "live": "Live-Verbindung", "cred": "Anmeldung", "poll": "Abfrage",
        "lastdata": "Letzte Daten", "nextpoll": "Abfrage um", "renew": "Erneuert", "caps": "Fernbefehle",
        "p_soc7": "Ladezustand · 7 Tage", "p_soc30": "Ladezustand · 30 Tage", "p_rng7": "Reichweite · 7 Tage",
        "p_rng30": "Reichweite · 30 Tage", "p_pwr": "Ladeleistung · 7 Tage", "p_tmp": "Innen & außen · 7 Tage",
        "p_tyre": "Reifendruck · 7 Tage", "p_park": "Standverlust je Tag · 30 Tage", "p_km": "Gefahren je Tag · 30 Tage",
        "p_kwh": "Zu Hause geladen je Tag · 30 Tage",
        "l_soc7": "Akkustand in Prozent — steigt beim Laden, fällt beim Fahren",
        "l_soc30": "Tiefster und höchster Stand je Tag — wie tief der Akku vor dem Laden sinkt", "lo": "Tiefster", "hi": "Höchster", "avg": "Mittel",
        "l_rng7": "Reichweite, die das Auto beim aktuellen Stand selbst erwartet",
        "l_rng30": "Mittlere Reichweite je Tag — Winter und Sommer sieht man hier",
        "l_pwr": "Ladeleistung in kW; jeder Block ist ein Ladevorgang",
        "l_pwr2": "Wallbox (Fläche) und Auto (Linie) in kW, Höchstwert je Stunde; jeder Block ist eine Ladung",
        "wallbox": "Wallbox",
        "l_tmp": "Innenraum und Wetter am Standort des Autos",
        "l_tyre": "Alle vier Räder in bar — läuft eine Linie davon, verliert ein Reifen Luft",
        "l_park": "Was das parkende Auto je Tag verbraucht hat (Standby, Wächter, Klima)", "l_km": "Gefahrene Kilometer je Tag",
        "l_kwh": "Energie, die die Wallbox zu Hause je Tag geliefert hat",
        "total30": "30 Tage gesamt", "tyres": "Reifen",
    },
}

GREEN, TEAL, SKY, BLUE, PEACH, MAUVE, YELLOW, PINK = (
    "#a6e3a1", "#94e2d5", "#89dceb", "#89b4fa", "#fab387", "#cba6f7", "#f9e2af", "#f5c2e7")


def bg(hex_color):
    h = hex_color.lstrip("#")
    return "rgba(%d,%d,%d,0.10)" % (int(h[0:2], 16), int(h[2:4], 16), int(h[4:6], 16))


# header value: localized number with unit (unit "days" translated), else a short word, else HA's own text
HEAD_STATE = (
    "[[[\n"
    "  if (entity == null) return '—';\n"
    "  const lang = String((hass.locale && hass.locale.language) || hass.language || 'en');\n"
    "  const de = lang.toLowerCase().startsWith('de');\n"
    "  const st = entity?.state;\n"
    "  if (st === 'unknown' || st === 'unavailable') return '—';\n"
    "  const v = parseFloat(st);\n"
    "  if (isNaN(v)) {\n"
    "    const W = de ? {Disconnected: 'Getrennt', Idle: 'Bereit', Charging: 'Lädt'} : {Disconnected: 'Unplugged'};\n"
    "    if (W[st]) return W[st].toUpperCase();\n"
    "    try { return String(hass.formatEntityState(entity)).toUpperCase(); } catch (e) { return String(st).toUpperCase(); }\n"
    "  }\n"
    "  let u = entity?.attributes?.unit_of_measurement || '';\n"
    "  if (u === 'days' && de) u = 'Tage';\n"
    "  let txt; try { txt = new Intl.NumberFormat(lang, {maximumFractionDigits: Math.abs(v) >= 100 ? 0 : 1}).format(v); } catch (e) { txt = String(v); }\n"
    "  return txt + (u ? ' ' + u : '');\n"
    "]]]\n")

PLOT_STATE = (
    "[[[\n"
    "  const v = parseFloat(entity?.state);\n"
    "  if (isNaN(v)) return '—';\n"
    "  const lang = String((hass.locale && hass.locale.language) || hass.language || 'en');\n"
    "  const u = entity?.attributes?.unit_of_measurement || '';\n"
    "  if (u === 'kPa') { try { return new Intl.NumberFormat(lang, {minimumFractionDigits: 2, maximumFractionDigits: 2}).format(v / 100) + ' bar'; } catch (e) { return (v / 100).toFixed(2) + ' bar'; } }\n"
    "  let txt; try { txt = new Intl.NumberFormat(lang, {maximumFractionDigits: Math.abs(v) >= 100 ? 0 : 1}).format(v); } catch (e) { txt = String(v); }\n"
    "  return txt + (u ? ' ' + u : '');\n"
    "]]]\n")


class Builder:
    def __init__(self, prefix, lang, title, charger_energy, charger_power=""):
        self.p = prefix
        self.t = TXT[lang]
        self.lang = lang
        self.title = title
        self.charger = charger_energy
        self.charger_power = charger_power

    def e(self, domain, suffix):
        return "%s.%s_%s" % (domain, self.p, suffix)

    def tile(self, domain, suffix, key, icon, accent, fmt="", attr="", unit="", dec="", alert="", entity=None):
        var = {"accent": accent, "accent_bg": bg(accent), "car": self.p}
        if fmt:
            var["fmt"] = fmt
        if attr:
            var["attr"] = attr
        if unit:
            var["unit"] = unit
        if dec != "":
            var["dec"] = dec
        if alert:
            var["alert"] = alert
        return {"type": "custom:button-card", "template": "aurora_car_value",
                "entity": entity or self.e(domain, suffix), "name": self.t[key], "icon": icon,
                "variables": var}

    def head(self, domain, suffix, key, icon, accent, entity=None, show_state=True):
        card = {"type": "custom:button-card", "template": "aurora_room", "entity": entity or self.e(domain, suffix),
                "name": self.t[key], "icon": icon,
                "state_display": HEAD_STATE if show_state else "[[[ return ''; ]]]\n",
                "variables": {"accent": accent, "accent_bg": bg(accent)}}
        return card

    def sub(self, key, icon, accent):
        return {"type": "custom:button-card", "template": "aurora_group_header", "name": self.t[key],
                "icon": icon, "variables": {"accent": accent}}

    @staticmethod
    def grid(cards, columns=3):
        return {"type": "grid", "columns": columns, "square": False, "cards": cards}

    @staticmethod
    def stack(*cards):
        return {"type": "custom:stack-in-card", "mode": "vertical", "cards": list(cards)}

    # ------------------------------------------------------------------ blocks
    # Every value appears once: what a block header shows is not repeated as a tile.
    def battery(self):
        a = GREEN
        return self.stack(
            self.head("sensor", "charging_state", "bat", "mdi:battery-charging-high", a),
            self.grid([
                self.tile("sensor", "battery", "soc", "mdi:battery-high", a, dec=0),
                self.tile("sensor", "range", "range", "mdi:map-marker-distance", a, dec=0),
                self.tile("sensor", "charge_power", "power", "mdi:flash", a, dec=1),
                self.tile("sensor", "charge_time_remaining", "remain", "mdi:timer-sand", a, fmt="min"),
                self.tile("sensor", "charge_time_remaining", "eta", "mdi:clock-check-outline", a, fmt="eta"),
                self.tile("sensor", "max_charge", "limit", "mdi:battery-arrow-up", a, dec=0),
                self.tile("sensor", "charge_current_limit", "climit", "mdi:current-ac", a, unit="A", dec=0),
                self.tile("sensor", "charge_current", "current", "mdi:current-dc", a, dec=1),
                self.tile("sensor", "charge_voltage", "voltage", "mdi:sine-wave", a, dec=0),
                self.tile("sensor", "charge_port", "port", "mdi:ev-station", a, fmt="word"),
                self.tile("binary_sensor", "plugged_in", "plug", "mdi:power-plug", a, fmt="state"),
                self.tile("binary_sensor", "battery_preheating", "preheat", "mdi:heat-wave", a, fmt="state"),
            ]))

    def sessions(self):
        a = TEAL
        tiles = [
            self.tile("sensor", "last_charge_energy", "lastkwh", "mdi:battery-plus", a, dec=1),
            self.tile("sensor", "last_charge_duration", "lastmin", "mdi:timer-outline", a, fmt="min"),
            self.tile("sensor", "last_charge_range_added", "lastkm", "mdi:map-marker-plus", a, unit="km", dec=0),
            self.tile("sensor", "fast_charge_added_range", "fastkm", "mdi:lightning-bolt-circle", a, unit="km", dec=0),
            self.tile("sensor", "range", "perkm", "mdi:speedometer", a, fmt="perkm"),
            self.tile("sensor", "parked_consumption", "parkd", "mdi:battery-clock", a, dec=1),
            self.tile("sensor", "parked_consumption", "parky", "mdi:battery-clock-outline", a, attr="yesterday_kwh", unit="kWh", dec=1),
            self.tile("sensor", "parked_consumption", "drop", "mdi:battery-minus", a, attr="soc_drop_percent_today", unit="%", dec=1),
            self.tile("sensor", "parked_consumption", "cap", "mdi:battery", a, attr="usable_battery_kwh", unit="kWh", dec=0),
        ]
        if self.charger:
            # 10 tiles either way (3+3+3+1): the home charger takes the place of the range estimate type
            tiles.insert(5, self.tile("", "", "home", "mdi:home-lightning-bolt", a, dec=1, entity=self.charger))
        else:
            tiles.append(self.tile("sensor", "range_type", "rtype", "mdi:chart-bell-curve", a, fmt="word"))
        return self.stack(self.head("sensor", "last_charge_energy", "ses", "mdi:ev-station", a, show_state=False),
                          self.grid(tiles))

    def climate(self):
        a, b = SKY, PEACH
        return self.stack(
            self.head("sensor", "cabin_temperature", "cli", "mdi:car-seat-heater", a),
            self.grid([
                self.tile("sensor", "set_temperature", "set", "mdi:thermometer-lines", a, dec=1),
                self.tile("sensor", "weather_at_vehicle", "outside", "mdi:thermometer-low", a, dec=1),
                self.tile("binary_sensor", "climate", "ac", "mdi:air-conditioner", a, fmt="run"),
                self.tile("binary_sensor", "climate_auto", "auto", "mdi:fan-auto", a, fmt="state"),
                self.tile("sensor", "hvac_fan_speed", "fan", "mdi:fan", a, fmt="level"),
                self.tile("binary_sensor", "defrost", "defrost", "mdi:car-defrost-front", a, fmt="state"),
                self.tile("binary_sensor", "mirror_heating", "mirror", "mdi:car-side", a, fmt="state"),
                self.tile("sensor", "hvac_quick_warm", "qwarm", "mdi:sun-thermometer", a, fmt="onoff"),
                self.tile("sensor", "hvac_quick_cool", "qcool", "mdi:snowflake-thermometer", a, fmt="onoff"),
                self.tile("sensor", "hvac_schedules", "sched", "mdi:calendar-clock", a, dec=0),
                self.tile("sensor", "hvac_schedules", "next", "mdi:clock-start", a, attr="next_start_time", fmt="time"),
                self.tile("sensor", "left_comfort_preon_countdown", "preon", "mdi:timer-play-outline", a, fmt="sec"),
            ]),
            self.sub("seat", "mdi:car-seat-heater", b),
            self.grid([
                self.tile("sensor", "driver_seat_heating", "sdrv", "mdi:car-seat-heater", b, fmt="level"),
                self.tile("sensor", "passenger_seat_heating", "spas", "mdi:car-seat-heater", b, fmt="level"),
                self.tile("sensor", "steering_wheel_heating", "wheel", "mdi:steering", b, fmt="level"),
                self.tile("sensor", "left_rear_seat_heating", "srl", "mdi:car-seat-heater", b, fmt="level"),
                self.tile("sensor", "right_rear_seat_heating", "srr", "mdi:car-seat-heater", b, fmt="level"),
                self.tile("sensor", "driver_seat_ventilation", "vdrv", "mdi:car-seat-cooler", b, fmt="level"),
                self.tile("sensor", "passenger_seat_ventilation", "vpas", "mdi:car-seat-cooler", b, fmt="level"),
            ]))

    def doors(self):
        a, b = YELLOW, BLUE
        return self.stack(
            self.head("binary_sensor", "lock", "door", "mdi:car-door-lock", a),
            self.grid([
                self.tile("binary_sensor", "driver_door", "dfl", "mdi:car-door", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "passenger_door", "dfr", "mdi:car-door", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "rear_left_door", "drl", "mdi:car-door", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "rear_right_door", "drr", "mdi:car-door", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "trunk", "trunk", "mdi:car-back", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "bonnet", "bonnet", "mdi:car-select", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "windows", "windows", "mdi:car-door", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "temporary_lock", "tlock", "mdi:lock-clock", a, fmt="state", alert="on"),
                self.tile("binary_sensor", "sentinel_mode", "sentinel", "mdi:shield-car", a, fmt="state"),
                self.tile("binary_sensor", "x_guard_camera", "cam", "mdi:cctv", a, fmt="state"),
                self.tile("binary_sensor", "trunk_power", "socket", "mdi:power-socket-eu", a, fmt="state"),
                self.tile("sensor", "trunk_power_timer", "stimer", "mdi:timer-cog-outline", a, fmt="min"),
            ]),
            self.sub("drive", "mdi:steering", b),
            self.grid([
                self.tile("sensor", "shift_state", "gear", "mdi:car-shift-pattern", b, fmt="word"),
                self.tile("sensor", "speed", "speed", "mdi:speedometer", b, dec=0),
                self.tile("sensor", "vehicle_mode", "mode", "mdi:car-info", b, fmt="word"),
                self.tile("", "", "where", "mdi:map-marker", b, fmt="word", entity=self.e("device_tracker", "location")),
                self.tile("sensor", "heading", "heading", "mdi:compass-outline", b, fmt="compass"),
                self.tile("sensor", "weather_at_vehicle", "weather", "mdi:weather-partly-snowy-rainy", b, attr="condition", fmt="sky"),
                self.tile("sensor", "odometer", "odo", "mdi:counter", b, dec=0),
            ]))

    def service(self):
        a = MAUVE
        return self.stack(
            self.head("sensor", "next_maintenance", "svc", "mdi:car-wrench", a, show_state=False),
            {"type": "custom:button-card", "template": "aurora_service", "entity": self.e("sensor", "next_maintenance")},
            self.grid([
                self.tile("sensor", "tyre_pressure_front_left", "tfl", "mdi:tire", a, fmt="bar"),
                self.tile("sensor", "tyre_pressure_front_right", "tfr", "mdi:tire", a, fmt="bar"),
                self.tile("sensor", "tyre_pressure_rear_left", "trl", "mdi:tire", a, fmt="bar"),
                self.tile("sensor", "tyre_pressure_rear_right", "trr", "mdi:tire", a, fmt="bar"),
            ], columns=2))

    def software(self):
        a = PINK
        return self.stack(
            self.head("binary_sensor", "mqtt_connected", "sw", "mdi:access-point-network", a),
            self.grid([
                self.tile("sensor", "xos_version", "os", "mdi:chip", a, fmt="version"),
                self.tile("sensor", "ota_status", "ota", "mdi:update", a, fmt="word"),
                self.tile("sensor", "ota_last_checked", "otachk", "mdi:clock-check-outline", a, fmt="time"),
                self.tile("sensor", "ota_update", "autoup", "mdi:autorenew", a, attr="auto_upgrade", fmt="word"),
                self.tile("sensor", "vehicle_identity", "model", "mdi:calendar-star", a, attr="model_year", fmt="text"),
                self.tile("sensor", "vehicle_identity", "plant", "mdi:factory", a, attr="plant", fmt="short"),
                self.tile("binary_sensor", "credentials_valid", "cred", "mdi:account-key", a, fmt="state", alert="off"),
                self.tile("sensor", "polling_status", "poll", "mdi:sync-circle", a, fmt="word"),
                self.tile("sensor", "last_data_update", "lastdata", "mdi:clock-outline", a, fmt="time"),
                self.tile("sensor", "next_poll", "nextpoll", "mdi:timer-sand", a, fmt="time"),
                self.tile("sensor", "last_renewal", "renew", "mdi:key-change", a, fmt="time"),
                self.tile("sensor", "remote_capabilities", "caps", "mdi:remote", a, fmt="count"),
            ]))

    # ------------------------------------------------------------------ trends
    def plot(self, key, label, entities, accent, hours, pph, legend=False, lower=None, upper=None):
        head = {"type": "custom:button-card", "template": "aurora_plot_header", "entity": entities[0][0],
                "name": self.t[key], "label": self.t[label], "state_display": PLOT_STATE,
                "variables": {"accent": accent}}
        graph = {"type": "custom:mini-graph-card",
                 "entities": [{"entity": e, "name": n, "color": c} for e, n, c in entities],
                 "hours_to_show": hours, "points_per_hour": pph, "line_width": 1, "animate": False,
                 "hour24": True,
                 "show": {"name": False, "icon": False, "state": False, "legend": legend, "fill": "fade",
                          "labels": True, "extrema": False},
                 "smoothing": False, "height": 146}
        if lower is not None:
            graph["lower_bound"] = lower
        if upper is not None:
            graph["upper_bound"] = upper
        return self.stack(head, graph)

    def daily(self, key, label, entity, series, accent, unit, lower, upper):
        """30 days from long-term statistics (one point per day): history is purged after ~10 days."""
        head = {"type": "custom:button-card", "template": "aurora_plot_header", "entity": entity,
                "name": self.t[key], "label": self.t[label], "state_display": PLOT_STATE,
                "variables": {"accent": accent}}
        mono = "ui-monospace, SF Mono, Menlo, monospace"
        yaxis = {"show": True, "decimalsInFloat": 0, "tickAmount": 2,
                 "labels": {"style": {"colors": "#a6adc8", "fontSize": "9px", "fontFamily": mono}}}
        if lower is not None:
            yaxis["min"] = lower
        if upper is not None:
            yaxis["max"] = upper
        chart = {
            "type": "custom:apexcharts-card", "graph_span": "30d", "span": {"end": "day"},
            "header": {"show": False},
            "apex_config": {
                "chart": {"height": 168, "toolbar": {"show": False}, "background": "transparent",
                          "animations": {"enabled": False}, "parentHeightOffset": 0},
                "dataLabels": {"enabled": False},
                "stroke": {"curve": "straight"}, "markers": {"size": 2, "strokeWidth": 0},
                "grid": {"show": True, "borderColor": "rgba(166,173,200,0.12)", "strokeDashArray": 3,
                         "padding": {"top": 4, "left": 4, "right": 6, "bottom": 0}},
                "xaxis": {"axisBorder": {"show": False}, "axisTicks": {"show": False},
                          "labels": {"style": {"colors": "#a6adc8", "fontSize": "9px", "fontFamily": mono}}},
                "yaxis": yaxis,
                "legend": {"show": len(series) > 1, "fontSize": "11px", "labels": {"colors": "#a6adc8"},
                           "markers": {"width": 8, "height": 8}},
                "tooltip": {"enabled": True, "theme": "dark"}},
            "series": [
                {"entity": entity, "name": name, "type": "line", "color": color, "stroke_width": 2,
                 "statistics": {"type": stat, "period": "day", "align": "start"},
                 "float_precision": 0, "unit": " " + unit, "show": {"legend_value": False}}
                for stat, name, color in series],
            "update_interval": "15min", "show": {"loading": False}}
        return self.stack(head, chart)

    def hourly(self, key, label, series, accent, unit, decimals, lower=None, upper=None, head_entity=None):
        """7 days from hourly long-term statistics: light to load, and it can rescale a value
        (kPa -> bar, W -> kW), which a mini-graph cannot. ``series``: (entity, name, color, stat, kind, scale)."""
        head = {"type": "custom:button-card", "template": "aurora_plot_header", "entity": head_entity or series[0][0],
                "name": self.t[key], "label": self.t[label], "state_display": PLOT_STATE,
                "variables": {"accent": accent}}
        mono = "ui-monospace, SF Mono, Menlo, monospace"
        # card-level axis: it understands soft bounds ("~11" = at least 11, more if the data needs it)
        yaxis = {"decimals": decimals,
                 "apex_config": {"tickAmount": 2,
                                 "labels": {"style": {"colors": "#a6adc8", "fontSize": "9px", "fontFamily": mono}}}}
        if lower is not None:
            yaxis["min"] = lower
        if upper is not None:
            yaxis["max"] = upper
        out = []
        for entity, name, color, stat, kind, scale in series:
            ser = {"entity": entity, "name": name, "type": kind, "color": color, "stroke_width": 2 if kind == "line" else 1,
                   "statistics": {"type": stat, "period": "hour", "align": "start"},
                   "float_precision": decimals, "unit": " " + unit, "show": {"legend_value": False}}
            if scale != 1:
                ser["transform"] = "return x / %d;" % scale
            if kind == "area":
                ser["opacity"] = 0.35
            out.append(ser)
        chart = {
            "type": "custom:apexcharts-card", "graph_span": "7d", "span": {"end": "hour"},
            "header": {"show": False}, "yaxis": [yaxis],
            "apex_config": {
                "chart": {"height": 168, "toolbar": {"show": False}, "background": "transparent",
                          "animations": {"enabled": False}, "parentHeightOffset": 0},
                "dataLabels": {"enabled": False},
                "stroke": {"curve": "stepline"}, "markers": {"size": 0},
                "grid": {"show": True, "borderColor": "rgba(166,173,200,0.12)", "strokeDashArray": 3,
                         "padding": {"top": 4, "left": 4, "right": 6, "bottom": 0}},
                "xaxis": {"axisBorder": {"show": False}, "axisTicks": {"show": False},
                          "labels": {"style": {"colors": "#a6adc8", "fontSize": "9px", "fontFamily": mono}}},
                "legend": {"show": len(series) > 1, "fontSize": "11px", "labels": {"colors": "#a6adc8"},
                           "markers": {"width": 8, "height": 8}},
                "tooltip": {"enabled": True, "theme": "dark"}},
            "series": out,
            "update_interval": "15min", "show": {"loading": False}}
        return self.stack(head, chart)

    def bars(self, key, label, entity, accent, unit, show_state=True):
        head = {"type": "custom:button-card", "template": "aurora_plot_header", "entity": entity,
                "name": self.t[key], "label": self.t[label], "state_display": PLOT_STATE,
                "variables": {"accent": accent}}
        if not show_state:
            # the chart header already carries the 30-day total; the odometer reading sits in a tile
            head["show_state"] = False
        mono = "ui-monospace, SF Mono, Menlo, monospace"
        chart = {
            "type": "custom:apexcharts-card", "graph_span": "30d", "span": {"end": "day"},
            "header": {"show": True, "show_states": True, "colorize_states": True, "standard_format": False},
            "apex_config": {
                "chart": {"height": 168, "toolbar": {"show": False}, "background": "transparent",
                          "animations": {"enabled": False}, "parentHeightOffset": 0},
                "dataLabels": {"enabled": False},
                "plotOptions": {"bar": {"columnWidth": "70%", "borderRadius": 3}},
                "grid": {"show": False, "padding": {"top": 6, "left": 2, "right": 2, "bottom": 0}},
                "xaxis": {"axisBorder": {"show": False}, "axisTicks": {"show": False},
                          "labels": {"style": {"colors": "#a6adc8", "fontSize": "9px", "fontFamily": mono}}},
                "yaxis": {"show": False}, "legend": {"show": False},
                "tooltip": {"enabled": True, "theme": "dark"}},
            "series": [
                {"entity": entity, "name": unit + " / " + ("Tag" if self.lang == "de" else "day"),
                 "type": "column", "color": accent,
                 "statistics": {"type": "sum", "period": "hour"}, "group_by": {"func": "diff", "duration": "1d"},
                 "float_precision": 1, "show": {"in_header": False, "legend_value": False}},
                {"entity": entity, "name": self.t["total30"],
                 "statistics": {"type": "sum", "period": "hour"}, "group_by": {"func": "diff", "duration": "30d"},
                 "float_precision": 0, "unit": " " + unit,
                 "show": {"in_chart": False, "in_header": True, "legend_value": False},
                 "color": accent, "stroke_width": 1}],
            "update_interval": "15min", "show": {"loading": False}}
        return self.stack(head, chart)

    def trends(self):
        b = self.e("sensor", "battery")
        r = self.e("sensor", "range")
        tyres = [(self.e("sensor", "tyre_pressure_" + w), self.t[k], c, "mean", "line", 100) for w, k, c in (
            ("front_left", "tfl", GREEN), ("front_right", "tfr", SKY), ("rear_left", "trl", PEACH),
            ("rear_right", "trr", MAUVE))]
        car_power = self.e("sensor", "charge_power")
        if self.charger_power:
            # the car does not always report while it charges; the home charger's meter does
            power = self.hourly("p_pwr", "l_pwr2", [
                (self.charger_power, self.t["wallbox"], GREEN, "max", "area", 1000),
                (car_power, self.t["view"], TEAL, "max", "line", 1)], GREEN, "kW", 1, lower=0, upper="~11",
                head_entity=car_power)
        else:
            # a fixed scale: a flat line at 0 then reads "no charge", not an axis from 0 to 0
            power = self.plot("p_pwr", "l_pwr", [(car_power, self.t["power"], GREEN)], GREEN, 168, 6, lower=0, upper="~11")
        cards = [
            self.plot("p_soc7", "l_soc7", [(b, self.t["soc"], GREEN)], GREEN, 168, 2, lower=0, upper=100),
            self.daily("p_soc30", "l_soc30", b, [("min", self.t["lo"], PEACH), ("max", self.t["hi"], GREEN)], GREEN, "%", 0, 100),
            self.plot("p_rng7", "l_rng7", [(r, self.t["range"], TEAL)], TEAL, 168, 2, lower=0),
            self.daily("p_rng30", "l_rng30", r, [("mean", self.t["avg"], TEAL)], TEAL, "km", 0, None),
            power,
            self.plot("p_tmp", "l_tmp", [(self.e("sensor", "cabin_temperature"), self.t["cabin"], SKY),
                                         (self.e("sensor", "weather_at_vehicle"), self.t["outside"], BLUE)],
                      SKY, 168, 2, legend=True),
            self.hourly("p_tyre", "l_tyre", tyres, MAUVE, "bar", 2),
            self.bars("p_km", "l_km", self.e("sensor", "odometer"), BLUE, "km", show_state=False),
            self.bars("p_park", "l_park", self.e("sensor", "parked_consumption"), PEACH, "kWh"),
        ]
        if self.charger:
            cards.append(self.bars("p_kwh", "l_kwh", self.charger, GREEN, "kWh"))
        return cards

    def view(self, path):
        t = self.t
        title_card = {"type": "custom:button-card", "template": "aurora_view_title", "name": t["view"],
                      "icon": "mdi:car-electric", "label": t["sub"],
                      "variables": {"accent": GREEN}, "grid_options": {"columns": "full"}}
        hero = {"type": "custom:button-card", "template": "aurora_car",
                "variables": {"car": self.p}, "grid_options": {"columns": "full"}}
        if self.title:
            hero["variables"]["title"] = self.title
        blocks = {"type": "grid", "grid_options": {"columns": "full"}, "columns": 2, "square": False,
                  "cards": [self.battery(), self.sessions(), self.climate(), self.doors(),
                            self.service(), self.software()]}
        charts = self.trends()
        # an odd chart gets a row of its own instead of leaving a hole next to it
        tail = [dict(charts.pop(), grid_options={"columns": "full"})] if len(charts) % 2 else []
        trends = {"type": "grid", "grid_options": {"columns": "full"}, "columns": 2, "square": False,
                  "cards": charts}
        return {
            "title": t["view"], "path": path, "icon": "mdi:car-electric", "theme": "Aurora",
            "type": "sections", "max_columns": 3,
            "sections": [
                {"type": "grid", "column_span": 3, "cards": [
                    {"type": "custom:button-card", "template": "aurora_sky", "grid_options": {"columns": "full"}},
                    title_card, hero, blocks]},
                {"type": "grid", "column_span": 3, "cards": [
                    {"type": "heading", "heading": t["trends"], "heading_style": "title", "icon": "mdi:chart-areaspline"},
                    trends] + tail},
            ],
        }


def main(argv=None):
    ap = argparse.ArgumentParser(description=__doc__.split("\n")[0])
    ap.add_argument("--prefix", default="car", help="entity prefix, e.g. car -> sensor.car_battery")
    ap.add_argument("--lang", default="en", choices=sorted(TXT))
    ap.add_argument("--title", default="", help="name on the hero card (default: the vehicle identity sensor)")
    ap.add_argument("--path", default="", help="view path (default: car / auto)")
    ap.add_argument("--charger-energy", default="", help="optional: energy-today sensor of a home charger")
    ap.add_argument("--charger-power", default="", help="optional: power sensor (W) of a home charger")
    ap.add_argument("--format", default="yaml", choices=("yaml", "json"))
    a = ap.parse_args(argv)
    b = Builder(a.prefix, a.lang, a.title, a.charger_energy, a.charger_power)
    v = b.view(a.path or ("auto" if a.lang == "de" else "car"))
    if a.format == "json":
        json.dump(v, sys.stdout, ensure_ascii=False, indent=1)
    else:
        yaml.safe_dump([v], sys.stdout, allow_unicode=True, sort_keys=False, width=100)


if __name__ == "__main__":
    main()
