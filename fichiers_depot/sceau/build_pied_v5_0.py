"""Pied V5.0 (17/12/2026) - le SVG de Diane tel qu'elle l'a dessine (Site/Pied_aMi_V2.svg, sha 9bd67836d35a),
texte NON vectorise : ses polices (Charter, Baskerville, Georgia, Apple Color Emoji) font le dessin.
Seules modifications : les 3 retouches qu'elle a demandees le 05/12 (V4.1) et le retrait du fond.
Le SVG est servi en image (isole de la remise a zero all:revert des volumes) ; les liens sont des zones posees dessus."""
import re, sys, base64, json, xml.etree.ElementTree as ET
SRC, OUT = sys.argv[1], sys.argv[2]
NS = {'s': 'http://www.w3.org/2000/svg'}
ET.register_namespace('', NS['s']); ET.register_namespace('xlink', 'http://www.w3.org/1999/xlink')
tree = ET.parse(SRC); root = tree.getroot(); layer = root.find('s:g', NS)
def _tx(el, v):
    m = re.match(r'matrix\(([^)]+)\)', el.get('transform')); p = m.group(1).split(); p[4] = repr(v)
    el.set('transform', 'matrix(%s)' % ' '.join(p))
# les 3 retouches du 05/12 (memes valeurs que la V4.1)
for el in list(layer):
    tag = el.tag.split('}')[1]
    if tag == 'rect' and (el.get('fill') == '#09090e' or float(el.get('y')) > 420):
        layer.remove(el); continue
    if tag != 'text': continue
    t = ''.join(el.itertext())
    if t == 'Le Désir':
        el.find('s:tspan', NS).text = 'Le Désir de'; _tx(el, 354.4925)
    elif t == 'de' and el.get('font-size') == '33':
        layer.remove(el)
    elif t == 'Se réUnir' or (t.startswith('Se') and 'réUnir' in t):
        ts = el.findall('s:tspan', NS)
        for x in ts[1:]: el.remove(x)
        ts[0].text = 'Se réUnir'; ts[0].set('x', '0'); _tx(el, 640.69)
    elif t == 're' and (el.get('font-family') or '').startswith('Georgia'):
        _tx(el, 452.198)
t = root.find('s:title', NS)
if t is not None: t.text = 'Le sceau aMi - Agdistys'
svg = ET.tostring(root, encoding='unicode')
open(OUT, 'w', encoding='utf-8').write('<?xml version="1.0" encoding="UTF-8"?>\n' + svg)
print(len(svg))
