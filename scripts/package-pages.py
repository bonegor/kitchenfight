"""Prepare the share preview, printable cookbook and offline download for Pages."""

from os import environ
from shutil import copyfile
from distribute import BOOK, ROOT, WEB, OFFLINE, check_inputs, portable, preloaded_index

check_inputs()
index = WEB / "index.html"
owner, project = environ.get("GITHUB_REPOSITORY", "bonegor/kitchenfight").split("/")
url = f"https://{owner.lower()}.github.io/{project}/"
copyfile(ROOT / "docs" / "screenshots" / "share.jpg", WEB / "kitchen-fight.jpg")
preview = f"""<link rel="canonical" href="{url}">
<meta property="og:type" content="website">
<meta property="og:url" content="{url}">
<meta property="og:title" content="Kitchen Fight! · Difendi la Tradizione!">
<meta property="og:description" content="Dodge the cream, collect the yolks and defend 24 Italian recipes. Play a full service, a quick tasting or a little dessert.">
<meta property="og:image" content="{url}kitchen-fight.jpg">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/jpeg">
<meta property="og:image:alt" content="Chef Enzo defends a plate of spaghetti from a bottle of ketchup and a pineapple.">
<meta name="twitter:card" content="summary_large_image">"""
html = preloaded_index()
if 'property="og:image"' not in html:
    index.write_bytes(html.replace("<title>", preview + "\n<title>", 1).encode("utf-8"))

copyfile(BOOK, WEB / BOOK.name)
portable(WEB / OFFLINE)
