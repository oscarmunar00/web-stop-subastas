# Junta cada portada en un único HTML (estilos, scripts e imágenes dentro) y hace una página de comparar autónoma.
import sys, re, base64, html, os
R = sys.argv[1]; OUT = sys.argv[2]
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
def datauri(p):
    b = open(os.path.join(R, p), 'rb').read()
    mime = 'image/svg+xml' if p.endswith('.svg') else 'image/jpeg'
    return f'data:{mime};base64,' + base64.b64encode(b).decode()
def suelto(pagina, base):
    s = rd(pagina)
    s = re.sub(r'<link rel="stylesheet" href="[./]*assets/styles\.css">', lambda m: '<style>' + rd('assets/styles.css') + '</style>', s)
    s = re.sub(r'<link rel="stylesheet" href="[./]*assets/b\.css">', lambda m: '<style>' + rd('assets/b.css') + '</style>', s)
    finales = ''
    if re.search(r'<script src="[./]*assets/b\.js" defer></script>', s):
        s = re.sub(r'<script src="[./]*assets/b\.js" defer></script>', '', s); finales += '<script>' + rd('assets/b.js') + '</script>'
    s = re.sub(r'<script src="[./]*assets/main\.js" defer></script>', lambda m: '<script>' + rd('assets/main.js') + '</script>' + finales, s)
    s = re.sub(r'(src|href)="[./]*(assets/[^"]+\.(?:svg|jpg))"', lambda m: f'{m.group(1)}="{datauri(m.group(2))}"', s)
    s = re.sub(r'<div class="cambia-diseno">.*?</div>', '', s, flags=re.S)
    return s
A = suelto('index.html', './'); B = suelto('propuesta-b/index.html', '../')
open(os.path.join(OUT, 'STOP Subastas - diseño A.html'), 'w', encoding='utf-8').write(A)
open(os.path.join(OUT, 'STOP Subastas - diseño B.html'), 'w', encoding='utf-8').write(B)
c = rd('comparar.html')
c = c.replace('<iframe id="A" src="index.html"', '<iframe id="A" srcdoc="' + html.escape(A, quote=True) + '"')
c = c.replace('<iframe id="B" src="propuesta-b/index.html"', '<iframe id="B" srcdoc="' + html.escape(B, quote=True) + '"')
c = re.sub(r'<a href="(index\.html|propuesta-b/index\.html)" target="_blank">Abrir solo esta</a>', '', c)
open(os.path.join(OUT, 'STOP Subastas - comparar A y B.html'), 'w', encoding='utf-8').write(c)
