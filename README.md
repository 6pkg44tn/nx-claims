# nx-claims
## Slip without splitting

`solo/` is the same app with splitting removed, at its own link, with its own data and offline store.
It is built from the main files: after changing `index.html`, `sw.js`, `icons.html`, `send-shortcut.html`
or the manifests, run `python3 tools/build-solo.py` and commit `solo/` with the change.

## Languages

The app is written in English and can also be shown in French and in Traditional Chinese (Hong Kong). It follows
the phone's language, and Settings has a Language choice. Claim emails and exported files stay in English.

The wording lives in the tables `tools/lang_a.py` to `tools/lang_d.py`: each entry is the English as the app shows
it, then the French, then the Chinese. After changing them, run `python3 tools/build-lang.py`, which writes
`lang-fr.js` and `lang-zh-hk.js`, and commit those with the change. Wording that is added to `index.html` and has
no entry in the tables simply stays in English.

## Fonts

`fonts/` holds Playfair Display (two weights, for the alternative look) and DM Serif Display (for the Serif
lettering in Settings). Both are under the SIL Open Font License; the licence texts are the `OFL-*.txt` files there.

## Version history
See [CHANGELOG.md](CHANGELOG.md).
