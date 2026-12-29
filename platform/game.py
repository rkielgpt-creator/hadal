#!/usr/bin/env python3
"""Stage an intact published Hadal release as the Xcode project's offline game.

Run python3 platform/game.py [site-directory] before building in Xcode. The
default site is the repository root. The app loads index.html, not page.html,
and fetches later releases from the URL stamped into that index by tools/pwa.py.
"""
import argparse
import hashlib
import json
from pathlib import Path
import re
from tempfile import TemporaryDirectory

PLATFORM = Path(__file__).resolve().parent


def stage(site, target):
    info = json.loads((site / "version.json").read_bytes())
    key = info["hash"]
    if not re.fullmatch("[a-f0-9]{10}", key):
        raise ValueError("invalid release hash")
    source = site / "v" / key
    manifest = (source / "files.json").read_bytes()
    if hashlib.sha256(manifest).hexdigest() != info["list"]:
        raise ValueError("files.json does not match version.json")
    data = json.loads(manifest)
    if any(data[k] != info[k] for k in ("build", "version", "hash")) or "index.html" not in data["files"]:
        raise ValueError("inconsistent release")
    if target.is_symlink() or (target.exists() and not (target / "files.json").is_file()):
        raise ValueError("output must be an absent or previously generated game directory")
    target.parent.mkdir(exist_ok=True, parents=True)
    with TemporaryDirectory(dir=target.parent) as tmp:
        new = Path(tmp) / "www"
        old = Path(tmp) / "previous"
        new.mkdir()
        # with the whole pictures, which a browser fetches only for the rich level: the app cannot add to its own folder later
        for path, (size, digest, _) in {**data["files"], **data.get("rich", {})}.items():
            if not re.fullmatch(r"[\w.-]+(?:/[\w.-]+)*", path) or ".." in path or path == "files.json":
                raise ValueError(f"invalid release path {path}")
            payload = (source / path).read_bytes()
            if len(payload) != size or hashlib.sha256(payload).hexdigest() != digest:
                raise ValueError(f"file does not match release: {path}")
            dest = new / path
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(payload)
        (new / "files.json").write_bytes(manifest)
        if target.exists():
            target.rename(old)
        try:
            new.rename(target)
        except OSError:
            if old.exists():
                old.rename(target)
            raise
    print(f"Hadal {info['version']} ({key}), {len(data['files']) + len(data.get('rich', {}))} files verified in {target}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site", type=Path, nargs="?", default=PLATFORM.parent)
    parser.add_argument("--output", type=Path, default=PLATFORM / "ios" / "www")
    args = parser.parse_args()
    stage(args.site.resolve(), args.output.absolute())
