"""Add the printable cookbook and the offline download to a tested Pages build."""

from pathlib import Path
from shutil import copyfile
from zipfile import ZIP_DEFLATED, ZipFile

root = Path(__file__).resolve().parents[1]
site = root / "dist"
book = root / "play" / "Kitchen-Fight-Ricettario.pdf"
bundle = site / "Kitchen-Fight.zip"

if not (site / "index.html").is_file():
    raise SystemExit("Run npm run build before packaging the website.")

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
