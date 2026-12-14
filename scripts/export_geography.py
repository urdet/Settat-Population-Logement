"""Extrait cartographique indépendant du classeur statistique, sans fusion de centres."""
import hashlib
import json
import math
import sys
from collections import Counter
from pathlib import Path
from urllib.request import urlopen

DEST = Path(__file__).resolve().parents[1] / 'web/public/data'
URL = 'https://raw.githubusercontent.com/zkousama/morocco-communes/main/data/v1/geometry/06.topojson'
CHECKSUM = 'f3627bc9543d1669bb5abfa453fc7a50ae73473984d68af0bc5211ad5e72c31b'


def label(ring):
    south, north = min(point[1] for point in ring), max(point[1] for point in ring)
    best = (-1, None)
    for step in range(1, 20):
        latitude = south + (north - south) * step / 20
        crossings = sorted(left + (right-left) * (latitude-bottom) / (top-bottom)
                           for (left, bottom), (right, top) in zip(ring, ring[1:])
                           if (bottom > latitude) != (top > latitude))
        for start, end in zip(crossings[::2], crossings[1::2]):
            best = max(best, ((end-start) * math.sin(math.pi * step / 20),
                              [round((start+end)/2, 6), round(latitude, 6)]))
    return best[1]


def export():
    raw = Path(sys.argv[1]).read_bytes() if len(sys.argv) > 1 else urlopen(URL, timeout=120).read()
    if hashlib.sha256(raw).hexdigest() != CHECKSUM:
        raise ValueError('Source géographique modifiée : réexaminer le découpage et les noms.')
    source = json.loads(raw)
    scale, offset = source['transform']['scale'], source['transform']['translate']
    arcs = []
    for arc in source['arcs']:
        east = north = 0
        points = []
        for delta_east, delta_north in arc:
            east += delta_east
            north += delta_north
            points.append([round(offset[0]+scale[0]*east, 6), round(offset[1]+scale[1]*north, 6)])
        arcs.append(points)

    def decode(indices):
        points = []
        for index in indices:
            part = arcs[index] if index >= 0 else arcs[~index][::-1]
            if points and points[-1] != part[0]:
                raise ValueError('Arc discontinu')
            points.extend(part[1:] if points else part)
        if points[0] != points[-1]:
            raise ValueError('Contour ouvert')
        return points

    census = json.loads((DEST / 'settat.json').read_text(encoding='utf-8'))
    places = [row for row in census['places'] if row['year'] == 2024]
    names = {row['name']: row['code'] for row in places if row['kind'] != 'centre_urbain'}
    split = {row['name'].removesuffix(' (centre)') for row in places if row['kind'] == 'centre_urbain'}
    features, nearby, uses = [], [], Counter()
    for feature in source['objects']['communes']['geometries']:
        props = feature['properties']
        code, name = props['code'], props['name']
        if not code.startswith('06461'):
            if code[5:7] == '01' and feature['type'] == 'Polygon':
                nearby.append(dict(name=name, point=label(decode(feature['arcs'][0]))))
            continue
        if feature['type'] != 'Polygon' or name not in names:
            raise ValueError(name)
        for ring in feature['arcs']:
            uses.update(index if index >= 0 else ~index for index in ring)
        rings = [decode(ring) for ring in feature['arcs']]
        properties = dict(name=name, ref=code, code=names.pop(name), split=name in split,
                          point=label(rings[0]))
        features.append(dict(type='Feature', properties=properties,
                             geometry=dict(type='Polygon', coordinates=rings)))
    if names or len(features) != 46 or len(split) != 3 or max(uses.values()) > 2:
        raise ValueError('Jointure communale à vérifier')
    output = dict(type='FeatureCollection', features=features, nearby=nearby,
                  outline=[arcs[key] for key, count in uses.items() if count == 1],
                  license=source['license'], attribution=source['attribution'], source=URL)
    (DEST / 'communes.geojson').write_text(json.dumps(output, ensure_ascii=False,
                                                       separators=(',', ':')), encoding='utf-8')
    print(len(features), 'communes ; correspondances réservées :', sorted(split))


if __name__ == '__main__':
    export()
