#!/usr/bin/env python3
"""Copy a runnable Basecoat prototype starter to a new directory."""

import argparse
import json
import re
import shlex
import shutil
from pathlib import Path
from uuid import uuid4


DEFAULT_NAMES = {"en": "Work requests", "id": "Permintaan kerja"}

STYLE_SOURCE = Path(__file__).resolve().parents[2] / "basecoat" / "styles"
DEFAULT_BASECOAT_VERSION = "1.3.0"


def load_basecoat_version():
    version_path = STYLE_SOURCE / "version.json"
    if not version_path.is_file():
        return DEFAULT_BASECOAT_VERSION
    with version_path.open(encoding="utf-8") as handle:
        return json.load(handle).get("basecoat", DEFAULT_BASECOAT_VERSION)


def load_presets():
    presets_path = STYLE_SOURCE / "presets.json"
    if not presets_path.is_file():
        return []
    with presets_path.open(encoding="utf-8") as handle:
        return json.load(handle)


def preset_by_id(presets, style_id):
    return next((item for item in presets if item["id"] == style_id), None)


def copy_styles(destination):
    if not STYLE_SOURCE.is_dir():
        return
    styles_destination = destination / "styles"
    styles_destination.mkdir(exist_ok=True)
    themes_source = STYLE_SOURCE / "themes"
    themes_destination = styles_destination / "themes"
    if themes_source.is_dir():
        shutil.copytree(themes_source, themes_destination, dirs_exist_ok=True)
    for name in ("presets.json", "version.json"):
        source = STYLE_SOURCE / name
        if source.is_file():
            shutil.copy2(source, styles_destination / name)


def apply_style_links(index_path, preset):
    if not preset or not index_path.is_file():
        return
    pack = preset["pack"]
    theme = preset["theme"]
    fonts_href = preset["fonts"]["href"]
    pack_url = f"https://cdn.jsdelivr.net/npm/basecoat-css@{load_basecoat_version()}/dist/basecoat-{pack}.cdn.min.css"
    theme_url = f"./styles/themes/{theme}.css"
    text = index_path.read_text(encoding="utf-8")
    text = re.sub(r'(<link\b[^>]*\bid="bc-pack"[^>]*\bhref=")[^"]*(")', lambda m: m.group(1) + pack_url + m.group(2), text)
    text = re.sub(r'(<link\b[^>]*\bid="bc-theme"[^>]*\bhref=")[^"]*(")', lambda m: m.group(1) + theme_url + m.group(2), text)
    text = re.sub(r'(<link\b[^>]*\bid="bc-fonts"[^>]*\bhref=")[^"]*(")', lambda m: m.group(1) + fonts_href + m.group(2), text)
    index_path.write_text(text, encoding="utf-8")


def record_style_handoff(destination, preset):
    if not preset:
        return
    path = destination / "PROTOTYPE.md"
    if not path.is_file():
        return
    with path.open("a", encoding="utf-8") as handle:
        handle.write("\n## Style (scaffold default)\n\n")
        handle.write(f"- Preset: `{preset['id']}` ({preset['label']})\n")
        handle.write(f"- Pack: {preset['pack']}\n")
        handle.write(f"- Theme: {preset['theme']}\n")
        handle.write(f"- Fonts: {preset['fonts']['sans']} / {preset['fonts']['mono']}\n")


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--name", help="Name shown in the browser tab and prototype header")
    parser.add_argument("--locale", choices=tuple(DEFAULT_NAMES), default="en", help="Starter language")
    parser.add_argument("--style", help="Style preset id from skills/basecoat/styles/presets.json")
    args = parser.parse_args()
    name = args.name.strip() if args.name is not None else DEFAULT_NAMES[args.locale]
    if not name or len(name.splitlines()) != 1:
        parser.error("--name must be a non-empty, single-line name")

    presets = load_presets()
    style_id = args.style
    if style_id is None and presets:
        style_id = presets[0]["id"]
    if style_id is not None:
        preset = preset_by_id(presets, style_id)
        if preset is None:
            parser.error("--style must be one of: " + ", ".join(item["id"] for item in presets))
    else:
        preset = None

    destination = args.destination.absolute()
    starter = Path(__file__).resolve().parents[1] / "assets" / "starter"
    project = {"id": uuid4().hex, "name": name, "locale": args.locale}
    if style_id is not None:
        project["style"] = style_id

    try:
        destination.mkdir()
    except OSError as error:
        parser.exit(1, f"{error}\n")

    try:
        shutil.copytree(starter, destination, dirs_exist_ok=True)
        project_module = f"export const project = {json.dumps(project, indent=2)};\n"
        (destination / "js" / "project.mjs").write_text(project_module, encoding="utf-8")
        copy_styles(destination)
        apply_style_links(destination / "index.html", preset)
        record_style_handoff(destination, preset)
    except OSError as error:
        shutil.rmtree(destination)
        parser.exit(1, f"{error}\n")

    print(f"Created {destination}")
    print(f"Run: python3 -m http.server 5599 --directory {shlex.quote(str(destination))}")


if __name__ == "__main__":
    main()
