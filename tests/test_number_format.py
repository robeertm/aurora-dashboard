"""aurora_metric prints numbers in the number format of the interface language."""
import json
import pathlib
import shutil
import subprocess
import unittest

import yaml

ROOT = pathlib.Path(__file__).resolve().parent.parent


def _state_display():
    def find(o):
        if isinstance(o, dict):
            for k, v in o.items():
                if k == "state_display" and isinstance(v, str) and "Intl.NumberFormat" in v:
                    yield v
                yield from find(v)
        elif isinstance(o, list):
            for v in o:
                yield from find(v)
    doc = yaml.safe_load((ROOT / "dashboard" / "aurora.yaml").read_text())
    return next(find(doc)).strip()[3:-3]


@unittest.skipUnless(shutil.which("node"), "node not available")
class NumberFormat(unittest.TestCase):
    def run_js(self, state, unit, hass):
        js = ("const f=(entity,hass)=>{" + _state_display() + "};"
              "console.log(JSON.stringify(f({state:%s,attributes:{unit_of_measurement:%s}},%s)));"
              % (json.dumps(state), json.dumps(unit), json.dumps(hass)))
        out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True)
        return json.loads(out.stdout)

    def test_german_uses_comma(self):
        self.assertEqual(self.run_js("19.14", "°C", {"locale": {"language": "de"}}), "19,1 °C")
        self.assertEqual(self.run_js("-11.6", "K", {"locale": {"language": "de"}}), "-11,6 K")

    def test_english_uses_dot_and_thousands(self):
        self.assertEqual(self.run_js("6.4", "°C", {"language": "en"}), "6.4 °C")
        self.assertEqual(self.run_js("1234.5", "W", {"language": "en"}), "1,235 W")

    def test_no_negative_zero(self):
        self.assertEqual(self.run_js("-0.001", "x", {"language": "de"}), "0 x")


@unittest.skipUnless(shutil.which("node"), "node not available")
class ToFixedTemplates(unittest.TestCase):
    """Card-level state_display templates that use toFixed print the language's separator."""

    def test_every_to_fixed_text_follows_the_language(self):
        import re
        import sys
        sys.path.insert(0, str(ROOT / "tools"))
        import localize_numbers as L
        doc = yaml.safe_load((ROOT / "dashboard" / "aurora.yaml").read_text())
        found = []

        def find(o):
            if isinstance(o, dict):
                for k, v in o.items():
                    if k.startswith("aurora_car"):
                        continue  # the car view has its own generator and its own tests
                    if k in ("state_display", "label", "name", "state") and isinstance(v, str) and "toFixed" in v:
                        found.append(v)
                    find(v)
            elif isinstance(o, list):
                for v in o:
                    find(v)
        find(doc)
        self.assertTrue(found)
        # the car view is the generator's output and has its own tests
        gen = subprocess.run([sys.executable, str(ROOT / "tools" / "build_car_view.py"), "--lang", "en",
                              "--charger-energy", "sensor.charger_energy_today",
                              "--charger-power", "sensor.charger_power", "--format", "json"],
                             capture_output=True, text=True, check=True).stdout
        for v in found:
            if json.dumps(v)[1:-1] in gen:
                continue
            self.assertEqual(L.fix(v), v, "template prints a dot: " + v[:80])

    def run_js(self, expr, language):
        js = "const hass={locale:{language:%s}};console.log(JSON.stringify(%s));" % (json.dumps(language), expr)
        out = subprocess.run(["node", "-e", js], capture_output=True, text=True, check=True)
        return json.loads(out.stdout)

    def test_separator_in_german_and_english(self):
        import sys
        sys.path.insert(0, str(ROOT / "tools"))
        import localize_numbers as L
        expr = L.fix("(19.14).toFixed(1) + ' °C'")
        self.assertEqual(self.run_js(expr, "de"), "19,1 °C")
        self.assertEqual(self.run_js(expr, "en"), "19.1 °C")
        parsed = L.fix("(() => { const v = 2.50; return (false ? 1 : parseFloat(v.toFixed(1))) + 'x'; })()")
        self.assertEqual(self.run_js(parsed, "de"), "2,5x")


if __name__ == "__main__":
    unittest.main()
