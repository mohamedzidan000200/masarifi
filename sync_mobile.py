#!/usr/bin/env python3
"""Sync Masarifi web assets into both the Android and iOS native wrapper bundles."""

import os
import shutil

ROOT = os.path.dirname(os.path.abspath(__file__))
TARGETS = [
    os.path.join(ROOT, "android", "app", "src", "main", "assets", "www"),
    os.path.join(ROOT, "ios", "Masarifi", "www"),
]
FILES = ["index.html", "manifest.webmanifest"]
DIRS = ["css", "js", "icons"]


def sync_target(dest):
    if os.path.exists(dest):
        shutil.rmtree(dest)
    os.makedirs(dest, exist_ok=True)

    for fname in FILES:
        src = os.path.join(ROOT, fname)
        if os.path.exists(src):
            shutil.copy2(src, os.path.join(dest, fname))

    for dname in DIRS:
        src_dir = os.path.join(ROOT, dname)
        if os.path.isdir(src_dir):
            shutil.copytree(src_dir, os.path.join(dest, dname))


def main():
    for target in TARGETS:
        sync_target(target)
        print(f"Synced -> {os.path.relpath(target, ROOT)}")


if __name__ == "__main__":
    main()
