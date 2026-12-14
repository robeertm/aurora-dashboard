"""Reduced motion must stop movement without hiding content.

mini-graph-card draws its line and fill at opacity 0 and fades them in with an
animation that keeps its end state (``forwards``). A blanket ``animation: none``
under ``prefers-reduced-motion`` removed that end state, so every graph stayed
empty for anyone with the system setting on. The helper must shorten animations
to their end state instead of removing them.
"""
import pathlib
import re
import unittest

JS = (pathlib.Path(__file__).resolve().parent.parent / "dist" / "aurora-effects.js").read_text()


class ReducedMotion(unittest.TestCase):
    STAR = re.compile(r"@media \(prefers-reduced-motion: ?reduce\) ?\{\s*\*\s*\{([^}]*)\}")

    def test_no_blanket_animation_none(self):
        for rule in self.STAR.findall(JS):
            self.assertNotRegex(rule, r"animation: ?none")

    def test_animations_end_on_their_last_frame(self):
        rules = self.STAR.findall(JS)
        self.assertEqual(len(rules), 1, "the reduced-motion rule for all elements is missing")
        self.assertIn("animation-duration: .01ms", rules[0])
        self.assertIn("animation-iteration-count: 1", rules[0])


if __name__ == "__main__":
    unittest.main()
