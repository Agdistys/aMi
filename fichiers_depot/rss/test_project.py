import unittest
from project import merge_project, scan_pages, MainContent, deployed, published_sources, SITE

NOW='2026-12-24T21:00:00+00:00'
SRC=dict(key='app:sample',url=SITE+'sample/',title='Exemple',category='Application',fingerprint='one',version='',edition_date='',published_at=NOW,source_url='https://agdistys.github.io/applications/sample/',repo='applications')

class ProjectTests(unittest.TestCase):
    def test_initial_inventory_is_not_newly_published(self):
        rows,state=merge_project([SRC['url'],SITE+'page/'],[],[SRC],{}, {},NOW)
        self.assertEqual(len(rows),2);self.assertEqual(state['events'],[])
        self.assertEqual(next(r for r in rows if r['url']==SITE+'page/')['date'],'')

    def test_unchanged_source_does_not_create_event(self):
        rows,state=merge_project([SRC['url']],[],[SRC],{}, {},NOW)
        rows,again=merge_project([SRC['url']],[],[{**SRC,'published_at':'2026-12-25T10:00:00Z'}],{},state,NOW)
        self.assertEqual(again['events'],[])

    def test_actual_revision_creates_one_stable_event(self):
        rows,state=merge_project([SRC['url']],[],[SRC],{}, {},NOW)
        changed={**SRC,'fingerprint':'two'}
        rows,state=merge_project([SRC['url']],[],[changed],{},state,NOW)
        self.assertEqual(len(state['events']),1)
        identifier=state['events'][0]['id']
        rows,state=merge_project([SRC['url']],[],[changed],{},state,NOW)
        self.assertEqual([x['id'] for x in state['events']],[identifier])

    def test_return_to_previous_version_is_a_new_revision(self):
        rows,state=merge_project([SRC['url']],[],[SRC],{}, {},NOW)
        for fingerprint in ('two','one','two'):
            rows,state=merge_project([SRC['url']],[],[{**SRC,'fingerprint':fingerprint}],{},state,NOW)
        self.assertEqual(len({x['id'] for x in state['events']}),3)

    def test_new_page_gets_observation_not_invented_publication(self):
        rows,state=merge_project([SITE+'old/'],[],[],{}, {},NOW)
        rows,state=merge_project([SITE+'old/',SITE+'new/'],[],[],{},state,NOW)
        self.assertEqual(state['events'][0]['kind'],'new-page')
        self.assertEqual(state['events'][0]['observed_at'],NOW)

    def test_missing_page_does_not_erase_history(self):
        rows,state=merge_project([SITE+'old/'],[],[],{}, {},NOW)
        rows,state=merge_project([],[],[],{},state,NOW)
        self.assertFalse(state['pages'][SITE+'old/']['active'])
        self.assertEqual(state['events'],[])

    def test_content_baseline_then_real_change(self):
        rows,state=merge_project([SITE+'page/'],[],[],{}, {},NOW)
        first='<main><p>Un contenu suffisamment long pour établir le repère.</p></main>'
        scan_pages(rows,state,lambda u:first,NOW)
        self.assertEqual(state['events'],[])
        second=first.replace('établir le repère','changer la proposition')
        scan_pages(rows,state,lambda u:second,NOW)
        self.assertEqual(len(state['events']),1)
        self.assertEqual(state['events'][0]['kind'],'page-update')

    def test_menu_or_script_noise_does_not_trigger_change(self):
        def fp(s):
            p=MainContent();p.feed(s);return p.result()[0]
        a='<nav>Menus un</nav><main><p>Un vrai contenu principal suffisamment long.</p><script>window.id=1</script></main>'
        b=a.replace('Menus un','Menus deux').replace('id=1','id=4')
        self.assertEqual(fp(a),fp(b))

    def test_failed_page_preserves_fingerprint(self):
        rows,state=merge_project([SITE+'page/'],[],[],{}, {},NOW)
        scan_pages(rows,state,lambda u:'<main>Le texte initial de la page publique.</main>',NOW)
        prior=state['pages'][SITE+'page/']['fingerprint']
        report=scan_pages(rows,state,lambda u:'Maintenance',NOW)
        self.assertEqual(len(report['errors']),1)
        self.assertEqual(state['pages'][SITE+'page/']['fingerprint'],prior)
        self.assertEqual(state['events'],[])

    def test_pending_or_failed_deployment_is_not_a_release(self):
        def api(path):
            if '/statuses' in path:
                return [{'state':'failure'}] if '/2/' in path else [{'state':'success','created_at':NOW}]
            return [{'id':2,'sha':'unreleased'},{'id':1,'sha':'published'}]
        self.assertEqual(deployed('repo',api)['sha'],'published')

    def test_rotation_does_not_starve_unread_pages(self):
        rows,state=merge_project([SITE+f'p{i}/' for i in range(3)],[],[],{}, {},NOW)
        fetch=lambda u:'<main>Un contenu suffisamment long à comparer.</main>'
        scan_pages(rows,state,fetch,NOW,limit=1)
        scan_pages(rows,state,fetch,NOW,limit=1)
        self.assertEqual(sum(bool(x.get('fingerprint')) for x in state['pages'].values()),2)

    def test_generic_rss_has_no_fake_date(self):
        from generate import render
        from xml.etree import ElementTree as ET
        rows,state=merge_project([SITE+'page/'],[],[],{}, {},NOW)
        xml,page=render(rows)
        self.assertIsNone(ET.fromstring(xml).find('channel/item/pubDate'))
        self.assertIn('Sans date fournie',page)

class EmbeddedApplicationTests(unittest.TestCase):
    def test_application_code_revision_is_detected_without_text_change(self):
        rows,state=merge_project([SITE+'la-table-ronde/'],[],[],{}, {},NOW)
        first='<main><p>Une application intégrée suffisamment longue.</p><script>window.version=1;</script></main>'
        scan_pages(rows,state,lambda u:first,NOW)
        scan_pages(rows,state,lambda u:first.replace('version=1','version=2'),NOW)
        self.assertEqual(len(state['events']),1)

    def test_switching_comparison_mode_does_not_invent_an_update(self):
        rows,state=merge_project([SITE+'la-table-ronde/'],[],[],{}, {},NOW)
        state['pages'][rows[0]['url']]['fingerprint']='old-text-only-fingerprint'
        scan_pages(rows,state,lambda u:'<main>Le texte suffisamment long de l’application.<script>run();</script></main>',NOW)
        self.assertEqual(state['events'],[])
        self.assertEqual(state['pages'][rows[0]['url']]['fingerprint_mode'],'application-v1')

if __name__=='__main__':unittest.main()
