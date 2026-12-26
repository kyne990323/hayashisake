"""Compare the published data with Kagataya's listings and full-size photographs.
Run with Python 3.12 and lxml. Pass --offline to check a previous successful download.
"""
from argparse import ArgumentParser
from datetime import datetime, timezone
from hashlib import sha256
from pathlib import Path
from urllib.error import HTTPError
from urllib.request import Request, urlopen
from urllib.robotparser import RobotFileParser
import json
import re
import sqlite3
import time
import unicodedata

from lxml import html

ROOT = Path(__file__).resolve().parents[2]
CACHE = ROOT / '.cache/kagataya/verified'
AGENT = 'HayashiSakeCatalog/1.0 (+https://kyne990323.github.io/hayashisake/)'
HOST = 'https://www.kagataya.net/'
PHOTOS = 'https://makeshop-multi-images.akamaized.net/kagataya/itemimages/'


def read(url):
    with urlopen(Request(url, headers={'User-Agent': AGENT}), timeout=25) as response:
        if response.url != url:
            raise ValueError('Review redirect for ' + url)
        return response.read(8_000_000)


def norm(value):
    return re.sub(r'\s+', ' ', unicodedata.normalize('NFKC', value)).strip()


def verify(row, offline, rules):
    key = row['product_code']
    url = row['url']
    if not re.fullmatch(r'\d{12}', key) or url != HOST + 'shopdetail/' + key + '/':
        raise ValueError('Unexpected product address')
    if not offline and not rules.can_fetch(AGENT, url):
        raise ValueError('Crawling disallowed')
    document = CACHE / (key + '.html')
    picture = CACHE / (key + '.image')
    raw = document.read_bytes() if offline else read(url)
    tree = html.fromstring(raw.decode('euc-jp'))

    def text(xpath):
        return norm(' '.join(tree.xpath(xpath + '//text()')))

    title = tree.xpath('//*[@id="r_detailWrap"]//h2')[0].text_content().strip()
    actual = {norm(th.text_content()): norm(th.getnext().text_content())
              for th in tree.xpath('//*[@class="spec"]//tr/th')}
    photo = tree.xpath('//meta[@property="og:image"]/@content')[0]
    if not re.fullmatch(re.escape(PHOTOS + key) + r'(?:_\w+)?\.(?:jpg|png)', photo):
        raise ValueError('Photo missing or belongs to a different listing')
    content = picture.read_bytes() if offline else read(photo)
    excerpt = norm(tree.xpath('//*[@class="detailTxt"]')[0].text_content()).split('商品コード')[0].strip()
    evidence = {
        'canonical': tree.xpath('//link[@rel="canonical"]/@href') == [url],
        'title': title == row['label'] and row['name_ja'] in title and row['brand_ja'] in title,
        'volume': title.endswith(str(row['volume_ml']) + 'ml'),
        'brewery': text('//*[@class="kura"]/*[@class="name"]') == row['brewery_ja'],
        'prefecture': row['prefecture_ja'] in text('//*[@class="kura"]') and
                      row['prefecture_ja'][:-1] + ')' in text('//*[@class="pankuzu"]'),
        'type': text('//th[contains(.,"タイプ")]/following-sibling::td[1]') == row['type_ja'],
        'storage': text('//th[contains(.,"保存方法")]/following-sibling::td[1]') == row['storage'],
        'chart': text('//*[@class="chart"]/*[@class="name"]') == row['taste_chart'],
        'specs': actual == json.loads(row['source_specs']),
        'tasting reference': sha256(excerpt.encode()).hexdigest() == row['tasting_sha256'],
        'photo link': row['photo'] == row['image_url'] == photo and
                      any(photo.split('/')[-1] in a for a in tree.xpath('//a/@href')),
        'photo content': sha256(content).hexdigest() == row['image_sha256'],
    }
    for col, field in [('alcohol','アルコール度数'), ('rice','使用米'), ('polishing','精米歩合'),
                       ('smv','日本酒度'), ('acidity','酸度'), ('yeast','使用酵母'),
                       ('pasteurization','生/火入れ'), ('ingredients','原材料'), ('amino_acid','アミノ酸')]:
        value = actual.get(field)
        if col == 'amino_acid' and not value:
            value = actual.get('アミノ酸度')
        evidence[col] = row[col] == (None if value in (None, '-', '') else value)
    changed = [k for k, ok in evidence.items() if not ok]
    if changed:
        raise ValueError('Recheck ' + ', '.join(changed))
    if not offline:
        document.write_bytes(raw)
        picture.write_bytes(content)
    checked = datetime.fromtimestamp(document.stat().st_mtime, timezone.utc)
    return dict(sake_id=row['sake_id'], url=url, label=title, checked=checked.isoformat(), checks=evidence)


def main():
    parser = ArgumentParser(description=__doc__)
    parser.add_argument('--offline', action='store_true')
    offline = parser.parse_args().offline
    CACHE.mkdir(parents=True, exist_ok=True)
    db = sqlite3.connect((ROOT / 'data/sake.sqlite').as_uri() + '?mode=ro', uri=True)
    db.row_factory = sqlite3.Row
    rows = db.execute("""SELECT x.*, v.*, s.photo,s.name_ja,b.name_ja AS brand_ja,b.brewery_ja,b.prefecture_ja
        FROM sakes s LEFT JOIN sources x ON s.id=x.sake_id
        LEFT JOIN specifications v ON s.id=v.sake_id JOIN brands b ON b.id=s.brand_id
        WHERE s.catalog_position IS NOT NULL ORDER BY s.catalog_position""").fetchall()
    db.close()
    if not rows:
        raise SystemExit('No catalog entries')
    rules = RobotFileParser()
    if not offline:
        try:
            rules.parse(read(HOST + 'robots.txt').decode('utf8').splitlines())
        except HTTPError as exc:
            if exc.code not in (404, 410):
                raise
            rules.parse([])
    passed = []
    for row in rows:
        if not offline:
            time.sleep(max(1.5, rules.crawl_delay(AGENT) or 0))
        try:
            passed.append(verify(row, offline, rules))
            print('OK', row['sake_id'], flush=True)
        except HTTPError as exc:
            print('HTTP', row['sake_id'], exc.code, flush=True)
            if exc.code in (403, 429, 503):
                break
        except Exception as exc:
            print('CHECK', row['sake_id'], exc, flush=True)
    print(len(passed), 'of', len(rows), 'listings matched')
    if len(passed) != len(rows):
        raise SystemExit(1)
    (CACHE / 'comparison.json').write_text(json.dumps(passed, ensure_ascii=False, indent=2), 'utf8')


if __name__ == '__main__':
    main()
