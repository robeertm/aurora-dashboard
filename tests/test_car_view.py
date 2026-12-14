"""Car view: the three car templates compute the right words and numbers, and the view stays read-only.

The JavaScript of the templates is evaluated in node with a hand-made `states`/`hass`, the same
way button-card calls it. The view in dashboard/aurora.yaml must be exactly what
tools/build_car_view.py prints, so the example and the generator never drift apart.
"""
import json
import pathlib
import shutil
import subprocess
import sys
import unittest

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent
DOC = yaml.safe_load((ROOT / "dashboard" / "aurora.yaml").read_text())
TPL = DOC["button_card_templates"]


def body(js):
    return js.strip()[3:-3]


def run(code, **args):
    names = ",".join(args)
    js = ("const f=(%s)=>{%s};console.log(JSON.stringify(f(%s)));"
          % (names, code, ",".join(json.dumps(v) for v in args.values())))
    out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True)
    return json.loads(out.stdout)


def car_states(changed=None, **over):
    s = {
        "sensor.car_battery": "62", "sensor.car_range": "255", "sensor.car_charge_power": "0",
        "sensor.car_charge_time_remaining": "0", "sensor.car_max_charge": "100",
        "sensor.car_charging_state": "Disconnected", "sensor.car_charge_port": "Closed",
        "binary_sensor.car_charging": "off", "binary_sensor.car_plugged_in": "off",
        "sensor.car_shift_state": "P", "sensor.car_speed": "0",
        "binary_sensor.car_lock": "off", "binary_sensor.car_driver_door": "off",
        "binary_sensor.car_windows": "off", "binary_sensor.car_climate": "off",
        "sensor.car_cabin_temperature": "19", "sensor.car_outside_temperature": "4",
        "device_tracker.car_location": "home",
    }
    s.update(over)
    out = {k: {"entity_id": k, "state": v, "attributes": {}} for k, v in s.items()}
    for k, t in (changed or {}).items():
        out[k]["last_changed"] = t
    return out


DE = {"locale": {"language": "de"}, "language": "de"}
EN = {"language": "en"}


@unittest.skipUnless(shutil.which("node"), "node not available")
class CarValue(unittest.TestCase):
    code = body(TPL["aurora_car_value"]["state_display"])

    def show(self, state, hass=DE, ha_unit="", attrs=None, entity_id="sensor.car_value", **variables):
        a = {"unit_of_measurement": ha_unit}
        a.update(attrs or {})
        v = {"fmt": "", "attr": "", "unit": "", "dec": "", "car": "car", "alert": ""}
        v.update(variables)
        return run(self.code, entity={"entity_id": entity_id, "state": state, "attributes": a}, hass=hass,
                   variables=v, states=car_states())

    def test_open_and_closed_are_short_words(self):
        # Home Assistant's own words ("Geschlossen", "Ausgesteckt") do not fit a tile
        door = dict(entity_id="binary_sensor.car_driver_door", attrs={"device_class": "door"}, fmt="state")
        self.assertEqual(self.show("off", **door), "Zu")
        self.assertEqual(self.show("on", **door), "Offen")
        self.assertEqual(self.show("off", hass=EN, **door), "Closed")
        plug = dict(entity_id="binary_sensor.car_plugged_in", attrs={"device_class": "plug"}, fmt="state")
        self.assertEqual(self.show("off", **plug), "Gezogen")
        self.assertEqual(self.show("on", hass=EN, **plug), "Plugged")

    def test_version_can_break_at_its_dots(self):
        v = self.show("XOS 5.12.0.8905", fmt="version")
        self.assertEqual(v.replace("\u200b", ""), "5.12.0.8905")
        self.assertEqual(v.count("\u200b"), 3)

    def test_a_long_value_wraps_instead_of_being_cut(self):
        styles = TPL["aurora_car_value"]["styles"]
        for part in ("state", "name"):
            st = {k: v for d in styles[part] for k, v in d.items()}
            self.assertEqual(st.get("white-space"), "normal", part)
            self.assertEqual(st.get("text-overflow"), "clip", part)
            self.assertEqual(st.get("overflow-wrap"), "anywhere", part)
        self.assertIn({"container-type": "inline-size"}, styles["card"])

    def test_tyre_pressure_in_bar_in_both_languages(self):
        self.assertEqual(self.show("270", fmt="bar"), "2,70 bar")
        self.assertEqual(self.show("270", hass=EN, fmt="bar"), "2.70 bar")

    def test_minutes_read_as_hours_and_minutes(self):
        self.assertEqual(self.show("95", fmt="min"), "1 h 35 min")
        self.assertEqual(self.show("19", fmt="min"), "19 min")

    def test_numbers_follow_the_interface_language(self):
        self.assertEqual(self.show("28.24", ha_unit="kWh", dec="1"), "28,2 kWh")
        self.assertEqual(self.show("19115", hass=EN, ha_unit="km", dec="0"), "19,115 km")

    def test_attribute_value(self):
        self.assertEqual(self.show("0.8", ha_unit="kWh", attr="usable_battery_kwh",
                                   attrs={"usable_battery_kwh": 80.5}, dec="0", unit="kWh"), "81 kWh")

    def test_unknown_is_a_dash(self):
        self.assertEqual(self.show("unavailable", ha_unit="km"), "—")

    def test_climate_reads_running_or_off(self):
        self.assertEqual(self.show("off", fmt="run"), "Aus")
        self.assertEqual(self.show("on", hass=EN, fmt="run"), "Running")

    def test_compass(self):
        self.assertTrue(self.show("92", fmt="compass").startswith("O"))
        self.assertTrue(self.show("92", hass=EN, fmt="compass").startswith("E"))


@unittest.skipUnless(shutil.which("node"), "node not available")
class CarPicture(unittest.TestCase):
    code = body(TPL["aurora_car"]["variables"]["s"])

    def s(self, hass=DE, changed=None, **over):
        return run(self.code, states=car_states(changed, **over), hass=hass,
                   variables={"car": "car", "tyre_min": 230, "tyre_max": 320}, entity=None)

    def test_parked_at_home(self):
        r = self.s()
        self.assertEqual(r["soc"], "0.620")
        self.assertEqual(json.loads(r["t_status"]), "Parkt · zu Hause")
        self.assertEqual(r["flow"], "paused")
        self.assertEqual(r["fl"], 0)

    def test_charging_moves_the_flow(self):
        r = self.s(**{"binary_sensor.car_charging": "on", "sensor.car_charge_power": "10.8",
                      "binary_sensor.car_plugged_in": "on"})
        self.assertEqual(r["flow"], "running")
        self.assertEqual(json.loads(r["t_status"]), "Lädt · 10,8 kW")
        self.assertEqual(r["plugged"], 1)

    def test_away_is_not_on_the_road(self):
        # "parked" and "on the road" contradict each other; away from home is what is meant
        self.assertEqual(json.loads(self.s(**{"device_tracker.car_location": "not_home"})["t_status"]),
                         "Parkt · auswärts")

    def test_open_message_older_than_the_lock_is_marked_stale(self):
        r = self.s(changed={"binary_sensor.car_driver_door": "2026-12-14T05:35:48+00:00",
                            "binary_sensor.car_windows": "2026-12-14T05:35:48+00:00",
                            "binary_sensor.car_lock": "2026-12-14T05:41:57+00:00"},
                   **{"binary_sensor.car_driver_door": "on", "binary_sensor.car_windows": "on"})
        hint = json.loads(r["t_hint"])
        self.assertTrue(hint.startswith("Fahrertür · Fenster offen gemeldet um "), hint)
        self.assertIn("verriegelt – vermutlich veraltet", hint)
        self.assertEqual((r["hint"], r["blink"], r["dcol"], r["htone"]), ("flex", "paused", "#7f849c", "#f9e2af"))

    def test_open_after_locking_is_a_red_warning(self):
        r = self.s(changed={"binary_sensor.car_driver_door": "2026-12-14T06:00:00+00:00",
                            "binary_sensor.car_lock": "2026-12-14T05:41:57+00:00"},
                   **{"binary_sensor.car_driver_door": "on"})
        self.assertEqual(json.loads(r["t_hint"]), "Verriegelt, aber offen: Fahrertür")
        self.assertEqual((r["blink"], r["htone"]), ("running", "#f38ba8"))

    def test_no_hint_when_closed_or_unlocked(self):
        self.assertEqual(self.s()["hint"], "none")
        self.assertEqual(self.s(**{"binary_sensor.car_driver_door": "on", "binary_sensor.car_lock": "on"})["hint"], "none")

    def test_open_driver_door_and_unlocked(self):
        r = self.s(**{"binary_sensor.car_driver_door": "on", "binary_sensor.car_lock": "on"})
        self.assertEqual(r["fl"], 1)
        self.assertEqual(r["unlocked"], 1)
        self.assertEqual(r["blink"], "running")

    def test_english(self):
        self.assertEqual(json.loads(self.s(hass=EN)["t_status"]), "Parked · home")


@unittest.skipUnless(shutil.which("node"), "node not available")
class Service(unittest.TestCase):
    code = body(TPL["aurora_service"]["custom_fields"]["svc"])

    def html(self, days, km, hass=DE):
        e = {"state": str(days), "attributes": {"days_remaining": days, "km_remaining": km,
                                                "range_days": 60, "range_distance": 3000,
                                                "next_date": "2027-11-04 11:00:58"}}
        return run(self.code, entity=e, hass=hass, variables={"interval_days": 365, "interval_km": 20000},
                   states={})

    def test_all_good(self):
        h = self.html(325, 19115)
        self.assertIn("alles gut", h)
        self.assertIn("19.115 km", h)
        self.assertIn("04.11.2027", h)

    def test_soon_by_days_or_km(self):
        self.assertIn("bald fällig", self.html(40, 19115))
        self.assertIn("bald fällig", self.html(200, 2500))

    def test_due(self):
        self.assertIn("fällig", self.html(0, 500))
        self.assertNotIn("bald", self.html(0, 500))
        self.assertIn("due", self.html(-3, 500, hass=EN))


def car_view():
    return next(v for v in DOC["views"] if v.get("path") == "car")


def walk(o):
    if isinstance(o, dict):
        yield o
        for v in o.values():
            yield from walk(v)
    elif isinstance(o, list):
        for v in o:
            yield from walk(v)


class ReadOnly(unittest.TestCase):
    def test_thirty_day_charts_use_long_term_statistics(self):
        # the recorder purges its history after 10 days by default: a 30-day line from history stays empty
        for node in walk(car_view()):
            if node.get("type") == "custom:mini-graph-card":
                self.assertLessEqual(node["hours_to_show"], 24 * 9, node["entities"])
            if node.get("type") == "custom:apexcharts-card":
                for s in node["series"]:
                    self.assertIn("statistics", s)

    def test_trend_grid_has_no_hole(self):
        for charger in ([], ["--charger-energy", "sensor.x"], ["--charger-power", "sensor.p"],
                        ["--charger-energy", "sensor.x", "--charger-power", "sensor.p"]):
            out = subprocess.run([sys.executable, str(ROOT / "tools" / "build_car_view.py"), "--format", "json"] + charger,
                                 capture_output=True, text=True, check=True).stdout
            grid = json.loads(out)["sections"][1]["cards"][1]
            self.assertEqual(len(grid["cards"]) % 2, 0)

    def test_example_view_is_the_generator_output(self):
        out = subprocess.run([sys.executable, str(ROOT / "tools" / "build_car_view.py"), "--lang", "en",
                              "--charger-energy", "sensor.charger_energy_today",
                              "--charger-power", "sensor.charger_power", "--format", "json"],
                             capture_output=True, text=True, check=True).stdout
        self.assertEqual(json.loads(out), car_view())

    def test_tyre_trend_is_in_bar(self):
        for node in walk(car_view()):
            for ser in node.get("series", []) if node.get("type") == "custom:apexcharts-card" else []:
                if "tyre_pressure" in ser["entity"]:
                    self.assertEqual((ser["transform"], ser["unit"]), ("return x / 100;", " bar"))
        for node in walk(car_view()):
            if node.get("type") == "custom:mini-graph-card":
                self.assertFalse(any("tyre_pressure" in e["entity"] for e in node["entities"]))

    def test_charging_power_never_has_an_axis_from_zero_to_zero(self):
        charts = [n for n in walk(car_view()) if n.get("type") == "custom:apexcharts-card"
                  and any(s["entity"] == "sensor.charger_power" for s in n["series"])]
        self.assertEqual(len(charts), 1)
        self.assertEqual((charts[0]["yaxis"][0]["min"], charts[0]["yaxis"][0]["max"]), (0, "~11"))
        self.assertEqual([s["entity"] for s in charts[0]["series"]], ["sensor.charger_power", "sensor.car_charge_power"])
        out = subprocess.run([sys.executable, str(ROOT / "tools" / "build_car_view.py"), "--format", "json"],
                             capture_output=True, text=True, check=True).stdout
        alone = [n for n in walk(json.loads(out)) if n.get("type") == "custom:apexcharts-card"
                 and [s["entity"] for s in n["series"]] == ["sensor.car_charge_power"]]
        self.assertEqual((alone[0]["yaxis"][0]["min"], alone[0]["yaxis"][0]["max"]), (0, "~11"))

    def test_a_failed_chart_fetch_is_retried_within_minutes(self):
        for node in walk(car_view()):
            if node.get("type") == "custom:apexcharts-card":
                self.assertEqual(node["update_interval"], "5min")

    def test_seven_day_lines_come_from_hourly_statistics(self):
        # a mini-graph fetches every raw state change and kept spinning on a slow client;
        # hourly statistics are one small request per chart
        for args in ([], ["--charger-power", "sensor.p"]):
            out = subprocess.run([sys.executable, str(ROOT / "tools" / "build_car_view.py"), "--format", "json"] + args,
                                 capture_output=True, text=True, check=True).stdout
            nodes = list(walk(json.loads(out)))
            self.assertFalse([n for n in nodes if n.get("type") == "custom:mini-graph-card"])
            week = [n for n in nodes if n.get("type") == "custom:apexcharts-card" and n["graph_span"] == "7d"]
            self.assertEqual(len(week), 5)
            for n in week:
                self.assertTrue(all(s["statistics"]["period"] == "hour" for s in n["series"]))

    def test_no_card_can_command_the_car(self):
        actions = {"none", "more-info"}
        for node in walk([car_view(), TPL["aurora_car"], TPL["aurora_car_value"], TPL["aurora_service"]]):
            ent = node.get("entity")
            if isinstance(ent, str):
                self.assertFalse(ent.split(".")[0] in ("button", "switch", "lock", "climate", "number", "select"),
                                 ent)
            for key in ("tap_action", "hold_action", "double_tap_action"):
                if key in node:
                    self.assertIn(node[key].get("action"), actions, node[key])
        text = json.dumps(car_view())
        for word in ("call-service", "perform-action", "toggle", "callService", "callWS"):
            self.assertNotIn(word, text)

    def test_tile_counts_leave_no_hole(self):
        # the helper lets one leftover tile span the full row; two leftovers would leave a hole
        for node in walk(car_view()):
            if node.get("type") == "grid" and node.get("columns") == 3:
                self.assertNotEqual(len(node.get("cards", [])) % 3, 2, node.get("cards", [{}])[0])


if __name__ == "__main__":
    unittest.main()
