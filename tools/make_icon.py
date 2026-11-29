#!/usr/bin/env python3
"""Draw the Over the Bonnet Lens icon from plain shapes (no text, no images, no maker's shape).

A side view: the front of a tall vehicle with its bonnet edge, the driver's eye
(a dot), the sight line from the eye over the bonnet edge down to the ground,
and a small figure standing in front of the bonnet, below the line: the strip
of ground the driver cannot see is tinted.

Usage: python3 tools/make_icon.py [output.png]   (default: Assets/OverTheBonnet/Icon/OverTheBonnetIcon.png)
Needs Pillow. Writes a 512 x 512 PNG.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

SIZE = 512
S = 4  # draw at 4x, then downsample for smooth edges
W = SIZE * S

BG = (20, 33, 61)           # deep navy
BODY = (176, 214, 255)      # pale blue stand-in body (as in the Lens)
BODY_EDGE = (120, 230, 255) # cyan bonnet edge (as in the Lens)
GLASS = (92, 120, 160)
WHEEL = (40, 52, 80)
GROUND = (110, 122, 150)
LINE = (255, 214, 64)       # the sight line, yellow (as in the Lens)
HIDDEN = (255, 110, 120)    # hidden strip and figure, red-pink
EYE = (255, 240, 150)


def p(x, y):
    """Point in a 0..100 design grid, scaled to the canvas."""
    return (x * W / 100.0, y * W / 100.0)


def main() -> None:
    root = Path(__file__).resolve().parent.parent
    out = Path(sys.argv[1]) if len(sys.argv) > 1 else root / "Assets" / "OverTheBonnet" / "Icon" / "OverTheBonnetIcon.png"
    out.parent.mkdir(parents=True, exist_ok=True)

    img = Image.new("RGBA", (W, W), BG + (255,))
    d = ImageDraw.Draw(img, "RGBA")

    ground_y = 80.0
    # The vehicle faces right. Bonnet edge (the front top corner) at x 52, y 47; the bonnet top runs
    # straight to it from the windscreen's foot, so the line from the eye passes just over it.
    edge = (52.0, 47.0)
    eye = (20.0, 36.0)

    # Hidden strip on the ground in front of the bonnet: from the front face to where the line lands.
    # The line from the eye over the edge reaches the ground at x = eye.x + (edge.x - eye.x) * (ground - eye.y) / (edge.y - eye.y).
    land_x = eye[0] + (edge[0] - eye[0]) * (ground_y - eye[1]) / (edge[1] - eye[1])
    d.polygon([p(edge[0], ground_y), p(land_x, ground_y), p(edge[0], edge[1])], fill=HIDDEN + (70,))

    # Vehicle body: cab, windscreen, bonnet, front face (side view, plain polygon).
    body = [p(4, ground_y - 4), p(4, 24), p(24, 22), p(34, 44), p(edge[0], edge[1]),
            p(edge[0], ground_y - 4)]
    d.polygon(body, fill=BODY + (255,))
    # Windscreen and side window.
    d.polygon([p(23, 25), p(31, 41), p(14, 41), p(14, 26)], fill=GLASS + (255,))
    # Wheels.
    for cx in (16.0, 42.0):
        d.ellipse([p(cx - 7, ground_y - 11), p(cx + 7, ground_y + 3)], fill=WHEEL + (255,))
        d.ellipse([p(cx - 3, ground_y - 7), p(cx + 1 + 2, ground_y - 1)], fill=GROUND + (255,))
    # Bonnet edge: a short bright bar across the front top corner.
    d.line([p(45, 45.8), p(edge[0] + 0.6, edge[1] + 0.1)], fill=BODY_EDGE + (255,), width=int(1.6 * W / 100))

    # Ground line.
    d.line([p(0, ground_y), p(100, ground_y)], fill=GROUND + (255,), width=int(1.0 * W / 100))

    # Small figure in front of the bonnet, under the sight line (a child: round head, rounded body).
    fx = 66.0
    line_y_at_fx = eye[1] + (edge[1] - eye[1]) * (fx - eye[0]) / (edge[0] - eye[0])
    top = max(line_y_at_fx + 4.5, 62.0)
    d.ellipse([p(fx - 2.6, top), p(fx + 2.6, top + 5.2)], fill=HIDDEN + (255,))
    d.rounded_rectangle([p(fx - 3.4, top + 6.0), p(fx + 3.4, ground_y - 0.6)], radius=int(2.6 * W / 100),
                        fill=HIDDEN + (255,))

    # Sight line: from the eye, over the bonnet edge, down to the ground.
    d.line([p(*eye), p(land_x, ground_y)], fill=LINE + (255,), width=int(1.4 * W / 100))
    # Driver's eye.
    d.ellipse([p(eye[0] - 2.4, eye[1] - 2.4), p(eye[0] + 2.4, eye[1] + 2.4)], fill=EYE + (255,))

    img = img.resize((SIZE, SIZE), Image.LANCZOS)
    img.save(out)
    print(f"wrote {out} ({SIZE} x {SIZE})")


if __name__ == "__main__":
    main()
