"""Derive trace contours, in drawing coordinates, from Electrohome 54-7294-01.
Run with the January 1981 PDF. This is geometry recovery, not a netlist:
labels, overprinted pads and occlusions can join/split conductors.
"""
import cv2, numpy as np, subprocess, sys, json, tempfile
from pathlib import Path

def contours(pdf,page,width,rect):
    with tempfile.TemporaryDirectory() as d:
        base=d+'/plate'
        subprocess.run(['pdftoppm','-scale-to',str(width),'-singlefile','-f',str(page),'-l',str(page),'-png',pdf,base],check=True)
        im=cv2.imread(base+'.png',0)
    x,y,r,b=rect
    # Extract screened copper areas independently of dense black lettering.
    roi=im[y:b,x:r]
    mask=cv2.inRange(roi,145,239)
    mask=cv2.morphologyEx(mask,cv2.MORPH_CLOSE,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(5,5)))
    mask=cv2.morphologyEx(mask,cv2.MORPH_OPEN,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(4,4)))
    loops,_=cv2.findContours(mask,cv2.RETR_LIST,cv2.CHAIN_APPROX_SIMPLE)
    return [(cv2.approxPolyDP(c,1.35,True).reshape(-1,2)+[x,y]).flatten().tolist()
       for c in loops if cv2.contourArea(c)>42]

data=[contours(sys.argv[1],12,1630,[156,131,1442,1157]), contours(sys.argv[1],11,1110,[180,153,690,618])]
print([(len(l),sum(len(c)//2 for c in l)) for l in data])
Path('public/dao/crt/traces.js').write_text('// Recovered copper outlines. See scripts/crt/extract-copper.py\nexport const traces='+json.dumps(data,separators=(',',':'))+';\n')
