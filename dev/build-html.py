#!/usr/bin/env python3
"""Assemble the single-file JellyCode C Studio HTML from template + interpreter + app JS."""
import pathlib, shutil

dev = pathlib.Path(__file__).parent
root = dev.parent
template = (dev / 'ide-template.html').read_text(encoding='utf-8')
interp = (dev / 'c-interpreter.js').read_text(encoding='utf-8')
app = (dev / 'ide-app.js').read_text(encoding='utf-8')
assert '/*__INTERPRETER__*/' in template and '/*__APP__*/' in template
html = template.replace('/*__INTERPRETER__*/', interp).replace('/*__APP__*/', app)
DRIVE = 'https://drive.google.com/drive/folders/1KCbJHkXTeEaTw0wrYbW3JieasEUHglUL'
stripped = html.replace(DRIVE, '')
assert 'http://' not in stripped and 'https://' not in stripped, 'external reference found (only the user Drive folder link is allowed)!'
assert '</script' not in interp and '</script' not in app

targets = [
    root / 'web' / 'jellycode-c-studio.html',
    root / 'app' / 'src' / 'main' / 'assets' / 'index.html',
    pathlib.Path.home() / 'workspace' / 'your_files' / 'jellycode-c-studio.html',
]
for t in targets:
    t.parent.mkdir(parents=True, exist_ok=True)
    t.write_text(html, encoding='utf-8')
    print(t, len(html.encode('utf-8')), 'bytes')
