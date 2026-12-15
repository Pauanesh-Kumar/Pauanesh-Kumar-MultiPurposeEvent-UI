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
    slide("Creative work, with AI assistance", "Angular 20 UI · ASP.NET Core API · separate AI service", [
        ("CREATE", ["Poetry, stories, songs", "Visual art and photography", "Public, private or draft"]),
        ("ENGAGE", ["Media uploads and reactions", "Public questions with sources", "Private user-to-user messages"]),
        ("ASSIST", ["Optional writing review", "Author comment sentiment", "Local ML.NET poetry matches"]),
    ], "The browser calls the main API; AI service keys stay server-side"),
    slide("Three services, clear boundaries", "The UI, main API and AI application deploy independently", [
        ("ANGULAR UI", ["Public and signed-in routes", "Reactive forms and services", "No AI credentials in browser"]),
        ("MAIN API", ["JWT and ownership checks", "SQL Server persistence", "AI proxy and local ML.NET"]),
        ("AI SERVICE", ["Q&A and writing review", "Optional comment sentiment", "Provider behavior is configurable"]),
    ], "AI answers and sentiment labels are estimates, not verified facts"),
    slide("Implemented features, honest limits", "Current application behavior and integration boundaries", [
        ("AVAILABLE", ["Creativity media and feedback", "AI questions and suggestions", "Author sentiment dashboard"]),
        ("RECOMMENDATIONS", ["Public poems only", "Browser reactions seed matches", "Recent items for cold starts"]),
        ("FOLLOW-UP", ["No live provider E2E suite", "Commerce API is not implemented", "Production deployment needs setup"]),
    ], "See the README and architecture guide for setup, privacy and limitations"),
]
frames[0].save(HERE / "angular-portfolio.png", optimize=True)
frames[0].save(HERE / "angular-portfolio.gif", save_all=True, append_images=frames[1:], duration=3500, loop=0, optimize=True)
print("Created angular-portfolio.png and angular-portfolio.gif")
