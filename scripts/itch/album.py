"""Verify the five album exports before distribution. Requires ffprobe and ffmpeg."""

import json
from pathlib import Path
import subprocess


def verify_album(root: Path) -> dict[str, Path]:
    def check(condition, message):
        if not condition:
            raise ValueError(f"{root.name}: {message}")

    def probe(path):
        result = subprocess.run(
            ["ffprobe", "-v", "error", "-show_streams", "-show_format", "-of", "json", str(path)],
            check=True, stdout=subprocess.PIPE,
        )
        media = json.loads(result.stdout)
        audio, cover = media["streams"]
        check(audio["codec_name"] == "mp3" and audio["sample_rate"] == "48000" and
              audio["channels"] == 2 and audio["bit_rate"] == "256000", f"Unexpected recording format in {path}")
        check(cover["codec_name"] == "mjpeg" and cover["disposition"]["attached_pic"] == 1 and
              cover["width"] == cover["height"] == 1254, f"Missing or damaged sleeve in {path}")
        tags = media["format"]["tags"]
        for name in ("artist", "album", "composer", "title", "track", "date", "comment"):
            check(tags.get(name), f"No {name} credit in {path}")
        # Decode the entire track, not just the first header and the ID3 tags.
        subprocess.run(["ffmpeg", "-nostdin", "-v", "error", "-xerror", "-i", str(path),
                        "-map", "0:a:0", "-f", "null", "-"], check=True)
        return tags, float(audio["duration"])

    def playlist(path):
        lines = path.read_text(encoding="utf-8-sig").splitlines()
        check(lines[0] == "#EXTM3U" and len(lines) % 2, f"Malformed playlist {path}")
        for info, filename in zip(lines[1::2], lines[2::2], strict=True):
            check(info.startswith("#EXTINF:"), f"Missing track info in {path}")
            length, title = info[8:].split(",", 1)
            yield (int(length), title, filename)

    discs = sorted(p for p in root.iterdir() if p.is_dir())
    files, running_order = {}, []
    total = 0.0
    for disc_number, (disc, count) in enumerate(zip(discs, (15, 19, 8, 10, 16), strict=True), 1):
        check(disc.name.startswith(f"{disc_number:02} - "), f"Volume out of order {disc.name}")
        items = list(playlist(disc / "Kitchen Fight.m3u8"))
        check(len(items) == count == len(list(disc.glob("*.mp3"))), f"Track count for {disc.name}")
        for filename in ("Kitchen Fight.m3u8", "Cover.jpg", "Track list.jpg", "Credits.txt"):
            path = disc / filename
            check(path.is_file() and path.stat().st_size, f"Missing {path}")
            files[path.relative_to(root).as_posix()] = path
        seconds = 0
        for number, (length, title, filename) in enumerate(items, 1):
            track = disc / filename
            check(track.name == filename and track.suffix == ".mp3" and
                  filename.startswith(f"{number:02} - "), f"Track order in {disc.name}")
            path = track.relative_to(root).as_posix()
            tags, duration = probe(track)
            check(tags["track"] == f"{number:02}/{count}" and tags["artist"] == "Kitchen Fight!" and
                  tags["artist"] + " - " + tags["title"] == title, f"Incorrect ID3 tags in {path}")
            check(abs(length - duration) < .55 and duration > 2, f"Duration mismatch in {path}")
            files[path] = track
            running_order.append((length, title, path))
            seconds += duration
        print(f"{disc.name} · {count} tracks · {seconds / 60:.2f} min", flush=True)
        total += seconds

    master = root / "Kitchen Fight - Complete.m3u8"
    check(running_order == list(playlist(master)), "The complete playlist has changed")
    files[master.name] = master
    minutes, seconds = divmod(round(total), 60)
    print(f"{len(running_order)} stereo recordings · {minutes}:{seconds:02} · all tags, playlists and MP3 frames verified")
    return files


if __name__ == "__main__":
    import sys
    verify_album(Path(sys.argv[1]))
