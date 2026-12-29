"""Render the revised crying approval still from a 270x480 canvas.

Usage: python styles/04-pixel-art/project/render_look_test.py
The rejected crying-close-up.png and other approval stills are never written.
No audio or final animation is produced by this script.
"""

from pathlib import Path

from PIL import Image, ImageColor, ImageDraw, ImageFont

from animation_camera import draw_overlay
from characters_settings import PALETTE, draw_airport, draw_call, draw_cry


ROOT = Path(__file__).resolve().parents[1]
OUTPUT = ROOT / "exports" / "look-test"
SIZE = (270, 480)
SCALE = 4
SHOTS = {
    "airport": (draw_airport, "airport"),
    "call": (draw_call, "call"),
    "crying-close-up": (draw_cry, "cry"),
}


def limited_palette(image: Image.Image) -> Image.Image:
    """Snap all text and UI shades to the same 32-color sprite palette.

    Antialiased OS font glyphs otherwise introduce hundreds of stray colors.
    Quantization has no dithering so each native canvas pixel remains discrete.
    """
    colors = [ImageColor.getrgb(color) for color in PALETTE.values()]
    assert len(colors) == 32 and len(set(colors)) == 32
    palette = Image.new("P", (1, 1))
    palette.putpalette([component for rgb in colors for component in rgb] + [0] * (768 - 3 * len(colors)))
    return image.quantize(palette=palette, dither=Image.Dither.NONE).convert("RGB")


def load_font(size: int) -> ImageFont.FreeTypeFont:
    # Windows' monospace font is rasterized once on the low-resolution canvas.
    # Its Latin Extended glyph set includes ñ and Filipino punctuation.
    candidates = [
        Path("C:/Windows/Fonts/CascadiaMono.ttf"),
        Path("C:/Windows/Fonts/consola.ttf"),
        Path("/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"),
    ]
    for candidate in candidates:
        if candidate.exists():
            return ImageFont.truetype(str(candidate), size)
    raise FileNotFoundError("A monospace font with the ñ glyph is required")


def render_one(name: str, scene, overlay_name: str, font, small_font) -> Path:
    canvas = Image.new("RGB", SIZE, PALETTE["ink"])
    draw = ImageDraw.Draw(canvas)
    scene(draw)
    draw_overlay(draw, overlay_name, font, small_font)
    canvas = limited_palette(canvas)
    if canvas.size != SIZE:
        raise AssertionError(f"Incorrect source size: {canvas.size}")
    enlarged = canvas.resize((SIZE[0] * SCALE, SIZE[1] * SCALE), Image.Resampling.NEAREST)
    OUTPUT.mkdir(parents=True, exist_ok=True)
    path = OUTPUT / f"{name}.png"
    enlarged.save(path, optimize=True)
    return path


def main() -> None:
    font = load_font(10)
    small_font = load_font(8)
    scene, overlay_name = SHOTS["crying-close-up"]
    target = OUTPUT / "crying-close-up-v02.png"
    if target.exists():
        raise FileExistsError(f"Refusing to overwrite existing render: {target}")
    print(render_one("crying-close-up-v02", scene, overlay_name, font, small_font))


if __name__ == "__main__":
    main()
