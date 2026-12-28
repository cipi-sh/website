#!/usr/bin/env python3
"""Check the Academy data, media and chapter links after building the site."""
import re
import unittest
from pathlib import Path

import academy

ROOT = Path(academy.ROOT)


class AcademyTests(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.page = (ROOT / "academy.html").read_text(encoding="utf-8")

    def test_courses(self):
        self.assertEqual(len(academy.ORDER), len(academy.VIDEOS))
        self.assertEqual(re.findall(r'data-academy-player="(\w+)"', self.page), academy.ORDER)
        for key, video in academy.VIDEOS.items():
            with self.subTest(course=key):
                times = [t for t, _ in video["chapters"]]
                starts = [t for t, _ in video["modules"]]
                self.assertEqual(times[0], 0)
                self.assertEqual(starts[0], 0)
                self.assertEqual(times, sorted(set(times)))
                self.assertEqual(starts, sorted(set(starts)))
                self.assertTrue(set(starts) <= set(times))
                self.assertLess(times[-1], video["seconds"])
                guide = (ROOT / "guides" / (video["guide"] + ".html")).read_text(encoding="utf-8")
                self.assertEqual([int(t) for t in re.findall(r'data-academy-seek="(\d+)"', guide)], times)
                for field in ("file", "poster", "captions", "captions_it"):
                    if field == "captions_it" and not video.get(field):
                        continue
                    asset = video[field]
                    self.assertTrue((ROOT / asset.lstrip("/")).is_file(), asset)
                    self.assertIn(asset, guide)
                    self.assertIn(asset, self.page)
                self.assertEqual('srclang="it"' in guide, bool(video.get("captions_it")))

    def test_learning_paths(self):
        self.assertCountEqual(academy.ORDER, academy.VIDEOS.keys())
        self.assertEqual(len(set(academy.NUMBER.values())), len(academy.ORDER))
        self.assertEqual(re.findall(r'data-course-link="(\w+)"', self.page), academy.ORDER)
        for key, following in zip(academy.ORDER, academy.ORDER[1:]):
            self.assertIn(f'href="#{following}">Next', academy.course_html(key))
        for path in academy.PATHS:
            self.assertTrue(path["exercises"])
            self.assertTrue(any("question" in academy.VIDEOS[k] for k in path["videos"]))
            for key in path["videos"]:
                self.assertIn(f'href="#path-{path["id"]}"', academy.course_html(key))

    def test_exercises(self):
        links = re.findall(r'href="/guides/([\w-]+-practice)#(note-\d+)"', self.page)
        self.assertTrue(links)
        self.assertEqual(len(links), len(set(links)))
        exercises = []
        for path in (ROOT / "guides").glob("cipi-academy-*-practice.html"):
            ids = re.findall(r'<h2 id="(note-\d+)"', path.read_text(encoding="utf-8"))
            self.assertTrue(ids, path)
            exercises.extend((path.stem, anchor) for anchor in ids)
        self.assertCountEqual(links, exercises)


if __name__ == "__main__":
    unittest.main()
