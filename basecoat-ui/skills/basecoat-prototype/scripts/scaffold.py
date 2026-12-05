#!/usr/bin/env python3
"""Copy a runnable Basecoat prototype starter to a new directory."""

import argparse
import json
from pathlib import Path
import shlex
import shutil
from uuid import uuid4


DEFAULT_NAMES = {"en": "Work requests", "id": "Permintaan kerja"}


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    parser.add_argument("--name", help="Name shown in the browser tab and prototype header")
    parser.add_argument("--locale", choices=tuple(DEFAULT_NAMES), default="en", help="Starter language")
    args = parser.parse_args()
    name = args.name.strip() if args.name is not None else DEFAULT_NAMES[args.locale]
    if not name or len(name.splitlines()) != 1:
        parser.error("--name must be a non-empty, single-line name")

    destination = args.destination.absolute()
    starter = Path(__file__).resolve().parents[1] / "assets" / "starter"
    project = {"id": uuid4().hex, "name": name, "locale": args.locale}

    try:
        destination.mkdir()
    except OSError as error:
        parser.exit(1, f"{error}\n")

    try:
        shutil.copytree(starter, destination, dirs_exist_ok=True)
        project_module = f"export const project = {json.dumps(project, indent=2)};\n"
        (destination / "js" / "project.mjs").write_text(project_module, encoding="utf-8")
    except OSError as error:
        shutil.rmtree(destination)
        parser.exit(1, f"{error}\n")

    print(f"Created {destination}")
    print(f"Run: python3 -m http.server 5599 --directory {shlex.quote(str(destination))}")


if __name__ == "__main__":
    main()
