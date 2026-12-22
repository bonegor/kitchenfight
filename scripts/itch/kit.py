"""Assemble the local upload guide, store copy, preview assets and release checksums."""

from argparse import ArgumentParser
from base64 import b64encode
from hashlib import file_digest
from html import escape
from html.parser import HTMLParser
from pathlib import Path
import shutil
from struct import unpack
import sys
from string import Template
from zipfile import ZipFile

HERE = Path(__file__).resolve().parent
sys.path.insert(0, str(HERE.parent))
from distribute import BOOK, ROOT, VERSION, archive

TITLE = "Kitchen Fight!"
SHORT = "Cream in Carbonara? Pineapple on pizza? Defend 24 Italian recipes against the wrong ingredients."
CONTROLS = """Select Gioca! and pick a chef. Try Tasting or Desserts for a short first round.

Move with WASD, arrows, a controller or a drag on the playfield. Your weapons fire automatically. Follow the green arrow to the next ingredient and step out of red danger zones. Gather XP to level up.

Click or tap to select an upgrade, use 1–4, or choose with the arrows and Enter. Press P, Esc, Start or the pause button to check the recipe and your equipment.

Your save is local. Use Settings → Save data to export and import progress. If you see “Session only”, export before closing the game."""
INSTALL = """For the offline version, extract Kitchen-Fight-Offline.zip and open kitchenfight.html in your desktop browser. Keep it in the same location between sessions. Export your save from Settings before moving it.

The illustrated cookbook is also in the offline ZIP. The soundtrack is a separate download. Extract it and open the main M3U8 playlist or play any MP3 individually."""
TAGS = "Cooking, Action, Bullet Hell, Survival, Arcade, Singleplayer, 2D, Top-Down, Food, Controller"
PICKS = [
    ("margherita", "Pineapple-King", "Peppe faces the Pineapple King in Naples."),
    ("carbonara", "Yolks", "Enzo rescues egg yolks for the Carbonara."),
    ("desserts", "Dessert-Menu", "Four quick missions on the pastry counter."),
    ("granita", "Lemon-Ice", "Sofia duels the Limoncello Pirate in a lemon grove."),
    ("recipe", "Cookbook", "The Tiramisù recipe opens to quantities and cooking steps."),
]


class PlainText(HTMLParser):
    def __init__(self):
        super().__init__()
        self.lines = []

    def handle_starttag(self, tag, attrs):
        if tag == "li":
            self.lines.append("• ")

    def handle_data(self, data):
        self.lines.append(data)


def digest(path):
    with path.open("rb") as stream:
        return file_digest(stream, "sha256").hexdigest()


def loop_size(path):
    with path.open("rb") as stream:
        signature, width, height = unpack("<6sHH", stream.read(10))
    if signature != b"GIF89a" or path.stat().st_size >= 3_000_000:
        raise ValueError(f"Check format and size of {path.name}")
    return width, height


def assemble(out, shots, bundle=False):
    page = out / "page"
    gallery = page / "screenshots"
    game = out / "uploads" / "Kitchen-Fight-HTML5.zip"
    offline = out / "uploads" / "Kitchen-Fight-Offline.zip"
    music = out / "uploads" / "Kitchen-Fight-Soundtrack.zip"
    book = out / "pdf" / BOOK.name
    movie = page / "Kitchen-Fight-Trailer.mp4"
    cover = page / "Cover-630x500.gif"
    duel = page / "Pineapple-King.gif"
    required = [game, offline, music, book, movie, cover, duel] + [page / f for f in (
        "Cover-1260x1000.jpg", "Cover-630x500.jpg", "Banner-1920x636.jpg",
        "Player-1920x1080.jpg", "Social-1200x630.jpg", "Logo.png", "Background-tile.png",
    )]
    for f in required:
        if not f.is_file() or f.stat().st_size == 0:
            raise SystemExit(f"Missing release input {f}")
    width, height = loop_size(duel)
    if loop_size(cover) != (630, 500) or width * 9 != height * 16:
        raise ValueError("Check animated image dimensions")
    for path in (game, offline, music):
        with ZipFile(path) as z:
            damaged = z.testzip()
            if damaged:
                raise ValueError(f"{path.name} · CRC failed · {damaged}")
    with ZipFile(game) as z:
        z.getinfo("index.html")
        file_count = len(z.namelist())
    with ZipFile(offline) as z:
        if z.read(BOOK.name) != book.read_bytes():
            raise ValueError("Offline and separate books do not match")
        if f"·    {VERSION}" not in z.read("Start here.txt").decode():
            raise ValueError("The offline game needs rebuilding")

    gallery.mkdir(parents=True, exist_ok=True)
    links = []
    for i, (name, title, alt) in enumerate(PICKS, 1):
        target = gallery / f"{i:02}-{title}.jpg"
        shutil.copyfile(shots / (name + ".jpg"), target)
        required.append(target)
        url = target.relative_to(out).as_posix()
        links.append(f'<a href="{url}"><img width="1920" height="1080" src="{url}" alt="{escape(alt)}">'
                     f'<span>{i:02} · {escape(alt)}</span></a>')

    body = (HERE / "store.html").read_text(encoding="utf-8").strip()
    post = (HERE / "launch-post.txt").read_text(encoding="utf-8").strip()
    headline, announcement = post.split("\n\n", 1)
    plain = PlainText()
    plain.feed(body)
    copy = "\n\n".join([f"{label.upper()}\n{txt}" for label, txt in (
        ("Title", TITLE), ("Short description", SHORT), ("Suggested tags", TAGS),
        ("Description", "".join(plain.lines)), ("How to play", CONTROLS), ("Install instructions", INSTALL),
    )])
    # Keep the formatted copy readable in file:// previews. The guide copies
    # only the article, without this document's head or stylesheet.
    description = ('<!doctype html>\n<html lang="en">\n<meta charset="utf-8">\n'
                   '<meta name="viewport" content="width=device-width, initial-scale=1">\n'
                   f'<title>{escape(TITLE)} · Store description</title>\n'
                   '<style>body{max-width:48rem;margin:auto;padding:2rem;font:1rem/1.5 system-ui}</style>\n'
                   f'<body>\n{body}\n</body>\n</html>')
    # Embed captions in the local player because a separate WebVTT track
    # is subject to cross-origin restrictions on file URLs.
    captions = (HERE / "captions.vtt").read_text(encoding="utf-8")
    header, *cues = captions.strip().split("\n\n")
    if header != "WEBVTT" or not cues:
        raise ValueError("Missing WebVTT header or cues")
    subtitles = "\n\n".join(f"{i}\n" + cue.replace(".", ",", 2)
                             for i, cue in enumerate(cues, 1))
    for filename, text in [
        ("Store-copy.txt", copy), ("Description.html", description), ("Launch-post.txt", post),
        ("Kitchen-Fight-Trailer.en.srt", subtitles),
        ("Trailer-transcript.txt", (HERE / "transcript.txt").read_text(encoding="utf-8").strip()),
    ]:
        path = page / filename
        path.write_bytes((text + "\n").encode())
        required.append(path)

    def mb(f):
        size = f.stat().st_size / 1e6
        return f"{size:.2f} MB" if size < 3 else f"{size:.1f} MB"

    template = Template((HERE / "kit.html").read_text(encoding="utf-8"))
    html = template.substitute(
        game=mb(game), offline=mb(offline), book=mb(book), music=mb(music), trailer=mb(movie),
        cover=mb(cover), duel=mb(duel), duel_width=width, duel_height=height,
        captions=b64encode(captions.encode()).decode("ascii"),
        version=VERSION, count=file_count, title=escape(TITLE), short=escape(SHORT), tags=escape(TAGS),
        controls=escape(CONTROLS), install=escape(INSTALL), body=body, screenshots="\n".join(links),
        headline=escape(headline), announcement=escape(announcement),
    )
    guide = out / "Start here.html"
    guide.write_bytes(html.encode())
    required.append(guide)
    lines = [f"{digest(p)}  {p.relative_to(out).as_posix()}\n" for p in sorted(required)]
    checksum = out / "SHA256SUMS"
    checksum.write_bytes("".join(lines).encode())
    print(f"Kitchen Fight! {VERSION} · {len(lines)} files · {guide}")
    if bundle:
        # Keep this outside uploads. The kit is for the developer to extract,
        # with only the files on this run's allowlist and no stale artefacts.
        folder = f"Kitchen-Fight-{VERSION}-Launch-Kit"
        archive(out / (folder + ".zip"), {
            folder + "/" + path.relative_to(out).as_posix(): path
            for path in [*required, checksum]
        })


if __name__ == "__main__":
    parser = ArgumentParser(description=__doc__)
    parser.add_argument("out", type=Path, nargs="?", default=ROOT / "dist-itch")
    parser.add_argument("--shots", type=Path, default=ROOT / "dist-check" / "itch" / "stills")
    parser.add_argument("--bundle", action="store_true", help="also export one portable ZIP of the entire launch kit")
    args = parser.parse_args()
    assemble(args.out.resolve(), args.shots.resolve(), args.bundle)
