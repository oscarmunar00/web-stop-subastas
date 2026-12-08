# Junta la portada en un único HTML (estilos, script e imágenes dentro) que se abre con doble clic, sin descomprimir nada más.
import sys, re, base64, os
R = sys.argv[1]; OUT = sys.argv[2]
PAG = sys.argv[3] if len(sys.argv) > 3 else 'index.html'; NOMBRE = sys.argv[4] if len(sys.argv) > 4 else 'portada'
rd = lambda p: open(os.path.join(R, p), encoding='utf-8').read()
def datauri(p):
    b = open(os.path.join(R, p), 'rb').read()
    mime = 'image/svg+xml' if p.endswith('.svg') else 'image/jpeg'
    return f'data:{mime};base64,' + base64.b64encode(b).decode()
s = rd(PAG)
s = re.sub(r'<link rel="stylesheet" href="[./]*assets/styles\.css">', lambda m: '<style>' + rd('assets/styles.css') + '</style>', s)
s = re.sub(r'<script src="[./]*assets/main\.js" defer></script>', lambda m: '<script>' + rd('assets/main.js') + '</script>', s)
s = re.sub(r'(src|href)="[./]*(assets/[^"]+\.(?:svg|jpg))"', lambda m: f'{m.group(1)}="{datauri(m.group(2))}"', s)
open(os.path.join(OUT, f'STOP Subastas - {NOMBRE}.html'), 'w', encoding='utf-8').write(s)
