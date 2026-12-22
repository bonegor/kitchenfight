"""Assemble the print edition of Kitchen Fight, keeping the in-game recipe cards."""

from __future__ import annotations

import json
import re
import sys
import unicodedata
from io import BytesIO
from pathlib import Path

import pdfplumber
from fontTools.ttLib import TTFont as WebFont
from PIL import Image
from pypdf import PdfReader, PdfWriter
from pypdf.annotations import Link
from pypdf.generic import NameObject
from reportlab import rl_config
from reportlab.lib.colors import HexColor
from reportlab.lib.utils import ImageReader
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.pdfgen import canvas

# build.mjs prepares this temporary directory after the game has rendered.
rl_config.useA85 = False
tmp = Path(sys.argv[1])
output = tmp / "Kitchen-Fight-Ricettario.pdf"
data = json.loads((tmp / "index.json").read_text(encoding="utf-8"))
cards = PdfReader(tmp / "A4.pdf")
assert len(data) == len(cards.pages) == len(PdfReader(tmp / "Letter.pdf").pages) == 24, (
    "Each dish must fit one page on both paper sizes."
)
w, h = float(cards.pages[0].mediabox.width), float(cards.pages[0].mediabox.height)

for name, family, style in [
    ("Script", "lobster", "normal"),
    ("Menu", "lilita-one", "normal"),
    ("Roman", "playfair-display", "normal"),
    ("Italic", "playfair-display", "italic"),
]:
    srcfile = Path("node_modules/@fontsource") / family / "files" / f"{family}-latin-400-{style}.woff"
    ttf = tmp / f"{name}.ttf"
    if not ttf.exists():
        f = WebFont(srcfile)
        f.flavor = None
        f.save(ttf)
    pdfmetrics.registerFont(TTFont(name, ttf))


def artwork(name):
    """JPEG encoding for PDF. WebP isn't a native PDF stream type."""
    bio = BytesIO()
    folder = Path(__file__).parent if name == "copertina" else Path("src/artwork")
    with Image.open(folder / f"{name}.webp") as im:
        im.save(bio, "JPEG", quality=90, subsampling=1, optimize=True)
    bio.seek(0)
    return ImageReader(bio)


cream = "#fff6e3"
paper = "#fffaee"
gold = "#ffc54b"
hot = "#ff4c34"
ink = "#351b18"
red = "#aa2518"
green = "#12593f"
muted = "#7b432a"
rule = "#d7b69a"

endpapers = BytesIO()
c = canvas.Canvas(endpapers, pagesize=(w, h), pageCompression=1, invariant=True)
c.setTitle("Kitchen Fight!  Il Ricettario")


def fill(color):
    c.setFillColor(HexColor(color))


def rect(x, y, width, height, color):
    fill(color)
    c.rect(x, y, width, height, fill=1, stroke=0)


def line(x, y, endx, endy, color=rule, width=0.6):
    c.setStrokeColor(HexColor(color))
    c.setLineWidth(width)
    c.line(x, y, endx, endy)


def band(y):
    step = w / 54
    for j in range(2):
        for i in range(54):
            color = ["#fff0d4", "#eb9580", "#c53d32"][i % 2 + j]
            rect(i * step, y + j * step, step + 0.1, step + 0.1, color)
    line(0, y, w, y, red, 0.7)
    line(0, y + 2 * step, w, y + 2 * step, red, 0.7)


def label(x, y, text, font="Menu", size=12, color=ink, align="left", maxwidth=None):
    if maxwidth:
        size = min(size, size * maxwidth / pdfmetrics.stringWidth(text, font, size))
    fill(color)
    c.setFont(font, size)
    {"left": c.drawString, "center": c.drawCentredString, "right": c.drawRightString}[align](x, y, text)


def number(x, y, n):
    fill(green)
    c.circle(x, y, 12.5, stroke=0, fill=1)
    label(x, y - 4.1, f"{n:02}", "Menu", 12, cream, "center")


def wrap(x, y, text, width, sz=11.4, rows=2):
    words = text.split(" ")
    row = ""
    count = 0
    for word in words + [""]:
        more = (row + " " + word).strip()
        if word and pdfmetrics.stringWidth(more, "Roman", sz) < width:
            row = more
        else:
            label(x, y, row, "Roman", sz, ink)
            count += 1
            y -= sz * 1.35
            row = word
    assert count <= rows, (text, count)


# Page indices are zero-based. The twenty-four recipe numbers follow
# the game, so future menu reordering cannot silently break the glossary.
menu = 1
first = menu + 1
guide = first + len(data)
glossary = guide + 4
back = glossary + 1
recipe_no = {d["id"]: i + 1 for i, d in enumerate(data)}
links = []
external = []
names = ["Il Ricettario", "Il menù"]
game_url = "https://bonegor.github.io/kitchenfight/"
repo_url = "https://github.com/bonegor/kitchenfight"


def point(source, box, dest):
    links.append((source, box, dest))


def source_link(source, box, url):
    assert url.startswith("https://"), url
    external.append((source, box, url))


def plate(art, x, y, width, height):
    """Fill a rectangle, preserving the original illustration's proportions."""
    aw, ah = art.getSize()
    scale = max(width / aw, height / ah)
    c.saveState()
    bound = c.beginPath()
    bound.rect(x, y, width, height)
    c.clipPath(bound, stroke=0)
    c.drawImage(art, x + (width - aw * scale) / 2, y + (height - ah * scale) / 2,
                aw * scale, ah * scale, mask="auto")
    c.restoreState()


# Illustrated front cover. Keep the title as sharp, selectable type.
plate(artwork("copertina"), 0, 0, w, h)
c.saveState()
c.translate(w / 2, h - 81)
c.rotate(3)
c.setLineJoin(1)


def title(text, x, y, size, face):
    pos = x - pdfmetrics.stringWidth(text, "Script", size) / 2
    for off, width, color in [(-5, 6, "#261315"), (0, 6.4, ink), (0, 4.1, gold), (0, 2.2, ink), (0, 0, face)]:
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(width)
        fill(face if width == 0 else color)
        t = c.beginText(pos, y + off)
        t.setFont("Script", size)
        t.setTextRenderMode(2 if width else 0)
        t.textOut(text)
        c.drawText(t)


sep = (pdfmetrics.stringWidth("Kitchen", "Script", 52) - pdfmetrics.stringWidth("Fight!", "Script", 55)) / 2
title("Kitchen", sep - pdfmetrics.stringWidth("Kitchen", "Script", 52) / 2 - 7, 0, 52, cream)
title("Fight!", sep + pdfmetrics.stringWidth("Fight!", "Script", 55) / 2 + 7, 0, 55, hot)
c.restoreState()
label(w / 2, h - 140, "Il Ricettario", "Script", 35, cream, "center")
for x in (w / 2 - 168, w / 2 + 96):
    for j, col in enumerate((green, cream, "#df3029")):
        rect(x + j * 24, h - 128, 24, 4, col)
rect(0, 0, w, 53, green)
band(51)
label(w / 2, 22, "VENTIQUATTRO RICETTE      /      TRATTORIA DA ENZO", "Menu", 12.2, cream, "center")
point(0, (0, 0, w, h), menu)
c.showPage()

# Table of contents. Every number is a live link to the corresponding card.
rect(0, 0, w, h, paper)
band(h - 23)
label(35, h - 80, "Il menù", "Script", 42, red)
label(w - 35, h - 60, "24 ITALIAN RECIPES", "Menu", 14, green, "right")
label(w - 35, h - 79, "Choose a dish to open its kitchen card", "Italic", 11.6, ink, "right")
line(34, h - 101, w - 34, h - 101, muted, 1)
line(w / 2, h - 114, w / 2, h - 651)
for i, d in enumerate(data):
    col, row = divmod(i, 12)
    x = 35 + col * (w / 2 - 18)
    y = h - 131 - row * 45.3
    number(x + 13, y, i + 1)
    label(x + 35, y + 1, d["name"], "Menu", 15.3, ink, maxwidth=207)
    label(x + 35, y - 13, d["en"], "Italic", 10.9, muted, maxwidth=209)
    if row < 11:
        line(x, y - 23, x + 244, y - 23)
    point(menu, (x - 3, y - 22, x + 246, y + 21), first + i)
line(34, h - 660, w - 34, h - 660, muted, 1)
for j, (caption, subtitle, target) in enumerate([
    ("Gli intrusi", "Meet the rivals and see what belongs on each plate", guide),
    ("La brigata", "Seven kitchen terms from Enzo and the team", glossary),
    ("A tavola!", "Serving notes, food safety and the game", back),
]):
    y = 148 - 43 * j
    label(35, y - 4, caption, "Script", 21, red)
    label(162, y - 3, subtitle, "Roman", 11.3, ink)
    label(w - 37, y - 3, f"{target + 1:02}", "Menu", 14, green, "right")
    point(menu, (32, y - 15, w - 32, y + 20), target)
rect(0, 0, w, 25, green)
c.showPage()

def footer(page):
    rect(0, 0, w, 33, green)
    label(37, 12, "IL RICETTARIO     /     RETURN TO THE MENU", "Menu", 10.1, cream)
    point(page, (29, 2, 247, 31), menu)
    label(w - 37, 12, f"{page + 1:02}", "Menu", 12, cream, "right")


# Four facing pages of rival portraits, printed from the game sprites.
for group in range(4):
    pg = guide + group
    start = 6 * group
    rect(0, 0, w, h, paper)
    band(h - 23)
    label(37, h - 79, "Gli intrusi", "Script", 42, red)
    label(w - 37, h - 59, f"RIVALS    /    {start + 1:02} — {start + 6:02}", "Menu", 14, green, "right")
    label(w - 37, h - 81, "One order to remember. One move to watch.", "Italic", 11.6, ink, "right")
    point(pg, (29, h - 96, w - 29, h - 28), menu)
    line(37, h - 99, w - 37, h - 99, muted, 1)
    for row in range(6):
        i = start + row
        d = data[i]
        rival = d["rival"]
        y = h - 154 - 109 * row
        fill("#f7e8c6")
        c.circle(80, y, 39, fill=1, stroke=0)
        c.drawImage(str(tmp / (d["id"] + ".png")), 40, y - 40, 80, 80,
                    mask="auto", preserveAspectRatio=True)
        number(48, y + 29, i + 1)
        label(134, y + 29, rival["en"], "Menu", 17.4, red, maxwidth=217)
        label(w - 37, y + 30, d["name"], "Menu", 14, green, "right", maxwidth=201)
        label(134, y + 8, rival["line"], "Italic", 12.5, ink, maxwidth=425)
        label(134, y - 10, d["tip"], "Roman", 11.2, ink, maxwidth=425)
        assert pdfmetrics.stringWidth(d["tip"], "Roman", 10.1) <= 425, d["tip"]
        label(w - 37, y - 40, d["foe"], "Script", 13, red, "right", maxwidth=119)
        point(pg, (32, y - 48, 123, y + 47), first + i)
        point(pg, (129, y + 19, w - 29, y + 50), first + i)
        label(134, y - 40, "Open recipe", "Menu", 10.7, green)
        point(pg, (129, y - 51, 205, y - 27), first + i)
        for j, (field, text) in enumerate([("source", "Read the source"), ("variation", "See a variation")]):
            if field in rival:
                x = 227 + 113 * j
                label(x, y - 40, text, "Menu", 10.7, muted)
                source_link(pg, (x - 5, y - 51, x + 96, y - 27), rival[field]["url"])
        if row < 5:
            line(37, y - 54, w - 37, y - 54)
    line(37, 88, w - 37, 88, muted, 1)
    label(w / 2, 63, "Check the order. The intruder on one plate can be the star of another.",
          "Italic", 11.5, ink, "center")
    footer(pg)
    if group:
        label(375, 12, "Previous", "Menu", 10.7, cream)
        point(pg, (370, 2, 426, 31), pg - 1)
    label(445, 12, "More rivals" if group < 3 else "Glossary", "Menu", 10.7, cream)
    point(pg, (438, 2, 513, 31), pg + 1)
    c.showPage()

# A pocket glossary, with links to the relevant cards.
cast = [
    (
        "Chef Enzo",
        "Al dente",
        "To the tooth",
        recipe_no["pomodoro"],
        "Bite into a strand of spaghetti. It should still resist a little at the centre when you lift it into the tomato sauce.",
    ),
    (
        "Nonna Pina",
        "Soffritto",
        "A gently cooked base",
        recipe_no["ragu"],
        "Take your time with the finely chopped onion, carrot and celery. Soften them in the pan before browning the beef for ragù.",
    ),
    (
        "Peppe",
        "Cornicione",
        "The raised rim",
        recipe_no["margherita"],
        "Open the pizza dough with your fingertips. Push air out from the middle and leave the outer edge puffy.",
    ),
    (
        "Sofia",
        "Fuori dal fuoco",
        "Off the heat",
        recipe_no["carbonara"],
        "Bring the pasta to the bowl of egg mixture away from the stove. Keep tossing the spaghetti until every strand wears a glossy coat.",
    ),
    (
        "Fra’ Tommaso",
        "Mantecare",
        "To bring together until creamy",
        recipe_no["alfredo"],
        "Toss the hot fettuccine with butter, finely grated Parmigiano and a little cooking water. Watch the sauce turn silky.",
    ),
    (
        "Zia Concetta",
        "Peperoncino",
        "Chilli pepper",
        recipe_no["amatriciana"],
        "Simmer the chilli with the tomatoes and the juices from the guanciale. Taste the sauce before adding more.",
    ),
    (
        "Micio",
        "Mortaio",
        "Mortar",
        recipe_no["pesto"],
        "Dry the basil leaves gently. Use a turning motion with the pestle to work them against the stone with a pinch of coarse salt.",
    ),
]
rect(0, 0, w, h, paper)
band(h - 23)
label(37, h - 79, "La brigata", "Script", 42, red)
label(w - 37, h - 63, "A KITCHEN GLOSSARY", "Menu", 13, green, "right")
label(w - 37, h - 81, "Seven terms from the cooks at Trattoria da Enzo", "Italic", 11, ink, "right")
line(37, h - 101, w - 37, h - 101, muted, 1)
atlas = artwork("brigata")
for i, (name, term, gloss, card, explain) in enumerate(cast):
    x = 39
    y = h - 156 - i * 95
    side = 69
    c.saveState()
    bound = c.beginPath()
    bound.circle(x + side / 2, y, side / 2)
    c.clipPath(bound, stroke=0)
    z = side * 1.035
    c.drawImage(atlas, x + (side - z) / 2 - i % 4 * z, y - (1.5 - i // 4) * z, 4 * z, 2 * z)
    c.restoreState()
    c.setLineWidth(1.6)
    c.setStrokeColor(HexColor(ink))
    c.circle(x + side / 2, y, side / 2, stroke=1, fill=0)
    label(125, y + 21, term, "Script", 23, red)
    start = 125 + pdfmetrics.stringWidth(term, "Script", 23) + 11
    label(start, y + 21, gloss, "Italic", 12, green)
    label(520, y + 21, name, "Menu", 11.4, muted, "right")
    number(545, y + 25, card)
    wrap(125, y - 2, explain, 434, 11.1)
    if i < 6:
        line(125, y - 44, w - 37, y - 44)
    point(glossary, (38, y - 42, w - 37, y + 42), first + card - 1)
line(37, 71, w - 37, 71, muted, 1)
label(
    w / 2,
    48,
    "These are the house recipes from the game. Italian families and cooks have many more versions.",
    "Roman",
    10.5,
    ink,
    "center",
)
footer(glossary)
point(glossary, (29, h - 96, w - 29, h - 28), menu)
c.showPage()

# Colophon, illustrated with the supper the player earns in the game.
rect(0, 0, w, h, paper)
plate(artwork("tavola"), 0, h - 333, w, 333)
band(h - 346)
label(w / 2, 442, "A tavola!", "Script", 43, red, "center")
label(w / 2, 415, "One table, seven cooks and room for one more.", "Italic", 14, green, "center")
line(41, 394, w - 41, 394, muted, 1)
for j, (topic, prose, ref, url) in enumerate([
    ("At the table",
     "Welcome to Trattoria da Enzo. Our kitchen cards adapt the sources on each page. Try one plate as the crew serves it, then use the space for notes to record your own family version.",
     "Play Kitchen Fight!", game_url),
    ("In the kitchen",
     "Ask your guests about allergies and check each ingredient. Use pasteurised eggs or egg products wherever eggs will be served raw or lightly cooked, including the tiramisù.",
     "Egg safety   /   FDA", "https://www.fda.gov/food/buy-store-serve-safe-food/what-you-need-know-about-egg-safety"),
    ("Before serving",
     "Treat cooking times as guides. Check meat with a food thermometer. Follow the temperature and resting time for the cut you are using. The chart below covers meat, eggs and seafood.",
     "Temperature chart   /   FoodSafety.gov", "https://www.foodsafety.gov/food-safety-charts/safe-minimum-internal-temperatures"),
]):
    y = 357 - 101 * j
    label(42, y, topic, "Script", 21, red, maxwidth=117)
    wrap(178, y + 4, prose, w - 220, 11.6, rows=4)
    label(178, y - 50, ref, "Menu", 11.5, green)
    source_link(back, (171, y - 60, 412, y - 37), url)
    line(41, y - 69, w - 41, y - 69)
label(w / 2, 57, "Kitchen Fight!     /     Sources, illustrations and credits", "Menu", 11.8, muted, "center")
source_link(back, (132, 38, w - 132, 80), repo_url + "#credits")
footer(back)
c.showPage()

# Transparent imposition over each game card.
for i, d in enumerate(data):
    line(40, 65, w - 40, 65, rule)
    label(40, 43, "Il Ricettario", "Script", 14.6, red)
    label(116, 44, "Return to the menu", "Menu", 9.5, green)
    label(w / 2, 44, "Meet the rival", "Menu", 10, green, "center")
    label(w - 40, 44, d["course"].upper() + "    /    " + str(i + 1).zfill(2), "Menu", 10.8, muted, "right")
    point(first + i, (36, h - 159, w - 36, h - 37), menu)
    point(first + i, (34, 32, 214, 65), menu)
    point(first + i, (228, 32, 365, 65), guide + i // 6)
    c.showPage()
c.save()
ends = PdfReader(endpapers)

# Only re-encode large colour pictures as JPEG. Leave the text and the transparent
# ingredient sprites in the original lossless streams. Preserve working hyperlinks.
writer = PdfWriter()
writer.add_metadata(
    {
        "/Title": "Kitchen Fight!  Il Ricettario",
        "/Author": "Kitchen Fight",
        "/Subject": "Twenty-four Italian recipes, checklists, rival portraits and a kitchen glossary",
        "/Keywords": "Italian cooking, Kitchen Fight, ricette, pasta, pizza, dolci",
    }
)
for i, title_text in enumerate(names):
    writer.add_page(ends.pages[i])
    writer.add_outline_item(title_text, i)
seen = set()
for i, card in enumerate(cards.pages):
    page = writer.add_page(card)
    page.merge_page(ends.pages[8 + i])
    page.compress_content_streams()
    writer.add_outline_item(f"{i + 1:02}   {data[i]['name']}", first + i)
    # Chrome crops large background photographs at the CSS clip boundary.
    for ref in page["/Resources"]["/XObject"].values():
        obj = ref.get_object()
        if obj["/Subtype"] != "/Image" or int(obj["/Width"]) < 500 or ref.idnum in seen:
            continue
        seen.add(ref.idnum)
        color = obj.get("/ColorSpace")
        if str(obj.get("/Filter")) != "/FlateDecode" or not (
            color == "/DeviceRGB"
            or isinstance(color, list)
            and color[0] == "/ICCBased"
            and color[1].get_object().get("/N") == 3
        ):
            print("non-RGB picture", ref.idnum, str(obj.get("/ColorSpace"))[:100])
            continue
        raw = obj.get_data()
        dim = int(obj["/Width"]), int(obj["/Height"])
        assert len(raw) == dim[0] * dim[1] * 3
        buf = BytesIO()
        Image.frombytes("RGB", dim, raw).save(buf, "JPEG", quality=90, subsampling=1, optimize=True)
        obj._data = buf.getvalue()
        obj[NameObject("/Filter")] = NameObject("/DCTDecode")
        obj.pop("/DecodeParms", None)
        obj.decoded_self = None
for i, heading in enumerate([*(f"Gli intrusi    {j + 1:02} — {j + 6:02}" for j in range(0, 24, 6)),
                             "La brigata", "A tavola!"]):
    writer.add_page(ends.pages[2 + i])
    writer.add_outline_item(heading, guide + i)

for source, box, dest in links:
    writer.add_annotation(page_number=source, annotation=Link(rect=box, target_page_index=dest))
for source, box, url in external:
    writer.add_annotation(page_number=source, annotation=Link(rect=box, url=url))
writer.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
writer.write(output)


# Inspect the file we will ship. Check the step text (including ligatures)
# and resolve every link against the emitted page tree and the source data.
def clean(t):
    return re.sub(r"\s", "", unicodedata.normalize("NFKC", t or "")).lower()


final = PdfReader(output, strict=True)
assert len(final.pages) == len(final.outline) == back + 1 == 32
numbers = {p.indirect_reference.idnum: i for i, p in enumerate(final.pages)}
for i, p in enumerate(final.pages):
    urls = []
    targets = []
    for a in p["/Annots"]:
        item = a.get_object()
        if "/Dest" in item:
            targets.append(numbers[item["/Dest"][0].idnum])
        if "/A" in item and "/URI" in item["/A"]:
            urls.append(str(item["/A"]["/URI"]))
    assert targets == [dest for pg, _, dest in links if pg == i], (i, targets)
    expected = {url for pg, _, url in external if pg == i}
    if first <= i < guide:
        expected |= {s["url"] for s in data[i - first]["batch"]["sources"]}
    assert set(urls) == expected, (i, urls, expected)

with pdfplumber.open(str(output)) as pdf:
    for i, d in enumerate(data):
        p = pdf.pages[i + first]
        rect = (p.width * 0.422, 0, p.width, p.height - 100)
        t = clean(p.crop(rect).extract_text())
        for step in d["batch"]["steps"]:
            assert clean(step) in t, (d["id"], step)
        full = clean(p.extract_text())
        assert clean(d["name"]) in full and "appunti" in full and "returntothemenu" in full and "\ufffd" not in full
        for char in p.chars:
            assert 28 < char["x0"] < p.width - 28 and 26 < char["bottom"] < p.height - 24, (i, char["text"])
print("Checked all recipes, page sizes, bookmarks and links.", output.stat().st_size, "bytes.")
