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


if __name__ == "__main__":
    unittest.main()
