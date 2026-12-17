"""Synchronize the corrected schematic nets and place the new supply passives.

Run with KiCad's bundled Python. This edits only the review working copy.
"""
from pathlib import Path
import xml.etree.ElementTree as ET
import json, pcbnew as p

ROOT=Path(__file__).resolve().parent
file=ROOT/'working/esp32_rgb666.kicad_pcb'
b=p.LoadBoard(str(file))
fps={f.GetReference():f for f in b.GetFootprints()}
xml=ET.parse(ROOT/'reports/working-netlist.xml').getroot()
nets={n.GetNetname():n for n in b.GetNetsByNetcode().values()}
mapping={}
for n in xml.find('nets'):
    name=n.get('name')
    if name not in nets:
        net=p.NETINFO_ITEM(b,name); b.Add(net); nets[name]=net
    for node in n:
        mapping[(node.get('ref'),node.get('pin'))]=name

def xy(x,y):return p.VECTOR2I(p.FromMM(x),p.FromMM(y))
def pos(pad):return [p.ToMM(pad.GetX()),p.ToMM(pad.GetY())]
def pads(f):return [x for x in b.GetPads() if x.GetParentFootprint().GetReference()==f.GetReference()]
def pad(ref,num):return fps[ref].FindPadByNumber(num)
changed=[]
for ref,f in fps.items():
    for x in pads(f):
        name=mapping.get((ref,x.GetNumber()))
        if name and name!=x.GetNetname():
            changed.append({'ref':ref,'pin':x.GetNumber(),'at':pos(x),'old':x.GetNetname(),'new':name})
            # Remove traces landing on a pad whose electrical net has changed.
            # Leave unrelated parts of an old net intact for later routing.
            rect=x.GetBoundingBox()
            for t in list(b.GetTracks()):
                if not isinstance(t,p.PCB_VIA) and t.GetNetname()!=name and (rect.Contains(t.GetStart()) or rect.Contains(t.GetEnd())):
                    b.Remove(t)
            x.SetNet(nets[name])

uuids=json.loads((ROOT/'reports/added-symbol-uuids.json').read_text())
placements={
 'R22':(78.0,137.0,0),'R23':(78.0,139.0,0),
 'C15':(84.5,137.5,-90),'C16':(88.5,137.5,-90),'C17':(92.5,137.5,-90),
 'C18':(85.5,126.3,0),
}
for c in xml.find('components'):
    ref=c.get('ref')
    if ref not in placements:continue
    library,footprint=c.findtext('footprint').split(':')
    f=p.FootprintLoad('/app/extensions/Library/Footprints/footprints/'+library+'.pretty',footprint)
    assert f is not None
    f.SetReference(ref); f.SetValue(c.findtext('value'))
    f.SetFPID(p.LIB_ID(library,footprint))
    f.SetPath(p.KIID_PATH('/'+uuids[ref]))
    x,y,angle=placements[ref];f.SetPosition(xy(x,y));f.SetOrientationDegrees(angle)
    b.Add(f);fps[ref]=f
    for xpad in pads(f):xpad.SetNet(nets[mapping[(ref,xpad.GetNumber())]])
    f.Reference().SetTextSize(xy(.8,.8));f.Reference().SetTextThickness(p.FromMM(.12))

# Move the VINA filter left of U3 to make room for the output path.
for ref,x,y,angle in [('R10',77,131,0),('C9',77,133,180)]:
    f=fps[ref]
    for xpad in pads(f):
        rect=xpad.GetBoundingBox()
        for t in list(b.GetTracks()):
            if not isinstance(t,p.PCB_VIA) and (rect.Contains(t.GetStart()) or rect.Contains(t.GetEnd())):b.Remove(t)
    f.SetPosition(xy(x,y));f.SetOrientationDegrees(angle)
for t in list(b.GetTracks()):
    if t.GetNetname()=='Net-(U3-VINA)':b.Remove(t)

def route(name,points,width=.2,layer=p.F_Cu):
    for a,z in zip(points,points[1:]):
        if a==z:continue
        t=p.PCB_TRACK(b);t.SetStart(xy(*a));t.SetEnd(xy(*z));t.SetWidth(p.FromMM(width));t.SetLayer(layer);t.SetNet(nets[name]);b.Add(t)
def via(name,x,y):
    v=p.PCB_VIA(b);v.SetPosition(xy(x,y));v.SetWidth(p.FromMM(.6));v.SetDrill(p.FromMM(.3));v.SetViaType(p.VIATYPE_THROUGH);v.SetLayerPair(p.F_Cu,p.B_Cu);v.SetNet(nets[name]);b.Add(v)

route('Net-(U3-VINA)',[pos(pad('U3','1')),(79.1125,131.75),pos(pad('C9','1'))])
route('Net-(U3-VINA)',[pos(pad('R10','2')),(77.9125,132.95),pos(pad('C9','1'))])
route('+3.3V',[pos(pad('U3','4')),(82.5,132.6),(84.5,134.6),pos(pad('C15','1'))],.25)
route('+3.3V',[pos(pad('U3','5')),(83,132.1),(82.5,132.6)],.25)
route('+3.3V',[pos(pad('C15','1')),pos(pad('C16','1')),pos(pad('C17','1'))],.8)
route('GND',[pos(pad('C15','2')),pos(pad('C16','2')),pos(pad('C17','2'))],.8)
route('/TPS_FB',[pos(pad('U3','3')),(82,132.4),(80.5,133.9),(80.5,135.5),pos(pad('R22','2'))])
route('/TPS_FB',[pos(pad('R22','2')),(79.5,137.5875),(79.5,138.2),(77.0875,140.6125),pos(pad('R23','1'))])

p.SaveBoard(str(file),b)
(ROOT/'reports/pcb-net-changes.json').write_text(json.dumps(changed,indent=2))
print('Synchronized net changes:',json.dumps(changed))
print('New pad positions:')
for ref in ['U3','R10','C9','C8','C15','C16','C17','C18','R22','R23','Q1','R8']:
    print(ref,[(x.GetNumber(),pos(x),x.GetNetname()) for x in pads(fps[ref])])
