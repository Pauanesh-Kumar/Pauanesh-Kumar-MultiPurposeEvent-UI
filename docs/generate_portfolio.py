"""Render standalone portfolio graphics for the Angular application (requires Pillow)."""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
FONT_DIR = Path(r"C:\Windows\Fonts")

def font(size, bold=False):
    return ImageFont.truetype(str(FONT_DIR / ("segoeuib.ttf" if bold else "segoeui.ttf")), size)

def slide(title, subtitle, cards, footer):
    image = Image.new("RGB", (1600, 900), "#0b1120")
    draw = ImageDraw.Draw(image)
    draw.rounded_rectangle((64, 54, 1536, 846), radius=36, fill="#111c32", outline="#293d60", width=3)
    draw.text((120, 100), "ANGULAR UI  /  MULTI-PURPOSE EVENT", font=font(24, True), fill="#61d7df")
    draw.text((120, 155), title, font=font(66, True), fill="#f4f7ff")
    draw.text((120, 250), subtitle, font=font(29), fill="#b7c8e4")
    for i, (heading, lines) in enumerate(cards):
        x = 120 + i * 460
        draw.rounded_rectangle((x, 335, x + 420, 660), radius=24, fill="#1a2b47", outline="#3a567c", width=2)
        draw.text((x + 28, 370), heading, font=font(31, True), fill="#79dbe5")
        for n, line in enumerate(lines):
            draw.text((x + 28, 435 + n * 45), line, font=font(24), fill="#e6edf9")
    draw.text((120, 745), footer, font=font(23), fill="#9fb3d1")
    return image

frames = [
    slide("Creative work, one workspace", "An Angular client for an independent .NET API", [
        ("CREATE", ["Poetry, stories, songs", "Visual art and photos", "Public, private or draft"]),
        ("ORGANIZE", ["Author's work list", "Filter by creativity type", "Edit and delete"]),
        ("CONNECT", ["Angular 20 + TypeScript", "ASP.NET Core API", "SQL Server persistence"]),
    ], "Portfolio overview  |  Backend authorization and integration are separate"),
    slide("A layered UI architecture", "Standalone components and lazy-loaded route groups", [
        ("EXPERIENCE", ["Public pages", "User workspace", "Admin dashboard"]),
        ("CLIENT", ["Reactive forms", "Route guards", "HTTP services"]),
        ("BACKEND", ["REST API and JWT", "Domain ownership rules", "SQL data storage"]),
    ], "UI route guards do not replace backend authorization"),
    slide("Honest project status", "Implemented screens with clearly identified next steps", [
        ("IMPLEMENTED", ["Creativity forms and list", "Type-aware API service", "Login and registration UI"]),
        ("TO COMPLETE", ["Attach auth interceptor", "Full test suite setup", "Production deployment"]),
        ("MEDIA", ["Optional media URL", "No file uploads yet", "Reports are illustrative"]),
    ], "Repositories and setup instructions are available in the README"),
]
frames[0].save(HERE / "angular-portfolio.png", optimize=True)
frames[0].save(HERE / "angular-portfolio.gif", save_all=True, append_images=frames[1:], duration=3500, loop=0, optimize=True)
print("Created angular-portfolio.png and angular-portfolio.gif")
