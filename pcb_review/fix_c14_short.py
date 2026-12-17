"""Re-route the existing VBAT branch around C14, preserving its endpoints."""
from pathlib import Path
from uuid import uuid4
from inspect_design import ROOT, blocks

source = ROOT/'original/esp32_rgb666.kicad_pcb'
target = ROOT/'working/esp32_rgb666.kicad_pcb'
text = source.read_text()
removed = {
    '94a05bca-15c3-4c05-b515-a9f24851f912',
    '9b617136-4fa3-4005-b8b9-30b6ea411e37',
    'c4a90ab2-dd11-47ee-b606-f7b0ff2608d9',
}
found = 0
for block in list(blocks(text)):
    if block.startswith('(segment') and any(uid in block for uid in removed):
        assert '(net "VBAT")' in block
        text = text.replace(block, '', 1)
        found += 1
assert found == 3
points = [(44.6375, 87.3875), (45.825, 86.2), (51.2, 86.2), (52, 85.4)]
new = []
for start, end in zip(points, points[1:]):
    new.append(f'''(segment
        (start {start[0]} {start[1]}) (end {end[0]} {end[1]})
        (width 0.2) (layer "B.Cu") (net "VBAT")
        (uuid "{uuid4()}")
    )''')
text = text.rstrip()[:-1] + '\n' + '\n'.join(new) + '\n)\n'
target.write_text(text)
print(f'Wrote {target}; replaced three VBAT segments, retained endpoints and net.')
