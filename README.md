# nx-claims
## Slip without splitting

`solo/` is the same app with splitting removed, at its own link, with its own data and offline store.
It is built from the main files: after changing `index.html`, `sw.js`, `icons.html`, `send-shortcut.html`
or the manifests, run `python3 tools/build-solo.py` and commit `solo/` with the change.

## Fonts

`fonts/` holds Playfair Display (two weights, for the alternative look) and DM Serif Display (for the Serif
lettering in Settings). Both are under the SIL Open Font License; the licence texts are the `OFL-*.txt` files there.

## Version history
See [CHANGELOG.md](CHANGELOG.md).
