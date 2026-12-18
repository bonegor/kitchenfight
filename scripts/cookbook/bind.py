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
assert len(data) == len(cards.pages) == len(PdfReader(tmp / "Letter.pdf").pages) == 14, (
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
    with Image.open(f"src/artwork/{name}.webp") as im:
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


def wrap(x, y, text, width, sz=11.4):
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
    assert count <= 2, (text, count)


# Cover. The original poster reserves the upper left for the game's lettering.
rect(0, 0, w, h, paper)
poster_h = w * 941 / 1672
c.drawImage(artwork("trattoria"), 0, h - poster_h, w, poster_h)
c.saveState()
c.translate(103, h - 102)
c.rotate(7.5)
c.setLineJoin(1)


def title(text, x, y, size, face):
    pos = x - pdfmetrics.stringWidth(text, "Script", size) / 2
    for off, width, color in [(-5, 7, "#261315"), (0, 6.6, ink), (0, 4.2, gold), (0, 2.4, ink), (0, 0, face)]:
        c.setStrokeColor(HexColor(color))
        c.setLineWidth(width)
        fill(face if width == 0 else color)
        t = c.beginText(pos, y + off)
        t.setFont("Script", size)
        t.setTextRenderMode(2 if width else 0)
        t.textOut(text)
        c.drawText(t)


title("Kitchen", 0, 1, 55, cream)
title("Fight!", 6, -46, 61, hot)
c.restoreState()
for j, col in enumerate((green, cream, "#df3029")):
    rect(66 + j * 24, h - 181, 24, 3.8, col)
label(102, h - 207, "QUATTORDICI RICETTE", "Menu", 10.6, cream, "center")
Y = h - poster_h
band(Y - 11)
label(w / 2, Y - 59, "Il Ricettario", "Script", 40, red, "center")
label(w / 2, Y - 82, "Fourteen Italian dishes from the kitchen of Trattoria da Enzo", "Italic", 13, green, "center")
line(34, Y - 100, w - 34, Y - 100, muted, 1)
line(w / 2, Y - 111, w / 2, Y - 397)
links = []
for i, d in enumerate(data):
    col, row = divmod(i, 7)
    x = 35 + col * (w / 2 - 18)
    y = Y - 126 - row * 42.3
    number(x + 13, y, i + 1)
    label(x + 35, y + 1, d["name"], "Menu", 15.3, ink, maxwidth=207)
    label(x + 35, y - 13, d["en"], "Italic", 10.9, muted, maxwidth=209)
    if row < 6:
        line(x, y - 21, x + 244, y - 21)
    links.append(((x - 3, y - 20, x + 246, y + 20), i + 1))
line(34, Y - 406, w - 34, Y - 406, muted, 1)
label(
    w / 2,
    76,
    "Choose a dish to open its recipe. Follow the links on each card for the original sources.",
    "Roman",
    10.5,
    ink,
    "center",
)
label(w / 2, 53, "La brigata   /   Meet the cooks and learn seven kitchen terms", "Menu", 12.4, green, "center")
links.append(((68, 41, w - 68, 66), 15))
rect(0, 0, w, 25, green)
c.showPage()

# The back cover doubles as a pocket glossary, with links to the relevant cards.
cast = [
    (
        "Chef Enzo",
        "Al dente",
        "To the tooth",
        1,
        "Bite into a strand of spaghetti. It should still resist a little at the centre when you lift it into the tomato sauce.",
    ),
    (
        "Nonna Pina",
        "Soffritto",
        "A gently cooked base",
        9,
        "Take your time with the finely chopped onion, carrot and celery. Soften them in the pan before browning the beef for ragù.",
    ),
    (
        "Peppe",
        "Cornicione",
        "The raised rim",
        6,
        "Open the pizza dough with your fingertips. Push air out from the middle and leave the outer edge puffy.",
    ),
    (
        "Sofia",
        "Fuori dal fuoco",
        "Off the heat",
        2,
        "Bring the pasta to the bowl of egg mixture away from the stove. Keep tossing the spaghetti until every strand wears a glossy coat.",
    ),
    (
        "Fra’ Tommaso",
        "Mantecare",
        "To bring together until creamy",
        3,
        "Toss the hot fettuccine with butter, finely grated Parmigiano and a little cooking water. Watch the sauce turn silky.",
    ),
    (
        "Zia Concetta",
        "Peperoncino",
        "Chilli pepper",
        4,
        "Simmer the chilli with the tomatoes and the juices from the guanciale. Taste the sauce before adding more.",
    ),
    (
        "Micio",
        "Mortaio",
        "Mortar",
        10,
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
    links.append(((38, y - 42, w - 37, y + 42), card))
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
rect(0, 0, w, 29, green)
label(
    w / 2, 10, "KITCHEN FIGHT!       /       TRATTORIA DA ENZO       /       IL RICETTARIO", "Menu", 10, cream, "center"
)
c.showPage()
for i, d in enumerate(data):
    line(40, 65, w - 40, 65, rule)
    label(40, 43, "Il Ricettario", "Script", 14.6, red)
    label(116, 44, "Return to the menu", "Menu", 9.5, green)
    for j, col in enumerate((green, cream, "#df3029")):
        rect(w / 2 - 26 + j * 17.4, 47, 17.4, 3.8, col)
    label(w - 40, 44, d["course"].upper() + "    /    " + str(i + 1).zfill(2), "Menu", 10.8, muted, "right")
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
        "/Subject": "Fourteen Italian recipes, checklists and a kitchen glossary",
        "/Keywords": "Italian cooking, Kitchen Fight, ricette, pasta, pizza, dolci",
    }
)
writer.add_page(ends.pages[0])
writer.add_outline_item("Il Ricettario", 0)
seen = set()
for i, card in enumerate(cards.pages):
    page = writer.add_page(card)
    page.merge_page(ends.pages[2 + i])
    page.compress_content_streams()
    writer.add_outline_item(f"{i + 1:02}   {data[i]['name']}", i + 1)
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
writer.add_page(ends.pages[1])
writer.add_outline_item("La brigata", 15)


def link(p, rect, t):
    writer.add_annotation(page_number=p, annotation=Link(rect=rect, target_page_index=t))


for i, (box, target) in enumerate(links):
    link(0 if i < 15 else 15, box, target)
for i in range(1, 15):
    link(i, (36, h - 159, w - 36, h - 37), 0)
    link(i, (34, 32, 214, 65), 0)
link(15, (36, h - 99, w - 36, h - 29), 0)
writer.compress_identical_objects(remove_duplicates=True, remove_unreferenced=True)
writer.write(output)


# Inspect the file we will ship. Check the step text (including ligatures)
# and resolve every link against the emitted page tree and the source data.
def clean(t):
    return re.sub(r"\s", "", unicodedata.normalize("NFKC", t or "")).lower()


final = PdfReader(output, strict=True)
assert len(final.pages) == len(final.outline) == 16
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
    if 1 <= i <= 14:
        assert targets == [0, 0]
        assert set(urls) == {s["url"] for s in data[i - 1]["batch"]["sources"]}, data[i - 1]["id"]
    elif i == 0:
        assert targets == list(range(1, 16)), targets
    else:
        assert targets == [row[3] for row in cast] + [0], targets

with pdfplumber.open(str(output)) as pdf:
    for i, d in enumerate(data):
        p = pdf.pages[i + 1]
        rect = (p.width * 0.422, 0, p.width, p.height - 100)
        t = clean(p.crop(rect).extract_text())
        for step in d["batch"]["steps"]:
            assert clean(step) in t, (d["id"], step)
        full = clean(p.extract_text())
        assert clean(d["name"]) in full and "appunti" in full and "returntothemenu" in full and "\ufffd" not in full
        for char in p.chars:
            assert 28 < char["x0"] < p.width - 28 and 26 < char["bottom"] < p.height - 24, (i, char["text"])
print("Checked all recipes, page sizes, bookmarks and links.", output.stat().st_size, "bytes.")
