import unittest

from tools.daily_news import validate_digest


class DigestSourcesTest(unittest.TestCase):
    item = {'link': 'https://example.org/topic?id=12', 'published': '2026-12-14'}
    other = {'link': 'https://example.org/topic?id=13'}
    link = '[Source](https://example.org/topic?id=12&utm_source=rss)'

    def test_source_formats_use_rss_metadata(self):
        for line in (
            '> Source: ' + self.link,
            '**Source:** ' + self.link,
            '- **출처** ' + self.link,
            '> * __출처__：\u00a0' + self.link,
            '**출처**\n[다른 이름](<https://example.org/topic?id=12>)',
        ):
            with self.subTest(line=line):
                text, cited = validate_digest('## 1. 기사\n본문\n' + line, [self.other, self.item])
                self.assertEqual(cited, [self.item])
                self.assertEqual(text, '## 1. 기사\n본문\n\n**출처** '
                                 '[example.org](<https://example.org/topic?id=12>) · 2026-12-14 (UTC)')

    def test_distinct_query_ids_and_missing_date(self):
        text, cited = validate_digest(
            '## 1. 첫 기사\n출처: ' + self.link + '\n\n## 2. 다음 기사\n'
            '출처: [원문](https://example.org/topic?id=13)', [self.other, self.item])
        self.assertEqual(cited, [self.item, self.other])
        self.assertEqual(text.count('**출처**'), 2)
        self.assertEqual(text.count('(UTC)'), 1)

    def test_duplicate_after_tracking_removal(self):
        with self.assertRaisesRegex(ValueError, '중복'):
            validate_digest('## 1. 첫 기사\n출처: ' + self.link + '\n\n## 2. 두 번째\n'
                            '> Source: [원문](https://example.org/topic?id=12)', [self.item])

    def test_reject_invalid_sources(self):
        for line in (
            '출처 없음',
            '본문에서 언급한 ' + self.link,
            '출처: [원문](https://example.org/topic?id=99)',
            '출처: [원문](https://unknown.example.org/topic?id=12)',
            '출처: ' + self.link + ' [다른 기사](https://example.org/topic?id=13)',
            'https://unknown.example.org\n출처: ' + self.link,
        ):
            with self.subTest(line=line), self.assertRaises(ValueError):
                validate_digest('## 1. 기사\n' + line, [self.item, self.other])
