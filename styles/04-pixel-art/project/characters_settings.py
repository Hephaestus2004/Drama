"""Three original 270 x 480 pixel-art story plates, drawn with Pillow.

Pass an ImageDraw.Draw instance backed by a 270 x 480 RGB image. All marks
use integer coordinates and colors from the shared, 32-color palette.
"""

PALETTE = {
    "ink": "#171c2a",
    "deep": "#25283a",
    "midnight": "#30384e",
    "navy": "#35455f",
    "navy_lit": "#52627b",
    "slate": "#687788",
    "steel": "#8996a1",
    "fog": "#b8c4c1",
    "paper": "#e8e4cf",
    "cream": "#fff0d3",
    "skin": "#d89b70",
    "skin_shadow": "#aa6c56",
    "skin_lit": "#efbc89",
    "hair": "#3f3038",
    "hair_lit": "#67434a",
    "coral": "#df7168",
    "coral_lit": "#f19579",
    "coral_dark": "#b84f59",
    "gold": "#eed080",
    "amber": "#ca9557",
    "teal": "#438e8c",
    "teal_lit": "#78b9a8",
    "green": "#56816a",
    "green_lit": "#91ab78",
    "brown": "#745448",
    "brown_lit": "#a57656",
    "tile": "#d2cbb8",
    "grout": "#aaa999",
    "purple": "#74617e",
    "rose": "#c57b87",
    "blue": "#799eb8",
    "water": "#a6c4c6",
}


def _box(draw, xy, color):
    draw.rectangle(xy, fill=PALETTE[color])


def _poly(draw, points, color):
    draw.polygon(points, fill=PALETTE[color])


def _line(draw, points, color, width=1):
    draw.line(points, fill=PALETTE[color], width=width)


def _ana_head(draw, x, y, scale=1, crying=False):
    """Long, stepped dark hair frames Ana's face; scale 2 is the close-up."""
    def b(x0, y0, x1, y1, color):
        _box(draw, (x + x0 * scale, y + y0 * scale,
                    x + x1 * scale, y + y1 * scale), color)

    b(3, 5, 49, 68, "hair")
    b(0, 15, 8, 78, "hair")
    b(44, 14, 54, 80, "hair")
    b(7, 15, 46, 53, "skin")
    b(11, 25, 42, 46, "skin_lit")
    b(7, 46, 46, 53, "skin_shadow")
    b(8, 12, 38, 21, "hair")
    b(8, 18, 13, 34, "hair")
    b(39, 13, 47, 31, "hair")
    b(15, 8, 43, 15, "hair_lit")
    b(9, 52, 15, 73, "hair_lit")
    b(45, 49, 50, 72, "hair_lit")
    b(14, 30, 18, 33, "ink")
    b(34, 30, 38, 33, "ink")
    b(13, 26, 20, 27, "hair")
    b(33, 26, 40, 27, "hair")
    b(24, 34, 28, 41, "skin_shadow")
    b(19, 45, 35, 46, "coral_dark" if crying else "brown")
    if crying:
        b(15, 34, 18, 44, "water")
        b(34, 34, 37, 49, "water")
        b(14, 43, 19, 47, "blue")
        b(34, 48, 39, 53, "blue")
        b(12, 38, 15, 42, "rose")
        b(38, 39, 41, 42, "rose")
    else:
        b(19, 46, 27, 47, "coral_dark")


def _miguel_head(draw, x, y, on_phone=False):
    _box(draw, (x + 4, y + 5, x + 47, y + 58), "skin_shadow")
    _box(draw, (x + 8, y + 12, x + 43, y + 51), "skin")
    _box(draw, (x + 12, y + 18, x + 39, y + 42), "skin_lit")
    _box(draw, (x + 2, y + 6, x + 48, y + 20), "hair")
    _box(draw, (x + 8, y + 1, x + 41, y + 11), "hair")
    _box(draw, (x + 2, y + 13, x + 9, y + 29), "hair")
    _box(draw, (x + 39, y + 12, x + 48, y + 24), "hair")
    _box(draw, (x + 11, y + 5, x + 34, y + 8), "hair_lit")
    _box(draw, (x + 13, y + 29, x + 17, y + 32), "ink")
    _box(draw, (x + 34, y + 29, x + 38, y + 32), "ink")
    _box(draw, (x + 19, y + 44, x + 32, y + 46), "brown")
    if on_phone:
        _box(draw, (x + 21, y + 47, x + 30, y + 48), "cream")
    else:
        _box(draw, (x + 20, y + 46, x + 31, y + 47), "cream")


def _kitchen(draw, night=False):
    _box(draw, (0, 0, 269, 479), "deep" if night else "cream")
    _box(draw, (0, 26, 269, 301), "tile")
    for yy in (74, 123, 172, 221, 270):
        _box(draw, (0, yy, 269, yy + 2), "grout")
    for xx in (44, 92, 140, 188, 236):
        for y0, y1 in ((27, 73), (124, 171), (222, 269)):
            _box(draw, (xx, y0, xx + 2, y1), "grout")
    for xx in (20, 68, 116, 164, 212, 260):
        for y0, y1 in ((75, 122), (173, 220), (271, 300)):
            _box(draw, (xx, y0, xx + 2, y1), "grout")
    _box(draw, (0, 291, 269, 303), "brown_lit")
    _box(draw, (0, 304, 269, 399), "brown")
    _box(draw, (8, 314, 76, 389), "brown_lit")
    _box(draw, (91, 314, 177, 389), "brown_lit")
    _box(draw, (193, 314, 260, 389), "brown_lit")
    _box(draw, (0, 400, 269, 479), "deep" if night else "tile")
    _box(draw, (13, 35, 71, 106), "brown")
    _box(draw, (17, 39, 67, 102), "paper")
    _box(draw, (42, 48, 44, 55), "ink")
    _box(draw, (22, 69, 29, 72), "ink")
    _box(draw, (56, 69, 63, 72), "ink")
    _box(draw, (42, 88, 44, 95), "ink")
    _line(draw, [(42, 69), (52, 61)], "ink")
    _box(draw, (42, 50, 42, 69), "ink")
    _box(draw, (40, 67, 46, 73), "coral_dark")
    _box(draw, (191, 33, 249, 111), "brown")
    _box(draw, (195, 37, 245, 104), "teal")
    _box(draw, (201, 44, 238, 96), "teal_lit")
    _box(draw, (214, 61, 222, 89), "green")
    _box(draw, (224, 49, 234, 90), "green_lit")
    _box(draw, (196, 103, 244, 108), "brown_lit")


def _bowl(draw, x, y, full=False):
    _box(draw, (x, y, x + 53, y + 9), "cream")
    _box(draw, (x + 5, y + 10, x + 48, y + 16), "paper")
    _box(draw, (x + 12, y + 17, x + 41, y + 19), "fog")
    if full:
        _box(draw, (x + 6, y + 2, x + 47, y + 7), "amber")
        for xx in (x + 13, x + 32, x + 39):
            _box(draw, (xx, y + 2, xx + 7, y + 5), "green")
        _box(draw, (x + 23, y + 3, x + 29, y + 7), "coral_dark")


def draw_airport(draw):
    """Ana fixes Miguel's collar at departures, beside his waiting luggage."""
    _box(draw, (0, 0, 269, 479), "fog")
    _box(draw, (0, 27, 269, 193), "steel")
    _box(draw, (0, 73, 269, 78), "slate")
    _box(draw, (14, 87, 254, 189), "midnight")
    _box(draw, (20, 92, 248, 179), "water")
    _box(draw, (30, 98, 121, 151), "blue")
    _box(draw, (132, 98, 239, 151), "blue")
    _box(draw, (20, 153, 248, 167), "slate")
    _box(draw, (125, 88, 130, 188), "midnight")
    _box(draw, (50, 137, 92, 141), "paper")
    _poly(draw, [(93, 136), (115, 132), (102, 139)], "paper")
    _box(draw, (0, 201, 269, 209), "slate")
    _box(draw, (10, 38, 155, 70), "ink")
    for xx, ww in ((17, 27), (52, 42), (101, 46)):
        _box(draw, (xx, 47, xx + ww, 50), "gold")
        _box(draw, (xx, 57, xx + ww - 7, 60), "paper")
    _poly(draw, [(231, 43), (251, 53), (231, 63)], "gold")
    _box(draw, (0, 210, 269, 403), "tile")
    for yy in (266, 330, 395):
        _box(draw, (0, yy, 269, yy + 2), "grout")
    _box(draw, (0, 403, 269, 479), "deep")
    _box(draw, (237, 240, 244, 314), "ink")
    _box(draw, (229, 239, 251, 244), "gold")
    _box(draw, (222, 308, 259, 312), "ink")
    _box(draw, (18, 266, 41, 347), "navy")
    _box(draw, (23, 257, 36, 270), "ink")
    _box(draw, (21, 277, 38, 279), "navy_lit")
    _box(draw, (22, 336, 26, 342), "ink")
    _box(draw, (34, 336, 38, 342), "ink")
    # Miguel: raised hand at his hair and a jacket collar being straightened.
    _box(draw, (164, 193, 214, 306), "navy")
    _poly(draw, [(166, 195), (185, 190), (190, 212), (179, 232)], "navy_lit")
    _poly(draw, [(211, 195), (192, 190), (190, 212), (201, 232)], "midnight")
    _box(draw, (186, 201, 193, 240), "paper")
    _box(draw, (169, 303, 186, 374), "midnight")
    _box(draw, (193, 303, 211, 374), "midnight")
    _box(draw, (165, 371, 188, 377), "ink")
    _box(draw, (191, 371, 216, 377), "ink")
    _box(draw, (208, 198, 223, 219), "navy")
    _box(draw, (215, 180, 222, 202), "skin")
    _box(draw, (209, 170, 226, 184), "skin_lit")
    _miguel_head(draw, 164, 127)
    # Ana's long hair and reaching hand overlap Miguel's lapel.
    _box(draw, (74, 194, 128, 308), "coral")
    _poly(draw, [(76, 203), (92, 193), (102, 217), (83, 239)], "coral_lit")
    _box(draw, (81, 305, 97, 373), "navy")
    _box(draw, (105, 305, 122, 373), "navy")
    _box(draw, (78, 370, 99, 377), "ink")
    _box(draw, (103, 370, 126, 377), "ink")
    _ana_head(draw, 76, 123)
    _box(draw, (119, 207, 149, 221), "coral")
    _box(draw, (142, 199, 172, 207), "skin")
    _box(draw, (166, 195, 178, 207), "skin_lit")
    _box(draw, (177, 200, 185, 205), "skin_shadow")
    _box(draw, (39, 344, 61, 348), "brown_lit")


def draw_call(draw):
    """Ana laughs at a video call showing Miguel's grey sinigang attempt."""
    _kitchen(draw)
    _box(draw, (76, 252, 135, 310), "coral")
    _box(draw, (92, 305, 126, 365), "coral_dark")
    _ana_head(draw, 83, 168)
    # Laughing mouth and a squint aimed at the phone.
    _box(draw, (102, 214, 119, 221), "coral_dark")
    _box(draw, (104, 215, 117, 216), "cream")
    _box(draw, (96, 197, 103, 199), "hair")
    _box(draw, (116, 197, 123, 199), "hair")
    _box(draw, (125, 260, 161, 272), "coral")
    _box(draw, (156, 255, 177, 265), "skin")
    _box(draw, (168, 250, 178, 259), "skin_lit")
    # Oversized phone, with a framed Miguel and his steaming pot.
    _box(draw, (151, 111, 242, 279), "ink")
    _box(draw, (157, 119, 236, 265), "blue")
    _box(draw, (162, 126, 231, 210), "tile")
    _box(draw, (166, 138, 228, 199), "navy")
    _miguel_head(draw, 173, 138, on_phone=True)
    _box(draw, (166, 207, 228, 247), "slate")
    _box(draw, (171, 219, 225, 242), "steel")
    _box(draw, (174, 217, 222, 226), "fog")
    _box(draw, (180, 219, 216, 222), "green")
    _box(draw, (185, 214, 196, 218), "purple")
    _box(draw, (203, 215, 214, 218), "purple")
    _box(draw, (188, 203, 190, 213), "paper")
    _box(draw, (207, 201, 209, 211), "paper")
    _box(draw, (185, 260, 208, 262), "fog")
    _box(draw, (190, 269, 203, 272), "slate")
    _box(draw, (28, 279, 113, 291), "brown_lit")
    _bowl(draw, 37, 268)
    _box(draw, (57, 265, 62, 272), "steel")
    _box(draw, (33, 340, 66, 344), "amber")


def draw_cry(draw):
    """Ana tries to hold back tears while recording alone in her kitchen."""
    _kitchen(draw, night=True)
    # A single warm lamp isolates her face against the late-night kitchen.
    _box(draw, (76, 28, 174, 40), "brown")
    _box(draw, (107, 40, 144, 46), "gold")
    _poly(draw, [(105, 46), (147, 46), (224, 304), (35, 304)], "paper")
    _box(draw, (3, 223, 60, 289), "deep")
    _box(draw, (221, 210, 266, 290), "deep")
    # Torso and neck sit behind the enlarged head, not over her face.
    _box(draw, (29, 283, 245, 395), "coral_dark")
    _poly(draw, [(29, 315), (75, 271), (113, 302), (91, 395), (29, 395)], "coral")
    _poly(draw, [(245, 315), (195, 271), (164, 302), (185, 395), (245, 395)], "coral")
    _box(draw, (111, 215, 160, 293), "skin_shadow")
    _box(draw, (119, 217, 151, 289), "skin")
    _ana_head(draw, 56, 67, scale=3, crying=True)
    # A bent forearm reaches the lower face; the hand hides only her mouth.
    _poly(draw, [(62, 322), (96, 295), (119, 225), (140, 230),
                 (132, 274), (101, 341)], "coral")
    _poly(draw, [(114, 233), (126, 208), (158, 208), (170, 222),
                 (164, 239), (126, 243)], "skin")
    _box(draw, (125, 210, 158, 216), "skin_lit")
    _box(draw, (133, 227, 161, 230), "skin_shadow")
    # The recording phone remains beside her, separate from the portrait.
    _poly(draw, [(192, 290), (218, 272), (248, 298), (245, 332),
                 (211, 321)], "coral")
    _box(draw, (209, 276, 234, 312), "skin")
    _box(draw, (217, 283, 253, 354), "ink")
    _box(draw, (222, 289, 248, 345), "navy")
    _box(draw, (230, 318, 235, 323), "coral")
    _box(draw, (224, 334, 246, 338), "water")
    _box(draw, (205, 303, 222, 319), "skin_lit")
    # Two untouched bowls make the empty seat legible without any lettering.
    _box(draw, (0, 389, 269, 400), "brown_lit")
    _bowl(draw, 18, 371)
    _bowl(draw, 85, 371)
