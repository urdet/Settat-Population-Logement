"""Fiche de soutenance consultable par double-clic sans Node, réseau ni WebGL."""
import json
import openpyxl
from html import escape
from pathlib import Path

PUBLIC = Path(__file__).resolve().parents[1] / 'web/public'


def number(value, digits=0):
    return f'{value:,.{digits}f}'.replace(',', ' ').replace('.', ',')


def publish():
    data = json.loads((PUBLIC / 'data/settat.json').read_text(encoding='utf-8'))
    series = {(row['year'], row['area']): row['values'] for row in data['series']}
    first, middle, last = [series[year, 'Province'] for year in (2004, 2014, 2024)]
    rural = series[2024, 'Rural']
    urban = series[2024, 'Urbain']
    prior = series[2014, 'Rural']
    ages = {row['year']: row['share'] for row in data['ages'] if row['group'] == '60+'}
    growth = [number((last[index]/first[index]-1)*100, 1) for index in (0, 1)]
    notes = [
        ('Le paradoxe de Settat', f'+{growth[0]} % contre +{growth[1]} %',
         'En vingt ans, le nombre de ménages augmente plus vite que la population. Les pourcentages ont chacun leur propre base de 2004.'),
        ('La croissance démographique ralentit',
         f'+{number(middle[0]-first[0])} puis +{number(last[0]-middle[0])} habitants',
         'Gains provinciaux sur deux décennies successives, sans interpolation annuelle.'),
        ('La structure par âge', f'{number(ages[2014],1)} % → {number(ages[2024],1)} %',
         'Part des personnes de 60 ans ou plus, de 2014 à 2024. Pas de pyramide détaillée pour 2024.'),
        ('Des ménages plus nombreux et plus petits', f'{number(first[2],1)} → {number(last[2],1)} personnes',
         f'Taille moyenne publiée. Entre 2014 et 2024, les campagnes perdent {number(prior[0]-rural[0])} habitants et gagnent {number(rural[1]-prior[1])} ménages.'),
        ('Les conditions de logement', f'{number(rural[3],1)} % et {number(rural[4],1)} %',
         'Ménages ruraux disposant respectivement de l’électricité et de l’eau courante en 2024. Les deux indicateurs ne décrivent pas un équipement conjoint.'),
        ('Les disparités territoriales', f'{number(urban[4]-rural[4],1)} points',
         f'Écart urbain − rural d’accès à l’eau courante en 2024. Le réseau public d’assainissement présente un écart de {number(urban[5]-rural[5],1)} points.'),
        ('Synthèse et limites', 'Suivre les ménages autant que les habitants',
         'Pas de conclusion causale. Ménages locaux uniquement en 2024. Centres distincts et limites historiques non harmonisées. Total légal provincial de 2004 conservé malgré un écart local de +1.'),
    ]
    sections = ''.join(f'<section><h2>0{index} · {escape(title)}</h2><strong>{escape(value)}</strong><p>{escape(text)}</p></section>'
                       for index, (title, value, text) in enumerate(notes, 1))
    page = """<!doctype html><html lang="fr"><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Settat Digital Twin · Soutenance hors connexion</title>
<script defer src="data/tableau.js"></script><script defer src="recit.js"></script>
<style>
body{background:#0c1827;color:#effbff;font:18px/1.6 system-ui;margin:0}main{max-width:840px;margin:auto;padding:4vw}
h1{font-size:clamp(25px,4vw,48px)}h2{font-size:18px}strong{color:#5edfe4;font-size:clamp(21px,3vw,34px)}
section{padding:16px 0;border-top:1px solid #6b859a;break-inside:avoid}
@media print{body,strong{color:black;background:white;font-size:11pt}h1,h2{font-size:13pt}section,p,h2{margin:0;padding:3px}}
</style><settat-recit></settat-recit><main><h1>SETTAT DIGITAL TWIN</h1><p>Province de Settat · RGPH 2004, 2014 et 2024 · Fiche hors connexion</p>"""
    page += sections + '<footer>INNIA Settat · HCP · Carnets 04 à 07. Transcriptions partiellement vérifiées.</footer></main></html>'
    (PUBLIC / 'soutenance.html').write_text(page, encoding='utf-8')
    # Script classique pour permettre aussi l'ouverture directe par file://.
    workbook = openpyxl.load_workbook(PUBLIC.parents[1] / 'data/cleaned/Settat_Dataset_Analyse_Fiable_2004_2024.xlsx', read_only=True, data_only=True)
    circles = {r[0]: r[5] for r in workbook['Communes_Clean'].iter_rows(min_row=2, values_only=True)}
    workbook.close()
    places = {}
    for row in data['places']:
        unit = places.setdefault(row['code'], {'name': row['name'], 'kind': row['kind']})
        unit[row['year']] = row['population']
        if row['year'] == 2024:
            unit.update(circle=circles[row['code']], households=row['households'])
    atlas = json.loads((PUBLIC / 'data/communes.geojson').read_text(encoding='utf-8'))
    def project(point):
        return round((point[0]+8.5)*300), round((33.5-point[1])*355)
    shapes = []
    for feature in atlas['features']:
        props = feature['properties']
        points = list(dict.fromkeys(project(p) for p in feature['geometry']['coordinates'][0]))
        shapes.append(dict(name=props['name'], path='M'+' '.join(f'{x},{y}' for x,y in points)+'Z',
                           point=project(props['point'])))
    payload = dict(units=list(places.values()), shapes=shapes,
                   province=[series[y,'Province'][0] for y in (2004,2014,2024)],
                   urban=[series[y,'Urbain'][0] for y in (2004,2014,2024)])
    (PUBLIC / 'data/tableau.js').write_text('window.settatStory = ' + json.dumps(payload,ensure_ascii=False) + '\n', encoding='utf-8')


if __name__ == '__main__':
    publish()
