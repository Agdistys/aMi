#!/usr/bin/env python3
"""Le sceau est scelle (17/12/2026, demande de Diane : « le sceller une fois pour toutes »).
Chaque page qui porte un sceau doit porter EXACTEMENT le bloc de fichiers_depot/sceau/pied_V5_0_fragment.html.
Toute autre version (vectorisee, redessinee, regeneree) fait echouer la publication."""
import re, sys, glob, os
src = sys.argv[1] if len(sys.argv) > 1 else '.'
frag = open(os.path.join(src, 'fichiers_depot/sceau/pied_V5_0_fragment.html'), encoding='utf-8').read()
DIV = re.search(r'<div class="ap-v3 ap-v50".*?</div>', frag, re.S).group(0)
mauvais = []
for f in sorted(glob.glob(os.path.join(src, 'volumes_protocole/*.html')) + glob.glob(os.path.join(src, 'annexes/*.html'))):
    t = open(f, encoding='utf-8').read()
    if 'class="ap-v3-svg"' in t: mauvais.append((f, 'ancien sceau vectorise')); continue
    for m in re.finditer(r'<div class="ap-v3[ "][^>]*>', t):
        bloc = re.match(r'<div class="ap-v3 ap-v50".*?</div>', t[m.start():], re.S)
        if not bloc or bloc.group(0) != DIV: mauvais.append((f, 'sceau different du sceau scelle'))
if mauvais:
    for f, why in mauvais: print('Sceau : %s (%s)' % (f, why), file=sys.stderr)
    sys.exit(1)
print('Sceau scelle : conforme partout')
