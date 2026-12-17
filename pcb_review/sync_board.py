"""Update KiCad 10 PCB text; kicad-cli validates all generated files."""
import math,re,json,runpy
from pathlib import Path
from uuid import uuid4
import xml.etree.ElementTree as ET
from inspect_design import ROOT, blocks, field

runpy.run_path(str(ROOT/'fix_c14_short.py'))
file=ROOT/'working/esp32_rgb666.kicad_pcb'
text=file.read_text()
root=ET.parse(ROOT/'reports/working-netlist.xml').getroot()
mapping={(n.get('ref'),n.get('pin')):net.get('name') for net in root.find('nets') for n in net}
components={c.get('ref'):c for c in root.find('components')}
newids=json.loads((ROOT/'reports/added-symbol-uuids.json').read_text())
fps={field(b,'Reference'):b for b in blocks(text) if b.startswith('(footprint')}
def uid():return str(uuid4())
def at(b):
    return list(map(float,re.search(r'\(at ([\d.-]+) ([\d.-]+)(?: ([\d.-]+))?\)',b).groups(default='0')))
def pads(b):return [x for x in blocks(b) if x.startswith('(pad')]
def number(b):return re.search(r'^\(pad "([^"]*)"',b)[1]
def net(b):
    m=re.search(r'\(net "([^"]*)"\)',b);return m[1] if m else ''
def position(ref,num):
    f=fps[ref];pad=next(x for x in pads(f) if number(x)==num)
    x,y,a=at(f);px,py,_=at(pad);r=math.radians(a)
    return (round(x+px*math.cos(r)+py*math.sin(r),6),round(y-px*math.sin(r)+py*math.cos(r),6))
def setnet(b,name):
    if '(net "' in b:return re.sub(r'\(net "[^"]*"\)',f'(net "{name}")',b)
    return b[:-1]+f' (net "{name}") (pintype "passive"))'

changed=[];clear=[]
for ref,f in list(fps.items()):
    nf=f
    for pad in pads(f):
        num=number(pad);name=mapping.get((ref,num));old=net(pad)
        if name and name!=old:
            x,y=position(ref,num);changed.append(dict(ref=ref,pin=num,at=[x,y],old=old,new=name))
            sx,sy=map(float,re.search(r'\(size ([\d.-]+) ([\d.-]+)\)',pad).groups())
            clear.append((x,y,max(sx,sy)/2+.01,old))
            nf=nf.replace(pad,setnet(pad,name),1)
    fps[ref]=nf

for ref,x,y,a in [('R10',77,131,0),('C9',77,133,180)]:
    f=fps[ref]
    for pad in pads(f):
        px,py=position(ref,number(pad));clear.append((px,py,.65,net(pad)))
    fps[ref]=re.sub(r'\(at [^)]*\)',f'(at {x} {y} {a})',f,count=1)

for b in list(blocks(text)):
    if b.startswith('(footprint'):text=text.replace(b,fps[field(b,'Reference')],1)
    if b.startswith('(via') and net(b)=='VBAT' and at(b)[0]>75 and at(b)[1]>120:
        text=text.replace(b,'',1)
    if b.startswith('(segment'):
        pts=[tuple(map(float,m)) for m in re.findall(r'\((?:start|end) ([\d.-]+) ([\d.-]+)\)',b)]
        if (net(b)=='VBAT' and any(x>75 and y>120 for x,y in pts)) or any(u in b for u in ['473754b8-7f9a-465f-982e-3f59ad54532b','5fc8deee-d0a1-4b79-bcce-7bf3f952f360','d41a207f-6092-4a4b-a593-633621a3666c','5394f68a-5024-41f6-9a74-a15d639d68a9']) or net(b)=='Net-(U3-VINA)' or any(net(b)==old and any(abs(px-x)<radius and abs(py-y)<radius for px,py in pts) for x,y,radius,old in clear):
            text=text.replace(b,'',1)

placements={'R22':(78,137,0),'R23':(78,139,0),'C15':(84.0,135.5,-90),'C16':(88.5,140,-90),'C17':(92.5,140,-90),'C18':(82.25,123.8,0)}
librarybase=Path('/var/lib/flatpak/runtime/org.kicad.KiCad.Library.Footprints/x86_64/stable/active/files/footprints')
add=[]
for ref,(x,y,a) in placements.items():
    c=components[ref];lib,fp=c.findtext('footprint').split(':')
    f=(librarybase/(lib+'.pretty')/(fp+'.kicad_mod')).read_text().strip()
    f=f.replace(f'(footprint "{fp}"',f'(footprint "{lib}:{fp}"',1)
    for sub in list(blocks(f)):
        if sub.startswith(('(version','(generator')):f=f.replace(sub,'',1)
    f=f.replace('(layer "F.Cu")',f'(layer "F.Cu") (at {x} {y} {a}) (uuid "{uid()}") (path "/{newids[ref]}")',1)
    f=f.replace('(property "Reference" "REF**"',f'(property "Reference" "{ref}"',1)
    f=f.replace(f'(property "Value" "{fp}"',f'(property "Value" "{c.findtext("value")}"',1)
    for pad in pads(f):
        np=setnet(pad,mapping[(ref,number(pad))]);np=np[:-1]+f' (uuid "{uid()}"))'
        # Pad orientation is absolute in the board file; footprint geometry is local.
        px,py,pa=at(pad)
        np=re.sub(r'\(at [^)]*\)',f'(at {px} {py} {pa+a})',np,count=1)
        f=f.replace(pad,np,1)
    fps[ref]=f;add.append(f)

def route(name,points,width=.2,layer='F.Cu'):
    for a,z in zip(points,points[1:]):
        if a==z:continue
        add.append(f'(segment (start {a[0]} {a[1]}) (end {z[0]} {z[1]}) (width {width}) (layer "{layer}") (net "{name}") (uuid "{uid()}"))')
def p(ref,num):return position(ref,num)
route('Net-(U3-VINA)',[p('U3','1'),(79.1125,131.75),p('C9','1')])
route('Net-(U3-VINA)',[p('R10','2'),(77.9125,132.95),p('C9','1')])
route('+3.3V',[p('U3','4'),(82.5,132.525),p('C15','1')],.25)
route('+3.3V',[p('U3','5'),(83,132.025),(82.5,132.525)],.25)
route('+3.3V',[p('C15','1'),(85.7,135.725),(85.7,137.5),(86.725,138.525),p('C16','1'),p('C17','1')],.8)
route('GND',[p('C15','2'),(84,141.475),p('C16','2'),p('C17','2')],.8)
route('/TPS_FB',[p('U3','3'),(82,132.4),(80.5,133.9),(80.5,135.5),p('R22','2')])
route('/TPS_FB',[p('R22','2'),(78.9125,138),(77.0875,138),p('R23','1')])

route('VBAT',[p('U3','11'),p('U3','10')],.25)
route('VBAT',[p('U3','10'),(83,128.2125),(83.1125,128.1),p('C8','1')],.4)
route('VBAT',[p('C18','1'),(81.3,124.8),(83.1125,124.8),(83.1125,125.5),p('C8','1')],.25)

file.write_text(text.rstrip()[:-1]+'\n'+'\n'.join(add)+'\n)\n')
(ROOT/'reports/pcb-net-changes.json').write_text(json.dumps(changed,indent=2))
print('Updated',len(changed),'pad nets; added',len(placements),'footprints.')
for ref in ['U3','R10','C9','C8','C15','C16','C17','C18','R22','R23','Q1','R8']:
    print(ref,[(number(x),p(ref,number(x)),net(x)) for x in pads(fps[ref])])
