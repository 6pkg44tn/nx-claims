# nx-claims
## Slip without splitting

`solo/` is the same app with splitting removed, at its own link, with its own data and offline store.
It is built from the main files: after changing `index.html`, `sw.js`, `icons.html`, `send-shortcut.html`
or the manifests, run `python3 tools/build-solo.py` and commit `solo/` with the change.

## Fonts

`fonts/` holds two weights of Playfair Display, used by the alternative look. It is licensed under the
SIL Open Font License; the licence text is in `fonts/OFL-PlayfairDisplay.txt`.
