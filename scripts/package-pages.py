"""Prepare the share preview, printable cookbook and offline download for Pages."""

from os import environ
from pathlib import Path
from shutil import copyfile
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
site = root / "dist"
book = root / "play" / "Kitchen-Fight-Ricettario.pdf"
bundle = site / "Kitchen-Fight.zip"

index = site / "index.html"
if not index.is_file():
    raise SystemExit("Run npm run build before packaging the website.")


def asset(pattern):
    """Resolve the actual Vite filename, including its content hash."""
    (path,) = (site / "assets").glob(pattern)
    return "./assets/" + path.name


# Start the poster and title fonts alongside the script. Otherwise they compete
# with the audio bank when the menu first appears. Keep these out of the ZIP.
owner, project = environ.get("GITHUB_REPOSITORY", "bonegor/kitchenfight").split("/")
url = f"https://{owner.lower()}.github.io/{project}/"
copyfile(root / "docs" / "screenshots" / "title.jpg", site / "kitchen-fight.jpg")
preview = f"""<link rel="preload" href="{asset('trattoria-*.webp')}" as="image" type="image/webp" fetchpriority="high">
<link rel="preload" href="{asset('lilita-one-latin-400-normal-*.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="preload" href="{asset('lobster-latin-400-normal-*.woff2')}" as="font" type="font/woff2" crossorigin>
<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:title" content="Kitchen Fight! · Difendi la Tradizione!">
<meta property="og:description" content="Dodge the cream, collect the yolks and cook your way through 14 Italian recipes. Play a three-minute tasting or a full service.">
<meta property="og:image" content="{url}kitchen-fight.jpg">
<meta property="og:image:alt" content="Chef Enzo defends a plate of spaghetti from a bottle of ketchup and a pineapple.">
<meta name="twitter:card" content="summary_large_image">"""
html = index.read_text(encoding="utf-8")
if 'property="og:image"' not in html:
    if "<title>" not in html:
        raise SystemExit("The game entry point is missing its title.")
    index.write_bytes(html.replace("<title>", preview + "\n<title>", 1).encode("utf-8"))

copyfile(book, site / book.name)
with ZipFile(bundle, "w", compression=ZIP_DEFLATED) as archive:
    archive.write(root / "dist-single" / "index.html", "kitchenfight.html")
    archive.write(book, book.name)
    for font in ("lilita-one", "lobster", "playfair-display"):
        licence = root / "node_modules" / "@fontsource" / font / "LICENSE"
        archive.write(licence, f"credits/{font}.txt")
    for name in ("music-samples.md", "sfx.md"):
        notes = (root / "docs" / "credits" / name).read_text(encoding="utf-8")
        notes = notes.replace("](../../scripts/", "](https://github.com/bonegor/kitchenfight/blob/main/scripts/")
        archive.writestr(f"credits/{name}", notes)

with ZipFile(bundle) as archive:
    damaged = archive.testzip()
    if damaged:
        raise SystemExit(f"Damaged file in {bundle.name}: {damaged}")
    print(f"{bundle.name} contains {len(archive.namelist())} files. All checksums passed.")
