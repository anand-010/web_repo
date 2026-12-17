"""Apply independently established electrical corrections to the review copy."""
import re, json
from uuid import uuid4
from inspect_design import ROOT, blocks, field

source = (ROOT/'original/esp32_rgb666.kicad_sch').read_text()
text = source
instances = {field(b,'Reference'): b for b in blocks(source) if b.startswith('(symbol\n')}
new_ids = {}

def uid(): return str(uuid4())
def label(name,x,y):
    return f'(label "{name}" (at {x} {y} 0) (effects (font (size 1.27 1.27)) (justify left bottom)) (uuid "{uid()}"))'
def wire(x1,y1,x2,y2):
    return f'(wire (pts (xy {x1} {y1}) (xy {x2} {y2})) (stroke (width 0) (type default)) (uuid "{uid()}"))'
def clone(ref,newref,value,x,y,footprint=None):
    b=instances[ref]
    ox,oy=map(float,re.search(r'\(at ([\d.-]+) ([\d.-]+)',b).groups())
    b=re.sub(r'\(at ([\d.-]+) ([\d.-]+) ([\d.-]+)\)',lambda m:f'(at {float(m[1])+x-ox:.4f} {float(m[2])+y-oy:.4f} {m[3]})',b)
    b=b.replace(f'(property "Reference" "{ref}"',f'(property "Reference" "{newref}"')
    b=b.replace(f'(reference "{ref}")',f'(reference "{newref}")')
    b=re.sub(r'\(property "Value" "[^"]*"',f'(property "Value" "{value}"',b)
    if footprint:
        b=re.sub(r'\(property "Footprint" "[^"]*"',f'(property "Footprint" "{footprint}"',b)
    b=re.sub(r'\(uuid "[^"]+"\)',lambda m:f'(uuid "{uid()}")',b)
    new_ids[newref]=re.search(r'\(uuid "([^"]+)"\)',b)[1]
    return b

# Break the mistaken FB-to-VOUT strap and LEDK-to-GND wire.
remove_ids=['c1f2e346-47d0-45bb-9570-ba6b50dee170','13107805-8f51-4f20-8684-b7e46befe92d']
for wanted in remove_ids:
    matches=[b for b in blocks(text) if b.startswith('(wire') and wanted in b]
    assert len(matches)==1
    text=text.replace(matches[0],'',1)

# Reflect Q1 vertically. Verify the resulting pin/net mapping using kicad-cli.
q=instances['Q1']
assert '(mirror ' not in q
qnew=q.replace('(unit 1)','(mirror x)\n\t\t(unit 1)',1)
text=text.replace(q,qnew,1)

# Add an uncluttered supply-support block to the right of the existing sheet.
text=text.replace('(paper "A4")','(paper "A3")',1)
add=[label('TPS_FB',115.57,85.09),label('+3.3V',115.57,87.63)]
add += [clone('R14','R22','1M',315,55),clone('R14','R23','180k',315,72.78)]
add += [label('+3.3V',315,51.19),wire(315,58.81,315,63.5),wire(315,63.5,315,68.97),
        label('TPS_FB',315,63.5),label('GND',315,76.59)]
for ref,x in [('C15',340),('C16',355),('C17',370)]:
    add += [clone('C8',ref,'22uF',x,60,'Capacitor_SMD:C_1206_3216Metric'),label('+3.3V',x,56.19),label('GND',x,63.81)]
add += [clone('C8','C18','10uF',385,60,'Capacitor_SMD:C_0805_2012Metric'),label('VBAT',385,56.19),label('GND',385,63.81)]
add += [f'(text "TPS63020 feedback and local decoupling" (at 347 35 0) (effects (font (size 1.8 1.8))) (uuid "{uid()}"))',
        f'(text "R22/R23: 1%\\nC15-C18: ceramic, >=10V; verify effective capacitance\\nLocate output capacitors at U3 VOUT/PGND" (at 350 92 0) (effects (font (size 1.27 1.27))) (uuid "{uid()}"))']
text=text.rstrip()[:-1]+'\n'+'\n'.join(add)+'\n)\n'
(ROOT/'working/esp32_rgb666.kicad_sch').write_text(text)
(ROOT/'reports/added-symbol-uuids.json').write_text(json.dumps(new_ids,indent=2))
print('Corrected FB/VOUT, separated LEDK, reflected Q1, added R22/R23 and C15-C18.')
