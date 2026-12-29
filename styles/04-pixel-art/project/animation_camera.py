"""Pixel-grid framing and dialogue overlays for the three 270 x 480 stills.

Scene artists draw the setting and actors first with draw_airport_scene,
draw_call_scene or draw_cry_scene; draw_overlay is the final pass. Keep this
canvas at native resolution until the eventual nearest-neighbor 4x upscale.
"""

SHOTS = {
    "airport": {
        "name": "Airport farewell",
        "scene_api": "draw_airport_scene",
        "speaker": "Ana",
        "heading": "DEPARTURES",
        "caption": "O, pag-uwi mo, ikaw magluluto ng sinigang, ha.",
        "caption_lines": ("O, pag-uwi mo, ikaw magluluto", "ng sinigang, ha."),
        "caption_style": "departure",
    },
    "call": {
        "name": "Sinigang video call",
        "scene_api": "draw_call_scene",
        "speaker": "Miguel",
        "heading": "DUBAI / LIVE",
        "caption": "Love, tingnan mo! Sinigang!",
        "caption_lines": ("Love, tingnan mo! Sinigang!",),
        "caption_style": "video_call",
    },
    "cry": {
        "name": "Ana's voice message",
        "scene_api": "draw_cry_scene",
        "speaker": "Ana",
        "heading": "MANILA / 01:00",
        "caption": "Kung pagod ka na, sabihin mo lang.",
        "caption_lines": ("Kung pagod ka na,", "sabihin mo lang."),
        "caption_style": "voice_message",
    },
}


def sprite_frame(frame):
    """Index 10 fps sprite poses on a 30 fps timeline (three frames/pose)."""
    return max(0, int(frame)) // 3


def camera_position(shot, frame):
    """Return integer (x, y) framing offsets; never resample pixel art.

    The airport holds steady for the farewell, the call gently follows the
    proudly presented pot, and Ana's late-night message barely drifts.
    Motion changes only on sprite-pose boundaries, not on every video frame.
    """
    if shot not in SHOTS:
        raise ValueError(f"Unknown shot: {shot}")
    pose = sprite_frame(frame)
    if shot == "airport":
        return (0, 0)
    if shot == "call":
        return ((0, 1, 1, 2, 1, 0)[pose % 6], 0)
    return (0, (0, 0, -1, -1, -2, -1)[pose % 6])


def _label(draw, xy, text, font, color, shadow):
    x, y = xy
    draw.text((x + 1, y + 1), text, font=font, fill=shadow)
    draw.text((x, y), text, font=font, fill=color)


def draw_overlay(draw, shot, font, small_font):
    """Draw bounded pixel UI over a completed scene, with no lower subtitles.

    Dialogue lives entirely at y=345..381, safely above the bottom 20% of a
    480-pixel frame. The crying close-up stays unobstructed by inset sprites.
    """
    if shot not in SHOTS:
        raise ValueError(f"Unknown shot: {shot}")
    info = SHOTS[shot]
    ink, cream = "#182534", "#f6e6c9"
    accent = {"airport": "#efbe6c", "call": "#91d4ba", "cry": "#e8a096"}[shot]

    # Small top-edge labels do not interrupt faces or gestures in the center.
    heading = info["heading"]
    heading_width = draw.textbbox((0, 0), heading, font=small_font)[2]
    draw.rectangle((8, 8, 22 + heading_width, 28), fill=ink, outline=accent, width=1)
    _label(draw, (15, 11), heading, small_font, cream, "#465365")

    if shot == "airport":
        draw.rectangle((214, 8, 261, 27), fill=ink, outline=accent)
        _label(draw, (220, 11), "GATE", small_font, cream, "#465365")
        draw.polygon(((251, 14), (256, 18), (251, 22)), fill=accent)
        draw.line((230, 38, 255, 38), fill=accent, width=2)
    elif shot == "call":
        draw.rectangle((235, 11, 239, 15), fill=accent)
        draw.rectangle((243, 8, 247, 15), fill=accent)
        draw.rectangle((251, 5, 255, 15), fill=accent)
        draw.rectangle((9, 52, 20, 63), fill="#ce6c6c", outline=ink)
        _label(draw, (25, 50), "ON AIR", small_font, cream, ink)
    else:
        draw.rectangle((10, 55, 13, 61), fill=accent)
        draw.rectangle((16, 51, 19, 65), fill=accent)
        draw.rectangle((22, 54, 25, 62), fill=accent)

    # Two lines maximum, including the complete, unedited story dialogue.
    lines = info["caption_lines"]
    caption_font = font
    if any(draw.textbbox((0, 0), line, font=font)[2] > 244 for line in lines):
        caption_font = small_font
    style = info["caption_style"]
    panel_edge = {"departure": "#efbe6c", "video_call": "#91d4ba", "voice_message": "#e8a096"}[style]
    draw.rectangle((7, 345, 262, 381), fill=ink, outline=panel_edge, width=2)
    draw.rectangle((10, 348, 14, 378), fill=panel_edge)
    if style == "video_call":
        draw.rectangle((248, 350, 256, 357), outline=panel_edge)
    elif style == "voice_message":
        draw.rectangle((248, 368, 255, 375), fill=panel_edge)
    else:
        draw.line((245, 352, 255, 352), fill=panel_edge, width=2)

    for index, line in enumerate(lines):
        bounds = draw.textbbox((0, 0), line, font=caption_font)
        y = (350, 364)[index] - bounds[1]
        _label(draw, (20, y), line, caption_font, cream, "#465365")
