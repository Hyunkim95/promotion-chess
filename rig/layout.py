"""Lays the page's own HTML and CSS out at real phone sizes with a print engine (WeasyPrint) over a frame of the game.
Not a browser: it shows where things sit and whether they overlap, not how the page behaves.
layout.py page.html out.png W H SCREEN [game.png] [left,right,top,bottom safe areas]"""
import sys, re, subprocess, math, os
from weasyprint import HTML
src, out, W, H, screen = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4]), sys.argv[5]
game = sys.argv[6] if len(sys.argv) > 6 else ''
L, R, T, B = [float(x) for x in (sys.argv[7] if len(sys.argv) > 7 else '0,0,0,0').split(',')]
t = open(src, encoding='utf8').read(); css = re.search(r'<style>(.*?)</style>', t, re.S)[1]; body = re.search(r'<body>(.*?)<script', t, re.S)[1]
css = re.sub(r'/\*.*?\*/', '', css, flags=re.S)
def blocks(c):
    o, i = '', 0
    while i < len(c):
        if c.startswith('@media', i):
            j = c.index('{', i); d, k = 1, j + 1
            while d: d += {'{': 1, '}': -1}.get(c[k], 0); k += 1
            q = c[i + 6:j]; ok = all((W if a == 'width' else H) <= int(v) if m == 'max' else (W if a == 'width' else H) >= int(v) for m, a, v in re.findall(r'(max|min)-(width|height):(\d+)px', q))
            if 'portrait' in q: ok = ok and H > W
            if 'landscape' in q: ok = ok and H <= W
            if ok: o += c[j + 1:k - 1]
            i = k
        else: o += c[i]; i += 1
    return o
import base64
css = css.replace('__FONT__', base64.b64encode(open(os.path.dirname(src) + '/dela.woff2', 'rb').read()).decode())
css = blocks(css)
css = re.sub(r'(?<![-\w])button(?=[\s,{:.])', '.btnx', css); body = body.replace('<button', '<div class="btnx"').replace('</button>', '</div>').replace('__WINWORD__', 'three')
for n, v in dict(left=L, right=R, top=T, bottom=B).items(): css = css.replace(f'env(safe-area-inset-{n})', f'{v}px')
big, small = ('58px', '42px') if 'mouse' in screen else ('50px', '38px')
def crown(m):
    if 'var(--k)' not in m[0]: return m[0]
    z = lambda v: re.sub(r'calc\([^;{}]*', lambda q: q[0].replace('var(--z,1)', '1.2'), v)
    return z(m[0]).replace('var(--k)', big) + (z(m[0].replace('.king', '.king:not(.lead)')).replace('var(--k)', small) if ':not' not in m[0] else '')
css = re.sub(r'@keyframes[^{]*\{(?:[^{}]*\{[^{}]*\})*[^{}]*\}', '', css)
css = re.sub(r'\.king[^{}]*\{[^{}]*\}', crown, css)
css = css.replace('calc(var(--c,0)*1%)', '0%').replace('var(--a)', '2.2rad')
for n in 'uLRTB':
    vs = re.findall(r'--%s:((?:[^;{}()]|\([^()]*\))+)' % n, css); css = css.replace(f'var(--{n})', 'calc(' + vs[-1] + ')')
def ev(m):
    e = m[0]
    e = re.sub(r'([\d.]+)vw', lambda q: str(float(q[1]) * W / 100), e); e = re.sub(r'([\d.]+)vh', lambda q: str(float(q[1]) * H / 100), e); e = re.sub(r'([\d.]+)em', lambda q: str(float(q[1]) * 16), e)
    e = e.replace('px', '').replace('calc', '').replace('clamp(', 'CL('); return '%.2fpx' % eval(e, {'CL': lambda a, b, c: max(a, min(b, c)), 'max': max, 'min': min})
fn = re.compile(r'\b(?:calc|max|min|clamp)\((?:[^()]|\((?:[^()]|\((?:[^()]|\([^()]*\))*\))*\))*\)')
css = '\n'.join(l if 'cubic' in l and 'calc' not in l else fn.sub(ev, l) for l in css.split('\n'))
css = re.sub(r'@keyframes.*?\}\s*\}', '', css); css = css.replace('position:fixed', 'position:absolute').replace('display:none!important', 'display:none')
if os.environ.get('BODY'): body = open(os.environ['BODY'], encoding='utf8').read(); body = re.sub(r'<canvas.*?</canvas>', '', body); ink = lambda i, c: re.sub(r'(<div[^>]*id="%s".*?</svg>)' % i, lambda m: m[1].replace('currentColor', c), body, flags=re.S); body = ink('bAttack', '#120b08'); body = re.sub(r'(<div id="hp".*?</div>)', lambda m: m[1].replace('currentColor', '#ff7a66'), body, flags=re.S); body = re.sub(r'(<div id="warn".*?</div>)', lambda m: m[1].replace('currentColor', '#ff4a36' if 'red' in m[1] else '#ffcb6b'), body, flags=re.S); body = body.replace('currentColor', '#fff3dc'); body = body.replace('<button', '<div class="btnx"').replace('</button>', '</div>')
def show(i): 
    global body; body = re.sub(r'(<(?:div|button|dl|p)[^>]*id="%s"[^>]*?) hidden>' % i, r'\1>', body)
def hide(i):
    global body; body = re.sub(r'(<(?:div|button|dl|p)[^>]*id="%s")' % i, r'\1 hidden', body)
def fill(i, h):
    global body; body = re.sub(r'(<(\w+)[^>]*id="%s"[^>]*>).*?(</\2>)' % i, lambda m: m[1] + h + m[3], body, flags=re.S)
touch = 'mouse' not in screen
if screen.startswith('title'): show('play'); hide('bar')
if screen.startswith('pause'): hide('title'); show('pause'); show('hud')
CALL = {'0': 'Pawn of the dead!', '1': 'Knightmare!', '2': 'Bish slapped!', '3': 'Rook and roll!', '4': 'Queening spree!', '5': 'Kill or be kinged!', '6': 'Rest in pieces!', '7': 'Checkmate!'}
if screen.startswith('play'):
    hide('title'); show('hud'); 'call' in screen or show('warn'); show('hunt')
    red = 'red' in screen
    if 'teach' in screen: show('tMove'); show('tLook')
    fill('hunt', 'Hunt the king: Bishop Please needs 2 more kills'); fill('feed', '<div>Knight Owl killed Gambit Annie ♟</div><div class="me">You killed en_passant ♞</div><div>Bishop Please killed tempo tantrum ♝</div>')
    fill('board', ''.join(f'<li class="{c}"><span class="sw" style="background:{k}"></span><b>{g}</b><span>{n}</span><i>{p}</i></li>' for n, g, p, k, c in [('Bishop Please', '♚', '1 of 3', '#1fb0b4', ''), ('fork_lift', '♜', '1 of 2', '#a9b433', ''), ('You', '♝', '1 of 2', '#f3e4c8', 'me')]))
    fill('pips', '<s class="on"></s><s></s>'); body = body.replace('<div id="rank"><div class="big"></div>', '<div id="rank"><div class="big">Rook</div>').replace('<div id="pips"><s class="on"></s><s></s></div><p></p>', '<div id="pips"><s class="on"></s><s></s></div><p>1 more kill for Queen</p>'); fill('hp', 'Can take 2 hits')
    sz = 96; body = re.sub(r'<div id="warn"[^>]*><i></i><s></s><u></u><b></b></div>', f'<div id="warn" class="{"red now" if red else "now"}"><i style="width:{sz}px;height:{sz}px"></i><s></s>{"<u></u>" if red else ""}<b>{"Roll" if red else "Block"}</b></div>', body)
    body = body.replace('class="btn" id="bRoll"', 'class="btn now red" id="bRoll"') if red else body.replace('class="btn" id="bBlock"', 'class="btn now" id="bBlock"')
call = re.search(r'call(\d)', screen)
if call:
    k = call[1]; body = body.replace('<div id="call"><div class="big"></div><p></p></div>', '<div id="call" class="on" data-k="%s"><div class="big" id="plate">%s</div><p>%s</p></div>' % (k, ' '.join('<span>%s</span>' % w for w in CALL[k].split()), 'fork_lift took you down as a queen. Back to pawn.' if k == '6' else ''))
    body = body.replace('<div id="hud">', '<div id="hud" class="calling">')
if call and k not in '67': body = body.replace('<div class="big">Rook</div>', '<div class="big">%s</div>' % ['Pawn', 'Knight', 'Bishop', 'Rook', 'Queen', 'King'][int(k)]).replace('1 more kill for Queen', ['1 more kill for Knight', '1 more kill for Bishop', '2 more kills for Rook', '2 more kills for Queen', '2 more kills for King', '3 more kills to win'][int(k)]).replace('<s class="on"></s><s></s>', '<s></s><s></s>')
bg = f'background:url(file://{os.path.abspath(game)}) 0 0/{W}px {H}px;' if game else ''
extra = f'@page{{size:{W}px {H}px;margin:0}}html,body{{width:{W}px;height:{H}px}}body{{position:relative;{bg}}}#c{{display:none}}[hidden]{{display:none!important}}'
doc = HTML(string=f'<!DOCTYPE html><html><head><style>{css}\n{extra}</style></head><body class="{"touch" if touch else ""}">{body}</body></html>').render()
def boxes(b):
    yield b
    for c in getattr(b, 'children', []): yield from boxes(c)
if call or os.environ.get('ONLY'):
    # Where the words are, in the shares of the screen that the page hands the game.
    q = next(b for b in boxes(doc.pages[0]._page_box) if b.element is not None and b.element.get('id') == 'plate'); print('%.4f,%.4f,%.4f' % (q.border_width() / 2 / W, q.border_height() / H, (q.border_box_y() + q.border_height() / 2) / H))
if os.environ.get('ONLY'): sys.exit()
doc.copy(doc.pages[:1]).write_pdf('/tmp/lay.%d.pdf' % os.getpid()); f = '/tmp/lay.%d' % os.getpid()
subprocess.run(['pdftoppm', '-png', '-singlefile', '-r', '96', f + '.pdf', out[:-4]], check=True)
