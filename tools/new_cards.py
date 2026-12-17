"""Write a manifest of the share cards that do not exist yet in assets/og/, for
tools/build-og-image.ps1 -Manifest. Usage, from the repo root:
python tools/new_cards.py <manifest.json>"""
import sys, os, json
sys.dont_write_bytecode = True  # no __pycache__ in tools/
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from seo_pages import pages

new = [p for p in pages('.') if not os.path.exists('assets/og/' + p['img'])]
for p in new:
    print(p['img'], '|', p['title'])
json.dump([{'title': p['title'], 'out': p['img']} for p in new],
          open(sys.argv[1], 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
print(len(new), 'new cards')
