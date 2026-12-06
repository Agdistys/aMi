# Usage : python3 compile_style_isole.py fichiers_depot/webnode volumes_protocole/8.1_COMPLEMENTARITE_….html > complementarite.css
# puis mettre source_styles_sha256 (sha256 des <style> de la page, cf. single_content.Document.style_source) dans complementarite.json.
# Vérifié le 06/12/2026 : sur la V096, redonne octet pour octet le complementarite.css du 27/11 (sha 2f2a0c5e… des styles source).
# Style isolé de Complémentarité : chaque sélecteur des <style> de la page est préfixé par :where(#ami-single-webnode)
# (html, body, :root deviennent :where(#ami-single-webnode)) ; déclarations, @keyframes et @import inchangés ; @media/@container/@supports parcourus.
import re,sys,tinycss2
P=':where(#ami-single-webnode)'
def split_top(tokens):
    parts=[[]]
    for t in tokens:
        if t.type=='literal' and t.value==',': parts.append([])
        else: parts[-1].append(t)
    return parts
def scope_sel(toks):
    s=tinycss2.serialize(toks); lead=''; trail=''; core=s.strip()
    core=re.sub(r'^(?:html|:root)\s+(?=body(?![\w-]))','',core)  # « html body X » = « body X »
    m=re.match(r'^((?:html|body|:root)(?![\w-])[^\s>+~]*)(.*)$',core,re.S)
    if m:
        comp,rest=m.group(1),m.group(2)
        el=re.match(r'html|body|:root',comp).group(0)
        # body.ami-… et body.lecture : classes posées par le site sur le vrai <body> → le body reste ancêtre
        if el=='body' and re.match(r'\.(ami-[\w-]+|lecture)(?![\w-])',comp[4:]): return lead+comp+' '+P+rest+trail
        return lead+P+comp[len(el):]+rest+trail
    return lead+P+' '+core+trail
def compile_rules(rules):
    out=[]
    for r in rules:
        if r.type=='qualified-rule':
            sel=','.join(scope_sel(p) for p in split_top(r.prelude))
            out.append(sel+'{'+tinycss2.serialize(r.content)+'}')
        elif r.type=='at-rule' and r.lower_at_keyword in ('media','container','supports','layer') and r.content is not None:
            inner=tinycss2.parse_rule_list(r.content,skip_comments=False,skip_whitespace=False)
            out.append('@'+r.at_keyword+tinycss2.serialize(r.prelude)+'{'+compile_rules(inner)+'}')
        else: out.append(tinycss2.serialize([r]))
    return ''.join(out)
def compile_css(text): return compile_rules(tinycss2.parse_stylesheet(text,skip_comments=False,skip_whitespace=False))
def from_html(html):
    blocks=re.findall(r'<style\b[^>]*>(.*?)</style>',html,re.S)
    return blocks
if __name__=='__main__':
    sys.path.insert(0,sys.argv[1]); from single_content import Document
    doc=Document(open(sys.argv[2],encoding='utf-8').read())
    blocks=[doc.text[a:b] for a,b in doc.styles]
    inner=[re.sub(r'^<style\b[^>]*>|</style>$','',x,flags=re.S) for x in blocks]
    sys.stdout.write('\n'.join(compile_css(x) for x in inner))
