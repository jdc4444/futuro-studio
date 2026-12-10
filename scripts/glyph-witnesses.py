"""Build source-bound specimens. Dependencies: Pillow, NumPy, OpenCV, Shapely, PyMuPDF.
Inputs are the unmodified Selenga Figure 2 JPEG (pdfimages -f 5 -l 5 -j),
Commons Orkhon.svg and the pinned Alignment archive portable-assets directory.
"""
import argparse
import hashlib
import json
import re
import unicodedata
import xml.etree.ElementTree as ET
from pathlib import Path

import cv2
import numpy as np
import pymupdf
import shapely
from PIL import Image

REV = 'e0b98a54a8aa2c9944ed810114445047d4e0d718'
COMMONS = 'https://commons.wikimedia.org/wiki/File:'
ARCHIVE = f'https://github.com/jdc4444/alignment-archive-browser/blob/{REV}/'
SELENGA = 'https://research-repository.griffith.edu.au/server/api/core/bitstreams/b76222f7-7203-4bc0-87da-9d077a5729e9/content#page=5'
PREVIEWS = 'portable-assets/wiki-file-previews/'
def source(title, url, author, license_name, license_url, path, evidence):
    from urllib.parse import quote
    return dict(title=title, url=url, credit=author, license=license_name, licenseUrl=license_url,
                archive=ARCHIVE + quote(path), evidence=evidence)

sources = {
    'selenga': source('Selenga · Figure 2', SELENGA, 'Irina Ponomareva', 'CC BY 4.0',
                      'https://creativecommons.org/licenses/by/4.0/',
                      'portable-assets/alignment-media/Screenshot 2025-02-10 at 5.59.52 PM.png',
                      'The archive contains details of the plate. Coordinates refer to Figure 2 on PDF page 5 of the paper.'),
    'picture-rock': source('Picture Rock Pass · panel diagram', COMMONS+'Picture_Rock_Pass_Petroglyphs_07.jpg',
                      'Orygun', 'CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/',
                      PREVIEWS+'df622b941f1346f30bc1.jpg',
                      'Alignment 0, page 113 in both editions, reproduces this diagram. Page 112 describes the site.'),
    'orkhon': source('Orkhon · Tengri', COMMONS+'Orkhon.svg', 'Ch1902', 'Public domain',
                      COMMONS+'Orkhon.svg#Licensing',PREVIEWS+'2a4104d979d73ed1306e.png',
                      'Alignment 0, page 1185 in both editions. The archive screenshot F08GNCJAA7J has identical decoded pixels.'),
    'wedjat': source('Egypt · left wedjat eye', COMMONS+'Eye_of_Horus_bw.svg', 'Jeff Dahl', 'CC BY-SA 4.0',
                     'https://creativecommons.org/licenses/by-sa/4.0/',
                     'portable-assets/alignment-media/Screenshot 2025-02-07 at 7.10.34 PM.png',
                     'Drive edition, page 1631. Studio edition, page 1630. Both contain the same archive screenshot.'),
    'di': source('Shang · Dì', COMMONS+'Shang_oracle_bone_graph_for_帝_Di_(Deity)_n.1.svg', 'Aethelwolf Emsworth',
                 'Public domain', COMMONS+'Shang_oracle_bone_graph_for_帝_Di_(Deity)_n.1.svg#Licensing',
                 PREVIEWS+'a52099f0f404a1cc9275.png','The archive preserves this drawing in a transparent preview of the source vector.'),
    'ukhtasar': source('Ukhtasar · engraved slab', COMMONS+'Bull_Petroglyph_Ukhtasar_Volcano.jpg',
                      'MEDIACRAT / WOWARMENIA', 'CC BY-SA 3.0','https://creativecommons.org/licenses/by-sa/3.0/',
                      PREVIEWS+'53e0e80dc35b058e57e7.jpg',
                      'Alignment 0, page 1085 in both editions, shows this photograph on its Commons file page.'),
}
def digest(path):
    with path.open('rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def checked_source(path, expected):
    actual = digest(path)
    if actual != expected:
        raise ValueError(f'Unexpected source bytes for {path}: {actual}')
    return path

def raster_svg(body, width, height):
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{width}" height="{height}">{body}</svg>'
    with pymupdf.open(stream=svg.encode(),filetype='svg') as doc:
        return doc[0].get_pixmap(alpha=False).pil_image().convert('RGB')

def polygon_path(mask):
    # The union of pixel cells preserves interior holes and detached strokes.
    runs = np.diff(np.pad(mask.astype('int8'),((0,0),(1,1))),axis=1)
    ys, starts = np.where(runs == 1)
    _, stops = np.where(runs == -1)
    cells = shapely.box(starts,ys,stops,ys+1)
    geometry = shapely.union_all(cells)
    geometry = geometry.simplify(.64,preserve_topology=True)
    parts = []
    for polygon in shapely.get_parts(geometry):
        for ring in [polygon.exterior,*polygon.interiors]:
            pts = [f'{int(x)} {int(y)}' for x,y in list(ring.coords)[:-1]]
            parts.append('M'+'L'.join(pts)+'Z')
    return ''.join(parts)

def specimen(out, group, key, title, original, mask):
    ys,xs = np.nonzero(mask)
    bounds = (max(0,int(xs.min())-5),max(0,int(ys.min())-5),
              min(original.width,int(xs.max())+6),min(original.height,int(ys.max())+6))
    x,y,x1,y1 = bounds
    target = mask[y:y1,x:x1].astype(bool)
    outline = polygon_path(target)
    check = raster_svg(f'<path d="{outline}" fill-rule="evenodd"/>',x1-x,y1-y)
    painted = np.asarray(check.convert('L')) < 128
    overlap = np.count_nonzero(target & painted) / np.count_nonzero(target | painted)
    if overlap < .975:
        raise ValueError(f'Low source fidelity: {key} {overlap}')
    slug = f'{group}-{key}'
    original.crop(bounds).save(out/f'{slug}.png',optimize=True)
    return dict(id=slug,group=group,title=title,source=slug+'.png',size=[x1-x,y1-y],crop=bounds,
                path=outline,iou=round(overlap,5),inkPixels=int(target.sum()))

# Groups follow the labels on the published plate. Coordinates are annotated on a
# 1050 x 772 reference. A group may contain several figures or disconnected strokes.
NONFIG = ['Rows of vertical lines','Single vertical line','Chaotic vertical lines','Rows of dots','Single dot',
          'Chaotic dots','Rows of crosses','Single cross','Rows of saltires','Single saltire',
          'Circle / ring','Wheel-like design','Horizontal line','Rows of oblique lines','Single oblique line']
HUMAN = ['V-shaped','Simple','Herringbone','Wide and short','Long tail','Elongated',
         'Square shoulders and legs','Square shoulders','Square legs']
BIRDS = ['Birds of prey','Kite-like','Eagle-like','Falcon-like','Other naturalistic bird',
         'Stick','Geometric','Square','Cross-like','Bird-track shape','Ambiguous']
def nearest(x,y,seeds):
    return min(seeds,key=lambda item:(x-item[0])**2+(y-item[1])**2)[2]
def plate_group(x,y):
    if x < 621:
        if y < 340:
            col = np.searchsorted([115,232,359,490],x)
            row = np.searchsorted([120,221],y)
            return int(5*row+col)
        if y < 519:
            seeds = [(60,414,0),(123,468,0),(189,416,0),(269,459,1),(355,414,2),(423,471,3),(516,419,4)]
        elif y < 650:
            seeds = [(66,584,5),(157,548,5),(257,595,6),(348,552,6),(436,594,7),(527,571,7)]
        else:
            return 24+(8 if x < 137 else 9 if x < 279 else 10)
        return 24+nearest(x,y,seeds)
    if y < 340:
        if x < 775: return 15+(0 if y < 182 else 1)
        if x >= 941: return 20
        if y > 185: return 19
        return 17 if x < 857 else 18
    if y < 525: return 21+int(np.searchsorted([758,912],x))
    return 35+int(x>840)

def selenga(out,path):
    im = Image.open(path).convert('RGB')
    r,g,b = np.moveaxis(np.array(im,dtype='int16'),2,0)
    red = (r-np.maximum(g,b)>54).astype('uint8')
    count, labels, _, centres = cv2.connectedComponentsWithStats(red)
    by_group = np.full(count,-1)
    for i in range(1,count):
        x,y = centres[i]
        by_group[i] = plate_group(x*1050/im.width,y*772/im.height)
    names = NONFIG+HUMAN+BIRDS+['Rectangular enclosure','Round enclosure']
    batches = by_group[labels]
    records = [specimen(out,'selenga',str(i+1).zfill(2),name,im,batches==i) for i,name in enumerate(names)]
    assert sum(r['inkPixels'] for r in records)==int(red.sum())
    return records

def picture_rock(out,path):
    im = Image.open(path).convert('RGB')
    black = (np.asarray(im.convert('L'))<70).astype('uint8')
    _, labels, stats, _ = cv2.connectedComponentsWithStats(black)
    # Anchors on isolated ink components. The large left figure has a detached forearm.
    groups = [
        ('Upper left figure',[(89,125),(199,198)]),
        ('Lower left figure',[(93,239)]),
        ('Middle panel · upper figure',[(254,220)]),
        ('Middle panel · small figure',[(251,257)]),
        ('Middle panel · lower figure',[(263,284)]),
        ('Upper right of centre',[(439,167)]),
        ('Lower right of centre',[(416,232)]),
        ('Far right · lower figure',[(607,209)]),
    ]
    lookup = {(x,y):i for i,(x,y,*_) in enumerate(stats)}
    return [specimen(out,'picture-rock',str(i+1),name,im,np.isin(labels,[lookup[p] for p in pts]))
            for i,(name,pts) in enumerate(groups)]

def orkhon(out,path):
    raw = path.read_bytes()
    root = ET.fromstring(raw)
    ns = {'s':'http://www.w3.org/2000/svg'}
    layer = root.find('s:g',ns)
    def offset(g):return np.array([float(v) for v in re.findall(r'-?[\d.]+',g.get('transform'))])
    # Render the full source as supplied, separately from the normalized paths.
    src = raster_svg(raw.decode().split('<svg',1)[1].split('>',1)[1].rsplit('</svg>',1)[0],486,162)
    records = []
    for g,c in zip(layer.findall('s:g/s:g',ns),'𐰃𐰼𐰭𐱅',strict=True):
        node = g.find('s:path',ns)
        numbers = np.array([float(v) for v in re.findall(r'-?[\d.]+',node.get('d'))]).reshape(-1,2)
        pts = numbers+offset(layer)+offset(g)
        left,top = np.maximum(0,np.floor(pts.min(axis=0)-3)).astype(int)
        right,bottom = np.minimum(src.size,np.ceil(pts.max(axis=0)+3)).astype(int)
        crop = [int(v) for v in [left,top,right,bottom]]
        d = 'M'+'L'.join(f'{x-left:.5f} {y-top:.5f}' for x,y in pts)+'Z'
        slug = 'orkhon-'+f'{ord(c):x}'
        src.crop(crop).save(out/(slug+'.png'))
        records.append(dict(id=slug,group='orkhon',title=unicodedata.name(c).replace('OLD TURKIC LETTER ORKHON ','Orkhon '),
                            char=c,source=slug+'.png',path=d,stroke=1,sourcePath=node.get('id'),crop=crop,
                            size=[crop[2]-crop[0],crop[3]-crop[1]]))
    return list(reversed(records))

# The exact archive rasters also occur as embedded images in both PDF editions.
# Windows exclude surrounding captions and figure borders. Coordinates are on
# an aspect-preserving 1050-pixel-wide preview and are scaled to native pixels.
CHINESE = [
    ('tian','Western Zhou · Tiān','Zhou_grapheme_for_Tiān_天_(Heaven),_version_1.svg',
     'Aethelwolf Emsworth','7.19.15','a3321ed11c8160b18f725e19e1c463be67b16a4ca7a31f618a35429c3758703c',1177,(842,61,1010,275)),
    ('shang-jia','Shang · Shàngjiǎ','Shang_grapheme_for_Shàngjiǎ_上甲_(Supreme_Ancestor),_version_1.svg',
     'Aethelwolf Emsworth','7.19.56','b4da70df6f90e077c0b1fe873f9b9541e4b66ef96c59e06b1090408cae7fef76',1178,(839,358,1011,538)),
    ('dancer','Shang · dancer','舞-oracle.svg','Wikimedia Commons contributors / Richard Sears',
     '7.27.17','e4322094cb1f5c1838ba72b203593a7767af2ae78691a71aa8e93773b7752e27',1192,(873,99,974,208)),
]

def chinese(out,archive):
    from urllib.parse import quote
    records = []
    for key,title,file,author,time,sha,page,window in CHINESE:
        path = 'portable-assets/slack-export/downloaded_files/screenshot_2025-03-03_at_'+time+'___pm_1.png'
        url = COMMONS+quote(file)
        sources[key] = source(title,url,author,'Public domain',url+'#Licensing',path,
                              f'Alignment 0, page {page} in both editions. The archive screenshot and embedded image have identical decoded pixels.')
        im = Image.open(checked_source(archive/path,sha)).convert('RGB')
        left,top,right,bottom = [round(v*im.width/1050) for v in window]
        ink = np.zeros((im.height,im.width),dtype=bool)
        ink[top:bottom,left:right] = np.asarray(im.convert('L'))[top:bottom,left:right] < 115
        r = specimen(out,key,'graph',title,im,ink)
        r['alignmentPage'] = page
        records.append(r)
    return records

def eye_and_di(out,archive):
    path = archive/'portable-assets/alignment-media/Screenshot 2025-02-07 at 7.10.34 PM.png'
    im = Image.open(checked_source(path,'cb012e995d197b3cab6f4d3e9abf268a819b15d7d60d890ce2100ce76743ba38')).convert('RGB')
    gray = np.asarray(im.convert('L'))
    ink = np.zeros(gray.shape,dtype=bool)
    # Caption frame on the 960-pixel-wide reference. Only ink inside the frame is selected.
    left,top,right,bottom = [round(v*im.width/960) for v in (729,21,942,183)]
    ink[top:bottom,left:right] = gray[top:bottom,left:right]<115
    eye = specimen(out,'wedjat','left','Left wedjat eye',im,ink)
    path = archive/PREVIEWS/'a52099f0f404a1cc9275.png'
    image = Image.open(checked_source(path,'704995a9d3c39b4def9b2188aad3e1d45d38303f60cd8fde143139b642f31087')).convert('RGBA')
    white = Image.new('RGB',image.size,'white')
    white.paste(image,mask=image.getchannel('A'))
    di = specimen(out,'di','graph','Dì · oracle bone form',white,np.asarray(white.convert('L'))<128)
    return [eye,di]

def photographs(out,archive):
    metadata = json.loads(Path(__file__).with_name('glyph-photo-sources.json').read_text())
    records = []
    for item in metadata:
        path = checked_source(archive/item['archive'],item['sha256'])
        key = 'photo-'+item['sha256'][:12]
        evidence = 'Photograph preserved in the Alignment archive.'
        if item.get('page'):
            evidence += f" Both editions of Alignment 0 show this subject on page {item['page']}."
        sources[key] = source(item['title'],item['url'],item['credit'],item['license'],item['licenseUrl'],item['archive'],evidence)
        with Image.open(path) as im:
            im.thumbnail((800,800))
            name = key+'.jpg'
            im.convert('RGB').save(out/name,quality=86,optimize=True)
            records.append(dict(id=key,group=key,title=item['title'],source=name,size=list(im.size),category='photographs'))
    return records

def main():
    parser=argparse.ArgumentParser(description=__doc__)
    for name in ('plate','orkhon','archive','out'):parser.add_argument('--'+name,type=Path,required=True)
    args=parser.parse_args(); args.out.mkdir(parents=True,exist_ok=True)
    path=checked_source(args.plate,'de95eccd3b9c41af35813231f0e0f9e06b60b9f86c84d444b792e68a4345bc31')
    runic=checked_source(args.orkhon,'f53e171a8d79e421f8ea5e5756fd549dec4ffe73d5ab7116b21a585e85f76621')
    record=selenga(args.out,path)+orkhon(args.out,runic)
    def archive_file(name):return args.archive/PREVIEWS/name
    diagram=archive_file('df622b941f1346f30bc1.jpg')
    photo=archive_file('53e0e80dc35b058e57e7.jpg')
    # Archive preview filenames use a separate cache key. Verify content bytes.
    checked_source(diagram,'6b41dd5d03ae03a1fdda60a1a2dc22723ae64b2f85eee1d8b57dc1fbabeabbd1')
    checked_source(photo,'db54c3bd87bb1d6b10d56fd00e70330cbe6cfab07683f3f06d2b919b5fc8a543')
    record+=picture_rock(args.out,diagram)
    record+=chinese(args.out,args.archive)
    record+=eye_and_di(args.out,args.archive)
    photo_name='ukhtasar-slab.jpg'
    with Image.open(photo) as im:
        im.save(args.out/photo_name,quality=90,optimize=True)
        record.append(dict(id='ukhtasar-slab',group='ukhtasar',title='Engraved figures on the slab',
                           source=photo_name,size=list(im.size)))
    record+=photographs(args.out,args.archive)
    (args.out/'specimens.json').write_text(json.dumps(dict(sources=sources,records=record),ensure_ascii=False,separators=(',',':'))+'\n')

if __name__=='__main__': main()
