"""Read KiCad S-expression blocks without altering the source files."""
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent

def blocks(text, level=1):
    depth = 0
    quoted = escaped = False
    start = 0
    for i, char in enumerate(text):
        if quoted:
            if escaped:
                escaped = False
            elif char == '\\':
                escaped = True
            elif char == '"':
                quoted = False
        elif char == '"':
            quoted = True
        elif char == '(':
            if depth == level:
                start = i
            depth += 1
        elif char == ')':
            depth -= 1
            if depth == level:
                yield text[start:i+1]

def field(block, name):
    m = re.search(r'\(property "'+re.escape(name)+r'" "([^"]*)"', block)
    return m[1] if m else None

if __name__ == '__main__':
    text = (ROOT/'original/esp32_rgb666.kicad_pcb').read_text()
    for block in blocks(text):
        if block.startswith('(footprint'):
            ref = field(block, 'Reference')
            print(ref, re.search(r'\(at [^)]*\)', block)[0], field(block, 'Value'))
            if ref in ['U3', 'C14', 'R20', 'SW5', 'P1', 'R13', 'R14']:
                for pad in blocks(block):
                    if pad.startswith('(pad'):
                        print(' ', re.search(r'\(pad "[^"]*"',pad)[0],
                              re.search(r'\(at [^)]*\)',pad)[0],
                              re.search(r'\(net [^)]*\)',pad)[0] if '(net ' in pad else '')
        if block.startswith('(segment') and any(x in block for x in ['87.3875','50.0125','44.6375']):
            print(block)
