"""Exercise the scheduled refresh without network access or repository writes."""

import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock

from refresh_tesda import pack, refresh
from tesda_registry import collect


def card(
    course="Driving NC II",
    phone="1234567",
    name="Test Institute",
    address="Kalibo, Aklan",
):
    return f"""<div class="directory-list mb-3">
        <a><h4>{name}</h4></a><span>{course}</span><br />
        <span>Trainer:</span> Not for export
        <p><span class="fa fa-map-marker"></span>{address}</p>
        <p><span class="fa fa-phone"></span>{phone}</p></div>"""


def page(*cards, number=1, pages=1, school=""):
    return f"""<input id="SearchLoc" value="Aklan" />
        <input id="SearchIns" value="{school}" /><input id="SearchCourse" value="" />
        <strong>Showing {len(cards)} results</strong>{"".join(cards)}
        Page {number} of {pages}</html>"""


class RefreshTest(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.folder = Path(tmp.name)
        self.data = self.folder / "providers.json"
        self.meta = self.folder / "snapshot.json"
        self.meta.write_text('{"checked":"2026-12-05"}')
        self.data.write_text(
            json.dumps(
                [
                    {
                        "name": "Test Institute",
                        "slug": "test-institute",
                        "listings": [
                            {
                                "town": "Kalibo",
                                "address": "Kalibo, Aklan",
                                "phone": "1234567",
                                "courses": ["Driving NC II"],
                            }
                        ],
                    }
                ]
            )
        )

    def test_no_date_only_change_for_duplicates_and_outside_matches(self):
        source = page(
            card(), card(), card(address="Upper Kalaklan, Olongapo City, Zambales")
        )
        before = self.data.read_bytes(), self.meta.read_bytes()
        refresh(self.folder, Mock(return_value=source))
        self.assertEqual(before, (self.data.read_bytes(), self.meta.read_bytes()))

    def test_change_checks_provider_and_keeps_contact_variants(self):
        cards = [card(phone="7654321"), card("Cooking NC I")]
        source = page(*cards)
        fetch = Mock(
            side_effect=[source, source, page(*cards, school="Test Institute")]
        )
        summary = refresh(self.folder, fetch)
        self.assertIn("1 added", summary)
        self.assertIn("1 with changed contacts or addresses", summary)
        self.assertEqual(len(json.loads(self.data.read_text())[0]["listings"]), 2)
        self.assertEqual(json.loads(self.meta.read_text())["raw"], 2)
        self.assertNotIn("Not for export", self.data.read_text())
        self.assertEqual(fetch.call_args.args, (1, "Test Institute"))

    def test_removal_requires_review(self):
        source = page(card("Cookery NC II"))
        fetch = Mock(
            side_effect=[
                source,
                source,
                page(card("Cookery NC II"), school="Test Institute"),
            ]
        )
        self.assertIn("1 removed", refresh(self.folder, fetch))

    def test_failures_leave_both_files_untouched(self):
        changed = page(card("Cookery NC II"))
        for responses in [
            [TimeoutError()],
            [page(card(), pages=2)],
            [page(card()).replace("Showing 1", "Showing 2")],
            [page(card(), number=2, pages=2)],
            [page(card()).replace("</html>", "")],
            [page(card(address="Kalibo"))],
            [page(card(address="Unknown, Aklan"))],
            [page(card(phone=""))],
            [page(card("=HYPERLINK(1)"))],
            [page(card(), school="Other")],
            [page(card()), changed],
            [changed, changed, page(card(), school="Test Institute")],
        ]:
            with self.subTest(response=str(responses)[:80]):
                before = self.data.read_bytes(), self.meta.read_bytes()
                with self.assertRaises((ValueError, TimeoutError)):
                    refresh(self.folder, Mock(side_effect=responses))
                self.assertEqual(
                    before, (self.data.read_bytes(), self.meta.read_bytes())
                )

    def test_missing_last_page_is_not_a_removal(self):
        partial = page(*[card(f"Course {i}") for i in range(30)], pages=2)
        with self.assertRaises(TimeoutError):
            refresh(self.folder, Mock(side_effect=[partial, TimeoutError()]))

    def test_large_drop_stops_for_manual_reconciliation(self):
        data = json.loads(self.data.read_text())
        data[0]["listings"][0]["courses"].append("Cookery NC II")
        self.data.write_text(json.dumps(data))
        with self.assertRaisesRegex(ValueError, "10%"):
            refresh(self.folder, Mock(return_value=page(card())))
        self.assertEqual(data, json.loads(self.data.read_text()))

    def test_reads_every_page_twice_and_rejects_slug_collisions(self):
        first = page(*[card(f"Course {i}") for i in range(30)], pages=2)
        last = page(card(name="Test-Institute"), number=2, pages=2)
        fetch = Mock(side_effect=[first, last, first, last])
        with self.assertRaisesRegex(ValueError, "slug"):
            refresh(self.folder, fetch)
        self.assertEqual([call.args[0] for call in fetch.call_args_list], [1, 2, 1, 2])

    def test_complete_international_phone_is_preserved_and_partial_numbers_fail(self):
        for phone in ["1", "1234567/09", "+63 91", "+63=1234567", "=1234567"]:
            with (
                self.subTest(phone=phone),
                self.assertRaisesRegex(ValueError, "contact"),
            ):
                refresh(self.folder, Mock(return_value=page(card(phone=phone))))
        updated = card(phone="+63 917 123 4567")
        fetch = Mock(
            side_effect=[
                page(updated),
                page(updated),
                page(updated, school="Test Institute"),
            ]
        )
        refresh(self.folder, fetch)
        self.assertEqual(
            json.loads(self.data.read_text())[0]["listings"][0]["phone"],
            "+63 917 123 4567",
        )

    def test_reordered_contacts_and_schools_produce_identical_files(self):
        data = page(
            card(), card("Plumbing NC II", "7654321"), card(name="Another School")
        )
        rows, _ = collect(Mock(return_value=data))
        self.assertEqual(pack(rows), pack(reversed(rows)))
