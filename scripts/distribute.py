"""Shared release inputs for the portable game, GitHub Pages and itch.io."""

from pathlib import Path
import json
import re
from shutil import copyfileobj
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile, ZipInfo

ROOT = Path(__file__).resolve().parents[1]
WEB = ROOT / "dist"
SINGLE = ROOT / "dist-single" / "index.html"
BOOK = ROOT / "play" / "Kitchen-Fight-Ricettario.pdf"
VERSION = json.loads((ROOT / "package.json").read_text(encoding="utf-8"))["version"]
REPO = "https://github.com/bonegor/kitchenfight"
OFFLINE = "Kitchen-Fight.zip"


def check_inputs():
    for path in (WEB / "index.html", SINGLE, BOOK):
        if not path.is_file():
            raise SystemExit(f"Missing {path.name}. Run npm run build, npm run build:play and npm run cookbook.")
    if not BOOK.read_bytes().startswith(b"%PDF-"):
        raise ValueError(f"{BOOK.name} must be a PDF")


def preloaded_index():
    """Warm the title painting and type alongside JS, before the music bank starts."""
    def asset(pattern):
        (path,) = (WEB / "assets").glob(pattern)
        return "./assets/" + path.name

    html = (WEB / "index.html").read_text(encoding="utf-8")
    if "<title>" not in html:
        raise ValueError("The game entry point is missing its title.")
    if 'rel="preload"' in html:
        return html
    preloads = f"""<link rel="preload" href="{asset('trattoria-*.webp')}" as="image" type="image/webp" fetchpriority="high">
<link rel="preload" href="{asset('lilita-one-latin-400-normal-*.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{asset('lobster-latin-400-normal-*.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="prefetch" href="{asset('miniature-*.webp')}" as="image" type="image/webp">"""
    return html.replace("<title>", preloads + "\n<title>", 1)


def text_file(path):
    # Normalize line endings for stable ZIPs across Windows and Linux checkouts.
    return path.read_text(encoding="utf-8").encode("utf-8")


def credit_text(path):
    """Keep local source links working when notes move into a download."""
    def online(match):
        url = match.group(1).decode("utf-8")
        filename, _, anchor = url.partition("#")
        target = (path.parent / filename).resolve()
        if not target.is_file():
            raise ValueError(f"Missing credit reference in {path.name} · {url}")
        source = target.relative_to(ROOT).as_posix()
        fragment = f"#{anchor}" if anchor else ""
        return f"]({REPO}/blob/main/{source}{fragment})".encode()

    return re.sub(rb"\]\(((?![a-z]+:|#)[^)]+)\)", online, text_file(path))


def credits(music_only=False):
    notes = {}
    if not music_only:
        for font in ("lilita-one", "lobster", "playfair-display"):
            notes[f"credits/{font}.txt"] = text_file(ROOT / "node_modules" / "@fontsource" / font / "LICENSE")
        notes["credits/orders.md"] = credit_text(ROOT / "docs" / "ORDERS.md")
    names = ("music-samples",) if music_only else ("music-samples", "sfx")
    for name in names:
        notes[f"credits/{name}.md"] = credit_text(ROOT / "docs" / "credits" / (name + ".md"))
    notes["credits/illustrations.txt"] = (
        "Kitchen Fight! · Illustrated with OpenAI ImageGen.\n"
        "The game draws its action sprites, effects and cooking steps in code.\n"
        "The paintings, record jackets and illustrated dishes use ImageGen.\n"
        f"Artwork, references and prompts\n{REPO}/blob/main/docs/credits/illustration.md\n"
    ).encode()
    return notes


def archive(target: Path, members: dict[str, Path | bytes]):
    """Reproducible, flat-rooted archives with explicit allowlists and checked CRCs."""
    target.parent.mkdir(parents=True, exist_ok=True)
    names = set()
    for name in members:
        if (name.startswith("/") or "\\" in name or ":" in name or name.casefold() in names
                or any(p in {"", ".", ".."} for p in name.split("/"))):
            raise ValueError(f"Invalid or duplicate ZIP path {name}")
        names.add(name.casefold())
    with ZipFile(target, "w") as bundle:
        for name, content in sorted(members.items()):
            item = ZipInfo(name, date_time=(2026, 1, 1, 0, 0, 0))
            item.create_system = 3
            item.external_attr = 0o100644 << 16
            # The handoff can include hundreds of MB of already-compressed
            # uploads. Stream those bytes without another pass through zlib.
            if isinstance(content, Path) and content.suffix in {".zip", ".mp4"}:
                if not content.stat().st_size:
                    raise ValueError(f"Empty file in {target.name} · {name}")
                item.compress_type = ZIP_STORED
                with content.open("rb") as source, bundle.open(item, "w") as sink:
                    copyfileobj(source, sink, 1024 * 1024)
                continue
            data = content.read_bytes() if isinstance(content, Path) else content
            if not data:
                raise ValueError(f"Empty file in {target.name} · {name}")
            bundle.writestr(item, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    with ZipFile(target) as bundle:
        damaged = bundle.testzip()
        if damaged or bundle.namelist() != sorted(members):
            raise ValueError(f"Damaged archive {target.name} · {damaged}")
        print(f"{target.name} · {len(members)} files · {target.stat().st_size / 1e6:.2f} MB · all checksums passed")


def portable(target):
    guide = f"""KITCHEN FIGHT!    ·    DIFENDI LA TRADIZIONE!    ·    {VERSION}

Extract this folder. Open kitchenfight.html in your desktop browser.
Everything needed to play works offline. Recipe links open on the web.

Choose Gioca! and a chef. Start with Tasting for a three-minute order,
or try Desserts for a single boss at 90 seconds. Collect every ingredient
in a dessert to ring the bell. Four dessert stamps earn a medal.

Move with WASD, arrows, a controller or a drag on the playfield.
Your chef attacks automatically. Follow the green arrow to the next
ingredient. Gather XP to upgrade. Step out of the striped danger zones.
Use P, Escape, Start or the pause button to check the order or take a break.
A full service brings bosses at 5, 10 and 15 minutes. Defeat the last
boss to win and find all the ingredients to earn a recipe star.

Your progress lives in this browser. Before moving files or changing devices,
choose Settings > Save data > Export on the title screen. Import that file
in your new copy. If the title says Session only, export before closing.

The illustrated cookbook is included. Check the credits folder for sources,
font licences and audio attributions. The record player in Music plays every
track. Credits lists the composers, recordings and artwork.

{REPO}
"""
    archive(target, {
        "kitchenfight.html": SINGLE,
        "Start here.txt": guide.encode(),
        BOOK.name: BOOK,
        **credits(),
    })


def html5(target):
    html = preloaded_index()
    if 'rel="canonical"' in html or 'property="og:' in html:
        raise ValueError("The Pages copy has a canonical URL. Rebuild with npm run build before packing itch.io.")
    members = {"index.html": html.encode(), **credits()}
    for path in (WEB / "assets").iterdir():
        if not path.is_file() or path.suffix not in {".js", ".css", ".webp", ".png", ".mp3", ".woff", ".woff2", ".svg"}:
            raise ValueError(f"Unexpected asset {path.name}")
        members["assets/" + path.name] = path

    for url in re.findall(r'(?:src|href)="([^"]+)"', html):
        if url.startswith("data:") or url == "":
            continue
        if not url.startswith("./") or url[2:] not in members:
            raise ValueError(f"Non-relative or absent game resource {url[:120]}")
    sizes = [item.stat().st_size if isinstance(item, Path) else len(item) for item in members.values()]
    # https://itch.io/docs/creators/html5#zip-file-requirements
    if len(members) > 1000 or max(map(len, members)) > 240 or sum(sizes) > 500_000_000 or max(sizes) > 200_000_000:
        raise ValueError("The game exceeds the itch.io HTML5 ZIP limits")
    archive(target, members)
    print(f"Extracted · {sum(sizes)/1e6:.2f} MB · longest path {max(map(len, members))} characters")
