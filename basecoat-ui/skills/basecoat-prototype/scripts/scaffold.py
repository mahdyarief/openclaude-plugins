#!/usr/bin/env python3
"""Copy a runnable Basecoat prototype starter to a new directory."""

import argparse
from pathlib import Path
import shlex
import shutil


def main() -> None:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("destination", type=Path)
    args = parser.parse_args()
    destination = args.destination.absolute()
    starter = Path(__file__).resolve().parents[1] / "assets" / "starter"

    try:
        destination.mkdir()
    except OSError as error:
        parser.exit(1, f"{error}\n")

    try:
        shutil.copytree(starter, destination, dirs_exist_ok=True)
    except OSError as error:
        shutil.rmtree(destination)
        parser.exit(1, f"{error}\n")

    print(f"Created {destination}")
    print(f"Run: python3 -m http.server 5599 --directory {shlex.quote(str(destination))}")


if __name__ == "__main__":
    main()
