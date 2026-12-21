"""Build the offline game in docs/ for local play and GitHub Pages."""
import base64
import json
import re
from pathlib import Path

ROOT = Path(__file__).resolve().parent
OUTPUT = ROOT / "docs" / "index.html"


def read(path):
    return (ROOT / path).read_text(encoding="utf-8")


def lua_source():
    modules = []
    for folder in ("engine", "game"):
        for path in sorted((ROOT / folder).rglob("*.lua")):
            name = ".".join(path.relative_to(ROOT).with_suffix("").parts)
            modules.append(f'package.preload["{name}"] = function(...)\n{read(path)}\nend\n')
    return "".join(modules) + read("main.lua")


def build():
    css = read("style.css")
    for path in sorted((ROOT / "vendor").glob("*.woff2")):
        font = base64.b64encode(path.read_bytes()).decode("ascii")
        css = css.replace("vendor/" + path.name, "data:font/woff2;base64," + font)

    scripts = [
        read("vendor/fengari-web.js"),
        "const astraSource = " + json.dumps(lua_source()) + ";",
        *(read(f"{name}.js") for name in ("audio", "art", "water", "app")),
    ]
    tags = []
    for code in scripts:
        safe_code = re.sub(r"</script", r"<\\/script", code, flags=re.I)
        tags.append(f"<script>\n{safe_code}\n</script>\n")

    licenses = [ROOT / "engine/LICENSE", *sorted((ROOT / "vendor").glob("*LICENSE"), key=lambda path: path.name)]
    notices = "\n".join(f"{path.name}\n{read(path)}" for path in licenses)
    page = read("page.html").replace("<!--styles-->", f"<style>{css}</style>")
    page = page.replace("<!--scripts-->", "".join(tags))
    page += "\n<!--\n" + notices.replace("--", "- -") + "\n-->\n"
    OUTPUT.parent.mkdir(exist_ok=True)
    OUTPUT.write_bytes(page.encode("utf-8"))
    print(f"Built {OUTPUT.relative_to(ROOT)} ({OUTPUT.stat().st_size:,} bytes)")


if __name__ == "__main__":
    build()
