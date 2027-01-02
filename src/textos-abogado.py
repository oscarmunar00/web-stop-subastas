# Genera docs/Textos para revisar por un abogado.md: cuestionarios y preguntas frecuentes, tal como salen en la web.
import json, re
C = lambda f: json.load(open('contenido/' + f, encoding='utf-8'))
D, F, P = C('diagnostico.json'), C('preguntas-frecuentes.json'), C('perfiles.json')
PER = P['perfiles'] if isinstance(P, dict) else P
lim = lambda s: re.sub(r'\*\*?|~~', '', s or '')
o = ['# Textos para revisar por un abogado', '',
     'Cuestionarios de «Tu situación» y preguntas frecuentes de stopsubastas.com, tal como salen en la web. Redactados con',
     'Óscar Munar a partir de su práctica. Se pide comprobar que no hay errores jurídicos ni promesas que no se puedan cumplir.', '',
     '# 1. Cuestionarios', '']
for x in PER:
    d = D['perfiles'].get(x['id']); 
    if not d: continue
    o += [f"## {lim(x['titulo'])}", '', '### Preguntas', '']
    for i, q in enumerate(d['preguntas'], 1):
        o.append(f"{i}. **{lim(q['texto'])}**")
        for r in q['respuestas']:
            extra = []
            if r.get('fin'): extra.append(f"termina en «{lim(d['resultados'][r['fin']]['titulo'])}»" + (' (antes pregunta «¿Cuándo es?»: 48 horas, esta semana, este mes, más de un mes, no lo recuerda)' if r.get('cuando') else ''))
            if r.get('resultado'): extra.append(f"resultado «{lim(d['resultados'][r['resultado']]['titulo'])}»")
            if r.get('añade') or r.get('añadePor'): extra.append('añade un párrafo (ver abajo)')
            o.append(f"   - {lim(r['texto'])}" + (f" → {'; '.join(extra)}" if extra else ''))
        o.append('')
    o += ['### Resultados', '']
    for k, v in d['resultados'].items():
        o += [f"**{lim(v['titulo'])}**", '', *[f"> {lim(p)}" for p in v['texto'].split('\n\n')], '']
    o += ['### Párrafos que se añaden según las respuestas', '']
    for q in d['preguntas']:
        for r in q['respuestas']:
            if r.get('añadePor'):
                for k, t in r['añadePor'].items(): o.append(f"- Si responde «{lim(r['texto'])}» a «{lim(q['texto'])}» y el resultado es «{lim(d['resultados'][k]['titulo'])}»: {lim(t)}")
            elif r.get('añade'): o.append(f"- Si responde «{lim(r['texto'])}» a «{lim(q['texto'])}»: {lim(r['añade'])}")
    o += ['', f"**Párrafo final** (salvo avisos urgentes): {lim(d.get('cierre',''))} {lim(D.get('cierreComun',''))}", '']
o += ['# 2. Preguntas frecuentes', '']
for t in F['temas']:
    o += [f"## {lim(t['titulo'])}", '']
    for q in t['preguntas']: o += [f"**{lim(q['pregunta'])}**", '', lim(q['respuesta']), '']
open('docs/Textos para revisar por un abogado.md', 'w', encoding='utf-8').write('\n'.join(o))
