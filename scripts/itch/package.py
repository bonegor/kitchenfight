"""Build the files for the itch.io upload form. Never publishes anything."""

from argparse import ArgumentParser
from hashlib import file_digest
from pathlib import Path
import shutil
import sys

sys.path.insert(0, str(Path(__file__).resolve().parents[1]))
from distribute import BOOK, ROOT, VERSION, archive, check_inputs, credits, html5, portable
from album import verify_album

parser = ArgumentParser(description=__doc__)
parser.add_argument("out", type=Path, nargs="?", default=ROOT / "dist-itch")
parser.add_argument("--album", type=Path, help="directory made by npm run soundtrack -- <dir> --all")
args = parser.parse_args()
out = args.out.resolve()
check_inputs()
game = out / "uploads" / "Kitchen-Fight-HTML5.zip"
offline = out / "uploads" / "Kitchen-Fight-Offline.zip"
album = out / "uploads" / "Kitchen-Fight-Soundtrack.zip"
book = out / "pdf" / BOOK.name
print(f"Kitchen Fight! {VERSION} · {out}")
html5(game)
portable(offline)
book.parent.mkdir(parents=True, exist_ok=True)
shutil.copyfile(BOOK, book)
files = [game, offline, book]
if args.album:
    archive(album, {**verify_album(args.album.resolve()), **credits(music_only=True)})
    files.append(album)
elif album.exists():
    print("A previous soundtrack exists. Use --album to verify and update it.", file=sys.stderr)
lines = []
for p in files:
    with p.open("rb") as stream:
        lines.append(f"{file_digest(stream, 'sha256').hexdigest()}  {p.relative_to(out).as_posix()}\n")
(out / "SHA256SUMS").write_bytes("".join(lines).encode())
print(f"Wrote {len(files)} download checksums")
