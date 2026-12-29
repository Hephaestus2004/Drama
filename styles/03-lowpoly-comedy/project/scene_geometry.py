from PIL import ImageDraw


def _poly(d, points, fill):
    d.polygon(points, fill=fill)


def _rect_poly(d, left, top, right, bottom, fill):
    _poly(d, [(left, top), (right, top), (right, bottom), (left, bottom)], fill)


def _facet(d, points, fill, shade=None):
    _poly(d, points, fill)
    if shade:
        _poly(d, shade[0], shade[1])


def draw_airport(d, size, progress=0.0):
    w, h = size
    horizon = int(h * 0.62)
    _rect_poly(d, 0, 0, w, h, '#b9d6df')
    _poly(d, [(0, 0), (w, 0), (int(w * .78), horizon), (0, horizon)], '#d7e8e9')
    _poly(d, [(0, horizon), (int(w * .78), horizon), (w, h), (0, h)], '#627987')
    for x in range(-120, w + 180, 180):
        _poly(d, [(x, int(h * .12)), (x + 28, int(h * .09)), (x + 54, horizon), (x + 16, horizon)], '#edf3ed')
    _rect_poly(d, int(w * .54), int(h * .14), int(w * .96), int(h * .31), '#173f60')
    _poly(d, [(int(w * .54), int(h * .14)), (int(w * .96), int(h * .14)), (int(w * .89), int(h * .19)), (int(w * .54), int(h * .24))], '#2d6681')
    _poly(d, [(int(w * .58), int(h * .22)), (int(w * .88), int(h * .22)), (int(w * .84), int(h * .28)), (int(w * .6), int(h * .28))], '#f0d48f')
    _rect_poly(d, int(w * .06), int(h * .55), int(w * .43), int(h * .75), '#315b73')
    _poly(d, [(int(w * .06), int(h * .55)), (int(w * .43), int(h * .55)), (int(w * .36), int(h * .62)), (int(w * .06), int(h * .67))], '#56849a')
    _poly(d, [(int(w * .1), int(h * .6)), (int(w * .31), int(h * .6)), (int(w * .25), int(h * .72)), (int(w * .1), int(h * .72))], '#9dc3c8')
    _rect_poly(d, int(w * .73), int(h * .59), int(w * .92), int(h * .84), '#273f51')
    _poly(d, [(int(w * .73), int(h * .59)), (int(w * .92), int(h * .59)), (int(w * .86), int(h * .66)), (int(w * .73), int(h * .71))], '#416a79')
    _poly(d, [(int(w * .76), int(h * .66)), (int(w * .88), int(h * .66)), (int(w * .84), int(h * .79)), (int(w * .76), int(h * .79))], '#b9d6d4')


def draw_kitchen(d, size, clock='1:00', progress=0.0):
    w, h = size
    floor = int(h * .66)
    _rect_poly(d, 0, 0, w, h, '#e3cfba')
    _poly(d, [(0, 0), (w, 0), (int(w * .7), floor), (0, floor)], '#f2e1ca')
    _rect_poly(d, 0, floor, w, h, '#8d6855')
    for x in range(-40, w, 150):
        _poly(d, [(x, floor), (x + 74, floor), (x + 28, h), (x - 48, h)], '#ad8065')
    _rect_poly(d, int(w * .04), int(h * .37), int(w * .44), int(h * .71), '#5d827b')
    _poly(d, [(int(w * .04), int(h * .37)), (int(w * .44), int(h * .37)), (int(w * .36), int(h * .44)), (int(w * .04), int(h * .49))], '#8daf9f')
    _rect_poly(d, int(w * .04), int(h * .33), int(w * .44), int(h * .4), '#c3a385')
    _poly(d, [(int(w * .08), int(h * .4)), (int(w * .2), int(h * .4)), (int(w * .17), int(h * .62)), (int(w * .08), int(h * .62))], '#91b8ad')
    _rect_poly(d, int(w * .51), int(h * .61), int(w * .96), int(h * .78), '#62463f')
    _poly(d, [(int(w * .51), int(h * .61)), (int(w * .96), int(h * .61)), (int(w * .88), int(h * .68)), (int(w * .51), int(h * .7))], '#8b6250')
    for x in (.62, .8):
        _poly(d, [(int(w * x), int(h * .58)), (int(w * (x + .08)), int(h * .57)), (int(w * (x + .1)), int(h * .66)), (int(w * (x + .02)), int(h * .68))], '#eee6d6')
        _poly(d, [(int(w * (x + .02)), int(h * .61)), (int(w * (x + .075)), int(h * .6)), (int(w * (x + .075)), int(h * .64)), (int(w * (x + .02)), int(h * .65))], '#b9c8bd')
    _rect_poly(d, int(w * .71), int(h * .06), int(w * .89), int(h * .2), '#684d46')
    _poly(d, [(int(w * .71), int(h * .06)), (int(w * .89), int(h * .06)), (int(w * .84), int(h * .11)), (int(w * .71), int(h * .14))], '#9a7763')
    _poly(d, [(int(w * .74), int(h * .1)), (int(w * .86), int(h * .1)), (int(w * .83), int(h * .16)), (int(w * .74), int(h * .16))], '#f1dca8')


def draw_character(d, role, bbox, expression='neutral', pose='idle', facing=1, progress=0.0):
    l, t, r, b = bbox
    cx = (l + r) // 2
    bw, bh = r - l, b - t
    ana = role.lower() == 'ana'
    skin = '#d6a078'
    skin_hi = '#efbd96'
    skin_shadow = '#b87861'
    hair = '#29252c'
    hair_hi = '#514047'
    shirt = '#d66b61' if ana else '#203e60'
    shirt_hi = '#ef9780' if ana else '#416b8a'
    shirt_shadow = '#a84950' if ana else '#152d48'
    eye = '#32232a'
    dark = '#3b252c'
    head_top = t + int(bh * .07)
    chin = t + int(bh * .39)
    head = [(l + int(bw * .22), t + int(bh * .13)), (l + int(bw * .34), head_top), (cx, t + int(bh * .025)), (r - int(bw * .34), head_top), (r - int(bw * .22), t + int(bh * .13)), (r - int(bw * .19), t + int(bh * .3)), (cx + int(bw * .13), chin), (cx, t + int(bh * .42)), (cx - int(bw * .13), chin), (l + int(bw * .19), t + int(bh * .3))]
    _poly(d, head, skin)
    _poly(d, [(l + int(bw * .22), t + int(bh * .13)), (cx, t + int(bh * .025)), (cx, t + int(bh * .2)), (l + int(bw * .2), t + int(bh * .3))], skin_hi)
    _poly(d, [(cx, t + int(bh * .2)), (r - int(bw * .2), t + int(bh * .3)), (cx + int(bw * .13), chin), (cx, t + int(bh * .42))], skin_shadow)
    if ana:
        chunks = [
            [(l + int(bw * .08), t + .08 * bh), (l + int(bw * .3), t + .02 * bh), (l + int(bw * .27), t + .3 * bh), (l + int(bw * .13), t + .52 * bh), (l + int(bw * .06), t + .4 * bh)],
            [(l + int(bw * .1), t + .18 * bh), (l + int(bw * .25), t + .12 * bh), (l + int(bw * .2), t + .67 * bh), (l + int(bw * .1), t + .74 * bh)],
            [(r - int(bw * .08), t + .08 * bh), (r - int(bw * .3), t + .02 * bh), (r - int(bw * .27), t + .3 * bh), (r - int(bw * .13), t + .52 * bh), (r - int(bw * .06), t + .4 * bh)],
            [(r - int(bw * .1), t + .18 * bh), (r - int(bw * .25), t + .12 * bh), (r - int(bw * .2), t + .67 * bh), (r - int(bw * .1), t + .74 * bh)],
            [(l + int(bw * .1), t + .08 * bh), (cx, t - .01 * bh), (r - int(bw * .1), t + .08 * bh), (cx, t + .16 * bh)],
        ]
        for index, chunk in enumerate(chunks):
            _poly(d, chunk, hair if index % 2 else hair_hi)
    else:
        _poly(d, [(l + int(bw * .18), t + .16 * bh), (cx - int(bw * .12), t + .02 * bh), (cx, t - .02 * bh), (cx + int(bw * .12), t + .02 * bh), (r - int(bw * .18), t + .16 * bh), (r - int(bw * .24), t + .23 * bh), (l + int(bw * .24), t + .23 * bh)], hair)
        _poly(d, [(l + int(bw * .2), t + .16 * bh), (cx, t + .02 * bh), (cx - int(bw * .02), t + .13 * bh), (l + int(bw * .24), t + .23 * bh)], hair_hi)
    shoulder_y = t + int(bh * .39)
    hip_y = b - int(bh * .1)
    _poly(d, [(l + int(bw * .16), shoulder_y), (cx, t + int(bh * .33)), (r - int(bw * .16), shoulder_y), (r - int(bw * .12), hip_y), (l + int(bw * .12), hip_y)], shirt)
    _poly(d, [(l + int(bw * .16), shoulder_y), (cx, t + int(bh * .33)), (cx, hip_y), (l + int(bw * .12), hip_y)], shirt_hi)
    _poly(d, [(cx, t + int(bh * .33)), (r - int(bw * .16), shoulder_y), (r - int(bw * .12), hip_y), (cx, hip_y)], shirt_shadow)
    _poly(d, [(cx - int(bw * .06), t + int(bh * .38)), (cx, t + int(bh * .43)), (cx + int(bw * .06), t + int(bh * .38)), (cx + int(bw * .03), hip_y), (cx - int(bw * .03), hip_y)], shirt_hi)
    arm_y = t + int(bh * .43)
    _poly(d, [(l + int(bw * .16), arm_y), (l + int(bw * .04), arm_y + int(bh * .06)), (l + int(bw * .08), b - int(bh * .22)), (l + int(bw * .2), b - int(bh * .27))], shirt)
    _poly(d, [(r - int(bw * .16), arm_y), (r - int(bw * .04), arm_y + int(bh * .06)), (r - int(bw * .08), b - int(bh * .22)), (r - int(bw * .2), b - int(bh * .27))], shirt_shadow)
    for side in (-1, 1):
        hand_x = cx + side * int(bw * .18)
        _poly(d, [(hand_x - int(bw * .055), b - int(bh * .28)), (hand_x + int(bw * .055), b - int(bh * .28)), (hand_x + int(bw * .04), b - int(bh * .17)), (hand_x, b - int(bh * .13)), (hand_x - int(bw * .04), b - int(bh * .17))], skin_hi)
    leg_y = b - int(bh * .1)
    _poly(d, [(cx - int(bw * .15), leg_y), (cx - int(bw * .02), leg_y), (cx - int(bw * .04), b), (cx - int(bw * .2), b)], '#354452')
    _poly(d, [(cx + int(bw * .02), leg_y), (cx + int(bw * .15), leg_y), (cx + int(bw * .2), b), (cx + int(bw * .04), b)], '#25313b')
    _poly(d, [(cx - int(bw * .22), b - int(bh * .02)), (cx - int(bw * .02), b - int(bh * .02)), (cx - int(bw * .03), b), (cx - int(bw * .24), b)], '#20252b')
    _poly(d, [(cx + int(bw * .02), b - int(bh * .02)), (cx + int(bw * .22), b - int(bh * .02)), (cx + int(bw * .24), b), (cx + int(bw * .04), b)], '#171d24')
    ey = t + int(bh * .235)
    eye_w = max(4, int(bw * .028))
    for ex in (cx - int(bw * .12), cx + int(bw * .12)):
        _poly(d, [(ex - eye_w, ey), (ex, ey - eye_w), (ex + eye_w, ey), (ex, ey + eye_w)], eye)
        _poly(d, [(ex - eye_w // 2, ey - eye_w // 2), (ex, ey - eye_w), (ex, ey)], '#f4e4c9')
    brow_y = ey - int(bh * .055)
    worried = expression in ('sad', 'crying', 'worried', 'bittersweet')
    if worried:
        _poly(d, [(cx - int(bw * .18), brow_y), (cx - int(bw * .06), brow_y + 5), (cx - int(bw * .07), brow_y + 9), (cx - int(bw * .19), brow_y + 4)], dark)
        _poly(d, [(cx + int(bw * .06), brow_y + 5), (cx + int(bw * .18), brow_y), (cx + int(bw * .19), brow_y + 4), (cx + int(bw * .07), brow_y + 9)], dark)
    else:
        _poly(d, [(cx - int(bw * .18), brow_y + 5), (cx - int(bw * .06), brow_y), (cx - int(bw * .07), brow_y + 5), (cx - int(bw * .19), brow_y + 9)], dark)
        _poly(d, [(cx + int(bw * .06), brow_y), (cx + int(bw * .18), brow_y + 5), (cx + int(bw * .19), brow_y + 9), (cx + int(bw * .07), brow_y + 5)], dark)
    mouth_y = t + int(bh * .315)
    if expression in ('laughing', 'proud', 'smile'):
        _poly(d, [(cx - int(bw * .09), mouth_y), (cx, mouth_y + int(bh * .025)), (cx + int(bw * .09), mouth_y), (cx + int(bw * .05), mouth_y + int(bh * .045)), (cx - int(bw * .05), mouth_y + int(bh * .045))], '#702f36')
    else:
        _poly(d, [(cx - int(bw * .08), mouth_y), (cx, mouth_y + (7 if worried else 3)), (cx + int(bw * .08), mouth_y)], dark)
    if expression == 'crying':
        _poly(d, [(cx - int(bw * .13), ey + eye_w), (cx - int(bw * .09), ey + eye_w), (cx - int(bw * .105), ey + int(bh * .11)), (cx - int(bw * .14), ey + int(bh * .08))], '#65b9cf')
        _poly(d, [(cx + int(bw * .09), ey + eye_w), (cx + int(bw * .13), ey + eye_w), (cx + int(bw * .14), ey + int(bh * .08)), (cx + int(bw * .105), ey + int(bh * .11))], '#65b9cf')
    if pose in ('phone', 'message'):
        _poly(d, [(r - int(bw * .01), t + int(bh * .36)), (r + int(bw * .13), t + int(bh * .4)), (r + int(bw * .1), t + int(bh * .59)), (r - int(bw * .04), t + int(bh * .54))], '#202733')
        _poly(d, [(r + int(bw * .02), t + int(bh * .42)), (r + int(bw * .08), t + int(bh * .42)), (r + int(bw * .08), t + int(bh * .46)), (r + int(bw * .02), t + int(bh * .46))], '#83b7c2')
    if pose == 'collar':
        _poly(d, [(cx, t + int(bh * .37)), (cx - int(bw * .13), t + int(bh * .52)), (cx - int(bw * .04), t + int(bh * .57)), (cx + int(bw * .03), t + int(bh * .4))], skin_hi)
