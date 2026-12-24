import json
import unittest
from xml.etree import ElementTree as ET
from generate import extract, prepare, render, announcements


def block(title='A &amp; B', url='/l/test/', date='24/12/2026'):
    return f"<article><h2><a href='{url}'><strong>{title}</strong></a></h2><div class='item-date'>{date}</div></article>"


class FeedTests(unittest.TestCase):
    def test_extract_and_deduplicate(self):
        p = extract(block() + block())
        self.assertEqual(len(p), 1)
        self.assertEqual(p[0]['title'], 'A & B')
        self.assertEqual(p[0]['date'], '2026-12-24')

    def test_empty_fails(self):
        with self.assertRaises(ValueError):
            extract('<html>maintenance</html>')

    def test_invalid_date_fails(self):
        with self.assertRaises(ValueError):
            extract(block(date='31/02/2026'))

    def test_external_link_fails(self):
        with self.assertRaises(ValueError):
            extract(block(url='https://example.com/l/test/'))

    def test_conflicting_duplicates_fail(self):
        with self.assertRaises(ValueError):
            extract(block() + block(title='Other'))

    def test_markup_escaped_in_html(self):
        p = extract(block(title='&lt;img src=x onerror=alert(1)&gt;'))
        xml, page = render(p)
        self.assertNotIn('<img src=x', page)
        self.assertEqual(ET.fromstring(xml).findtext('channel/item/title'), '<img src=x onerror=alert(1)>')

    def test_guid_stable_when_title_changes(self):
        a = ET.fromstring(render(extract(block()))[0]).findtext('channel/item/guid')
        b = ET.fromstring(render(extract(block(title='Corrected')))[0]).findtext('channel/item/guid')
        self.assertEqual(a, b)

    def test_no_invented_time_and_self_url(self):
        r = ET.fromstring(render(extract(block()))[0])
        self.assertIsNone(r.find('channel/item/pubDate'))
        self.assertEqual(r.find('channel/{http://www.w3.org/2005/Atom}link').get('href'), 'https://ami.agdistys.fr/actualites/rss.xml')

    def test_truncation_guard(self):
        source = ''.join(block(url=f'/l/{i}/') for i in range(10))
        with self.assertRaises(ValueError):
            prepare(source, [{}] * 100, [])

    def test_news_and_sort(self):
        n = dict(id='nouveaute-test', date='2026-12-25', title='Nouvelle version', url='https://agdistys.github.io/applications/', description='Annonce de test')
        r = ET.fromstring(render(extract(block()) + announcements([n]))[0])
        self.assertEqual(r.findtext('channel/item/title'), n['title'])
        self.assertEqual(r.find('channel/item/guid').get('isPermaLink'), 'false')

    def test_duplicate_news_fail(self):
        n = dict(id='nouveaute-test', date='2026-12-25', title='Test', url='https://www.agdistys.fr/', description='Test')
        with self.assertRaises(ValueError):
            announcements([n, n])

    def test_idempotent(self):
        p = extract(block())
        self.assertEqual(render(p), render(json.loads(json.dumps(p))))

class CoverageTests(unittest.TestCase):
    @staticmethod
    def sitemap(*paths):
        return '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' + ''.join('<url><loc>https://www.agdistys.fr' + p + '</loc></url>' for p in paths) + '</urlset>'

    def test_full_pagination_including_not_yet_in_sitemap(self):
        from generate import collect, SOURCE, SITEMAP
        responses = {SITEMAP: self.sitemap('/l/test/'), SOURCE: block() + '<a class="pager-next" href="/articles/p-test/1/">Suite</a>', 'https://www.agdistys.fr/articles/p-test/1/': block(url='/l/new/') + '<a class="pager-next wnd-disabled" href="#">Fin</a>'}
        self.assertEqual(len(extract(collect(responses.__getitem__))), 2)

    def test_missing_sitemap_article_blocks_publish(self):
        from generate import collect, SOURCE, SITEMAP
        responses = {SITEMAP: self.sitemap('/l/test/', '/l/missing/'), SOURCE: block()}
        with self.assertRaisesRegex(ValueError, 'absents'):
            collect(responses.__getitem__)

    def test_loop_blocks_publish(self):
        from generate import collect, SOURCE, SITEMAP
        responses = {SITEMAP: self.sitemap('/l/test/'), SOURCE: block() + '<a class="pager-next" href="/articles/">Loop</a>'}
        with self.assertRaisesRegex(ValueError, 'Boucle'):
            collect(responses.__getitem__)

    def test_pager_external_is_rejected(self):
        from generate import next_pages
        with self.assertRaises(ValueError):
            next_pages('<a class="pager-next" href="https://example.com/articles/">Suite</a>')

    def test_conflicting_title_between_pages_blocks_publish(self):
        from generate import collect, SOURCE, SITEMAP
        responses = {SITEMAP: self.sitemap('/l/test/'), SOURCE: block() + '<a class="pager-next" href="/articles/p-test/1/">Suite</a>', 'https://www.agdistys.fr/articles/p-test/1/': block(title='Changed')}
        with self.assertRaisesRegex(ValueError, 'contradictoires'):
            collect(responses.__getitem__)

    def test_sitemap_does_not_count_applications_as_articles(self):
        from generate import sitemap_articles
        self.assertEqual(sitemap_articles(self.sitemap('/l/test/', '/mon-cycle/', '/ami-initiation/')), {'https://www.agdistys.fr/l/test/'})


if __name__ == '__main__':
    unittest.main()
