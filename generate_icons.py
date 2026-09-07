import os
from PIL import Image, ImageDraw, ImageFont

os.makedirs("static/icons", exist_ok=True)

def create_icon(size, filename, maskable=False):
    img = Image.new("RGBA", (size, size), (15, 23, 42, 255)) # Dark navy background
    draw = ImageDraw.Draw(img)

    margin = size * 0.15 if maskable else size * 0.1
    radius = size * 0.22 if not maskable else size * 0.1

    # Draw rounded background card
    draw.rounded_rectangle(
        [margin, margin, size - margin, size - margin],
        radius=radius,
        fill=(13, 148, 136, 255), # Teal color
        outline=(56, 189, 248, 255), # Luminous Cyan border
        width=int(size * 0.02)
    )

    # Draw medical cross in white
    cx, cy = size // 2, size // 2
    arm_len = int(size * 0.26)
    arm_thick = int(size * 0.09)

    # Vertical arm
    draw.rounded_rectangle(
        [cx - arm_thick // 2, cy - arm_len, cx + arm_thick // 2, cy + arm_len],
        radius=arm_thick // 4,
        fill=(255, 255, 255, 255)
    )

    # Horizontal arm
    draw.rounded_rectangle(
        [cx - arm_len, cy - arm_thick // 2, cx + arm_len, cy + arm_thick // 2],
        radius=arm_thick // 4,
        fill=(255, 255, 255, 255)
    )

    # Inner heartbeat / pulse line accent in cyan
    pts = [
        (cx - arm_len + int(size*0.05), cy),
        (cx - int(size*0.06), cy),
        (cx - int(size*0.03), cy - int(size*0.08)),
        (cx + int(size*0.02), cy + int(size*0.08)),
        (cx + int(size*0.05), cy),
        (cx + arm_len - int(size*0.05), cy)
    ]
    draw.line(pts, fill=(15, 23, 42, 255), width=int(size * 0.025))

    img.save(filename, "PNG")
    print(f"Generated icon: {filename} ({size}x{size})")

if __name__ == "__main__":
    create_icon(192, "static/icons/icon-192.png")
    create_icon(512, "static/icons/icon-512.png")
    create_icon(512, "static/icons/icon-maskable.png", maskable=True)
