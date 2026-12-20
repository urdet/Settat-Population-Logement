import csv
import json
import math
from pathlib import Path

from openpyxl import load_workbook

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'data/cleaned/Settat_Dataset_Analyse_Fiable_2004_2024.xlsx'
DEST = ROOT / 'web/public/data'
YEARS = (2004, 2014, 2024)
AREAS = ('Province', 'Urbain', 'Rural')
METRICS = ['Population légale', 'Nombre de ménages', 'Taille moyenne des ménages',
           'Électricité', 'Eau potable courante', 'Réseau public', 'Fosse septique']
CHECKS = []


def table(name):
    folder = 'structure_population' if name.startswith('structure_') else name.split('_')[0]
    filename = ROOT / 'outputs' / folder / 'tables' / (name + '.csv')
    CHECKS.append(str(filename.relative_to(ROOT).as_posix()))
    with filename.open(encoding='utf-8-sig', newline='') as stream:
        return list(csv.DictReader(stream))


def check(condition, message):
    if not condition:
        raise ValueError(message)


def topic_data():
    """Compléments des carnets 04 et 06, dans l'ordre Province, Urbain, Rural."""
    def percentage(value):
        number = float(value)
        check(0 <= number <= 100, value)
        return number

    def by_area(row):
        return [percentage(row[area]) for area in AREAS]

    def history(name):
        rows = table(name)
        result = {}
        for label in dict.fromkeys(row['indicateur'] for row in rows):
            group = {r['milieu']: r for r in rows if r['indicateur'] == label}
            result[label] = [
                [percentage(group[area][str(y)]) if group[area][str(y)] else None
                 for area in AREAS] for y in YEARS
            ]
        return result

    age_rows = {r['milieu']: r for r in table('structure_parts_age_par_milieu_2014')}
    sex = {r['sexe']: percentage(r['part_pct']) for r in table('structure_parts_sexe_2024')}
    check(math.isclose(sum(sex.values()), 100), sex)
    comfort = table('logement_confort_type_2004_2014')
    return dict(
        ages2014=[[percentage(age_rows[area][key]) for key in ('0-14_pct', '15-59_pct', '60+_pct')]
                  for area in ('urbain', 'rural')],
        sex2024=[sex['Masculin'], sex['Feminin']],
        buildingAge=history('logement_anciennete'),
        tenure=history('logement_statut'),
        environment={r['indicateur']: by_area(r) for r in table('logement_environnement_2024')},
        stock=[dict(label=r['indicateur'], share=percentage(r['Part (%)']), estimate=int(r['Effectif estimé']))
               for r in table('logement_parc_urbain_2024')],
        comfort=[{r['indicateur']: by_area(r) for r in comfort if int(r['annee']) == y}
                 for y in (2004, 2014)],
    )


def export():
    book = load_workbook(SOURCE, data_only=True)
    sources = []

    def reference(url):
        check(url.startswith('https://www.hcp.ma/'), url)
        if url not in sources:
            sources.append(url)
        return sources.index(url)

    indicators = {}
    for row in book['Indicateurs_Analyse_Sure'].iter_rows(min_row=2, values_only=True):
        code, year, _, title, area, value = row[:6]
        title = {'Assainissement réseau public': 'Réseau public',
                 'Assainissement fosse septique': 'Fosse septique'}.get(title, title)
        if title not in METRICS:
            continue
        key = (year, area, title)
        check(key not in indicators and row[9] == 'present', key)
        indicators[key] = (value, reference(row[11]), code)

    housing = table('logement_services')
    series = []
    for record in table('menages_dataset_analyse'):
        year, area = int(record['annee']), record['milieu']
        values = [float(record[field]) for field in ('population', 'menages', 'taille_moyenne')]
        for title in METRICS[3:]:
            service, = [item for item in housing if item['mesure'] == title and int(item['annee']) == year]
            values.append(float(service[area]))
        originals, links, codes = zip(*(indicators[year, area, title] for title in METRICS))
        check(tuple(values) == originals and all(math.isfinite(value) and value >= 0 for value in values)
              and all(value <= 100 for value in values[3:]), (year, area, values, originals))
        series.append(dict(year=year, area=area, values=values, links=links, codes=codes))

    overview = table('synthese_province')
    for year in YEARS:
        province, urban, rural = [next(item['values'] for item in series if item['year'] == year
                                      and item['area'] == area) for area in AREAS]
        summary, = [item for item in overview if int(item['annee']) == year]
        for index, field in enumerate(('Habitants', 'Ménages')):
            check(province[index] == urban[index] + rural[index] == int(summary[field]), field)
    check(len(series) == 9, 'Couverture provinciale')

    ages = []
    comparison = table('synthese_ages')
    for year, group, share, _, _, url, *_ in book['Age_Parts_Comparables'].iter_rows(min_row=2, values_only=True):
        match, = [item for item in comparison if item['classe_age'] == group]
        check(share == float(match[str(year)]) and 0 <= share <= 100, group)
        ages.append(dict(year=year, group=group, share=share, link=reference(url)))
    for year in YEARS[1:]:
        check(math.isclose(sum(item['share'] for item in ages if item['year'] == year), 100, abs_tol=.15), year)

    pyramid = []
    detail = table('structure_pyramides_ages_2004_2014')
    for census in table('structure_couverture_age_2004_2014'):
        year = int(census['annee'])
        total = int(census['Âges déclarés'])
        records = [item for item in detail if int(item['annee']) == year]
        check(year in YEARS[:2] and sum(float(item['effectif']) for item in records) == total, year)
        for lower in range(75, -1, -5):
            group = f'{lower}-{lower + 4}' if lower < 75 else '75+'
            pair = []
            for sex in ('Masculin', 'Feminin'):
                item, = [row for row in records if row['classe_age'] == group and row['sexe'] == sex]
                value = float(item['effectif'])
                check(value.is_integer() and value >= 0 and
                      abs(100 * value / total - float(item['part_pct'])) < .000051, item)
                pair.append(int(value))
            pyramid.append(dict(year=year, group=group, male=pair[0], female=pair[1], total=total))

    places = []
    for row in book['Communes_Analyse_Sure'].iter_rows(min_row=2, values_only=True):
        code, _, name, kind, circle, year, population, households = row[:8]
        check(row[8] == 'detail_territorial' and population > 0 and year in YEARS and
              (households is None if year != 2024 else households > 0), row)
        places.append(dict(code=code, name=name, kind=kind, year=year, population=population,
                           circle=circle, households=households, link=reference(row[11])))
    check(len(places) == len({(item['code'], item['year']) for item in places}) == 147, 'Unités')
    for year in YEARS:
        units = [row for row in places if row['year'] == year]
        check(len(units) == len({row['code'] for row in units}) == 49, year)
        check(sum(row['kind'] == 'centre_urbain' for row in units) == 3, year)
        check(len({row['group'] for row in ages if row['year'] == year}) ==
              (0 if year == 2004 else 3), year)
        check(len({row['group'] for row in pyramid if row['year'] == year}) ==
              (0 if year == 2024 else 16), year)
    for change in table('synthese_variations'):
        start, end = map(int, change['Période'].split('–'))
        before, after = [next(item['values'] for item in series if item['year'] == year
                              and item['area'] == change['Milieu']) for year in (start, end)]
        for index, label in enumerate(('Habitants', 'Ménages')):
            check(after[index] - before[index] == int(change[label]), change)
            rate = (after[index] / before[index] - 1) * 100
            check(math.isclose(rate, float(change[label + ' (%)']), abs_tol=.00001), change)
    warnings = [row[0] for row in book['QC_Recalcule'].iter_rows(min_row=2, values_only=True)
                if row[2] not in ('ok', 'corrige')]
    data = dict(series=series, ages=ages, pyramid=pyramid, places=places, sources=sources,
                topics=topic_data())
    manifest = dict(workbook=SOURCE.name, controls=CHECKS, metrics=METRICS, warnings=warnings,
                    counts={key: len(value) for key, value in data.items()})
    DEST.mkdir(parents=True, exist_ok=True)
    for name, payload in [('settat', data), ('manifest', manifest)]:
        text = json.dumps(payload, ensure_ascii=False, allow_nan=False, indent=2)
        (DEST / f'{name}.json').write_text(text + '\n', encoding='utf-8')
    print(manifest['counts'], 'Alertes :', *warnings)


if __name__ == '__main__':
    export()
