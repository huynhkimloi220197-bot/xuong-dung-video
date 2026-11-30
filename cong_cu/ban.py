#!/usr/bin/env python3
"""Đặt số phiên bản cho cả web: python3 cong_cu/ban.py 0.5.0
Ghi bản đồ nạp (importmap) vào index.html để MỌI tệp js đều mang ?v=<bản> → máy người dùng không lẫn tệp cũ với tệp mới."""
import json, os, re, sys
GOC = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
ban = sys.argv[1]
tep = sorted(f'./js/{f}' for f in os.listdir(f'{GOC}/js') if f.endswith('.js') and f != 'nghe-worker.js') + ['./vendor/mediabunny.mjs']
bd = {'imports': {t: f'{t}?v={ban}' for t in tep}}
p = f'{GOC}/tu-dung.html'; s = open(p, encoding='utf-8').read()
s = re.sub(r'\s*<script type="importmap">.*?</script>', '', s, flags=re.S)
s = re.sub(r'<script type="module" src="js/app2\.js\?v=[^"]*"></script>',
           f'<script type="importmap">{json.dumps(bd, ensure_ascii=False)}</script>\n<script type="module" src="js/app2.js?v={ban}"></script>', s)
s = re.sub(r'(Phiên bản )[\d.]+[\w.-]*', rf'\g<1>{ban}', s)
s = re.sub(r'(css/app2\.css\?v=)[^"]*', rf'\g<1>{ban}', s)   # cả tệp giao diện cũng mang số bản
open(p, 'w', encoding='utf-8').write(s)
q = f'{GOC}/js/app2.js'; a = open(q, encoding='utf-8').read()
a = re.sub(r"(PHIEN_BAN\s*=\s*')[^']*'", rf"\g<1>{ban}'", a); open(q, 'w', encoding='utf-8').write(a)
print('tu-dung.html →', ban, '·', len(tep), 'tệp')
p = f'{GOC}/index.html'; s = open(p, encoding='utf-8').read()   # cổng xưởng
s = re.sub(r'(\.(?:m?js|css)\?v=)[^"\']*', rf'\g<1>{ban}', s); s = re.sub(r'(Phiên bản )[\d.]+[\w.-]*', rf'\g<1>{ban}', s)
open(p, 'w', encoding='utf-8').write(s); print('index.html (cổng xưởng) →', ban)
q = f'{GOC}/js/xuong.js'; a = open(q, encoding='utf-8').read(); a = re.sub(r"(PHIEN_BAN = ')[^']*'", rf"\g<1>{ban}'", a); open(q, 'w', encoding='utf-8').write(a)   # cổng xưởng tự báo bản mới
v = f'{GOC}/version.json'; d = json.load(open(v, encoding='utf-8')); d['phien_ban'] = ban; json.dump(d, open(v, 'w', encoding='utf-8'), ensure_ascii=False)
