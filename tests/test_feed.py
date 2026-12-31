"""Tests for site/feed.xml: what feed readers need from RSS 2.0."""

import unittest
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path

SITE = Path(__file__).resolve().parent.parent / "site"
HOME = "https://sindoc.github.io/tools4langteachers/"


class Feed(unittest.TestCase):
    def setUp(self):
        self.rss = ET.parse(SITE / "feed.xml").getroot()
        self.channel = self.rss.find("channel")
        self.items = self.channel.findall("item")

    def test_channel(self):
        self.assertEqual((self.rss.tag, self.rss.get("version")), ("rss", "2.0"))
        for name in ("title", "link", "description"):
            self.assertTrue(self.channel.findtext(name), name)
        self.assertEqual(self.channel.find("{http://www.w3.org/2005/Atom}link").get("href"), HOME + "feed.xml")

    def test_items(self):
        self.assertTrue(self.items)
        for item in self.items:
            for name in ("title", "link", "description", "pubDate", "guid"):
                self.assertTrue(item.findtext(name), name)
            self.assertTrue(item.findtext("link").startswith(HOME))
        guids = [item.findtext("guid") for item in self.items]
        self.assertEqual(len(guids), len(set(guids)))

    def test_newest_first(self):
        # parsedate_to_datetime ignores a wrong day of the week, so compare that too
        said = [item.findtext("pubDate") for item in self.items]
        dates = [parsedate_to_datetime(date) for date in said]
        self.assertEqual(dates, sorted(dates, reverse=True))
        self.assertEqual([date[:3] for date in said],
                         [("Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun")[date.weekday()] for date in dates])
        self.assertEqual(self.channel.findtext("lastBuildDate"), said[0])

    def test_pictures(self):
        media, content = "{http://search.yahoo.com/mrss/}content", "{http://purl.org/rss/1.0/modules/content/}encoded"
        shown = [item for item in self.items if item.find(media) is not None]
        self.assertTrue(shown)
        for item in shown:
            pictures, html = item.findall(media), ET.fromstring(f"<div>{item.findtext(content)}</div>")
            self.assertEqual([p.get("url") for p in pictures], [i.get("src") for i in html.iter("img")])
            self.assertNotIn("xmlns", item.findtext(content))
            self.assertEqual(len(item.findall("enclosure")), 1)
            self.assertEqual(item.find("enclosure").get("url"), pictures[0].get("url"))
            self.assertEqual(item.find("enclosure").get("length"), pictures[0].get("fileSize"))
            for picture in pictures:
                data = (SITE / picture.get("url")[len(HOME):]).read_bytes()
                self.assertEqual(int(picture.get("fileSize")), len(data))
                self.assertEqual(int(picture.get("width")), int.from_bytes(data[16:20], "big"))

    def test_pages_lead_to_lutino(self):
        for name in ("index.html", "review.html"):
            page = (SITE / name).read_text(encoding="utf-8")
            self.assertGreaterEqual(page.count('href="https://lutino.io/"'), 2, name)   # the bar and the foot
            self.assertIn('href="https://www.strava.com/athletes/72432385"', page, name)

    def test_pages_name_the_feed(self):
        for name in ("index.html", "review.html"):
            page = (SITE / name).read_text(encoding="utf-8")
            self.assertIn('type="application/rss+xml"', page, name)
            self.assertIn('<a href="feed.xml">', page, name)


if __name__ == "__main__":
    unittest.main()
