#!/usr/bin/env python3
"""Prüft: Datum eines Termins im Katalog (daten/katalog.js, = Hauptseite)
== Datum auf allen SEO-Unterseiten (data-fav + data-d) und im Kalender-Abo (UID + DTSTART).
Aufruf: python3 pruefe_datum_konsistenz.py <repo-ordner>   (Exit 1 bei Abweichung)"""
import re, sys, json, glob, os
R = sys.argv[1] if len(sys.argv) > 1 else '.'
s = open(os.path.join(R, 'daten/katalog.js'), encoding='utf-8').read()
d = json.loads(json.loads(s[s.index('JSON.parse(')+11:s.rindex(')')]))
cat = {}
multi = set()
rows = d['events']['r']
cols = d['events']['t']
for r in rows:
    if isinstance(r, list) and len(r) > 5 and isinstance(r[1], str):
        if len(r) > 16 and r[16]: multi.add(r[1])
        if not (len(r) > 16 and r[16]):   # Mehrtagestermine zeigen Bautag/Zeitraum, nicht vergleichbar
            cat[r[1]] = r[5]            # id -> date
bad = []
for f in glob.glob(os.path.join(R, '**/index.html'), recursive=True):
    if '/blog/' in f: continue
    h = open(f, encoding='utf-8', errors='ignore').read()
    for m in re.finditer(r'data-fav="([^"]+)"[^>]*></button><div class="b" data-d="(\d{8})', h):
        i, dd = m.group(1), m.group(2)
        if i in cat and cat[i].replace('-', '') != dd:
            bad.append((f, i, cat[i], dd))
        elif i not in cat and i not in multi:
            print('HINWEIS (kein Fehler): nicht im Katalog (vermutlich Mehrtagestermin):', f, i)
for f in glob.glob(os.path.join(R, 'kalender/**/*.ics'), recursive=True):
    t = open(f, encoding='utf-8', newline='').read().replace('\r\n ', '').replace('\n ', '')
    for m in re.finditer(r'UID:([^@\r\n]+)@myeventhub\.de.*?DTSTART[^:]*:(\d{8})', t, re.S):
        i, dd = m.group(1), m.group(2)
        if i in cat and cat[i].replace('-', '') != dd and not i.endswith('-ende'):
            bad.append((f, i, cat[i], dd))
for b in bad[:50]: print('ABWEICHUNG', *b)
print(len(bad), 'Abweichungen')
sys.exit(1 if bad else 0)
