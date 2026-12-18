# Phonics Sparkle

A quiet companion for the Phonics Sparkle books. Ori is the guide. A grown-up sits with the child. Book 1 (Pre-K) is letter names. Book 2 (K1) is word families. Book 3 (K2) is patterns. There is no separate letter sound, and nothing the child says is uploaded.

A book is a folder of data: a units JSON file, pictures, and clips.

## Open it

The app is static. Paths are relative, so GitHub Pages can serve it from the repository root.

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/`.

Published site: https://paulynnat.github.io/phonics-sparkle/

The printed QR codes open a unit directly. With no book in the link, the page is the book picker.

- Book picker: `index.html`
- Book 1 letters: `index.html?book=prek` and `index.html?book=prek&unit=N` (N from 1 to 26)
- Book 2 families: `index.html?book=k1` and `index.html?book=k1&unit=N` (N from 1 to 22). `book=2` opens the same book.
- Book 3 patterns: `index.html?book=k2` and `index.html?book=k2&unit=N` (N from 1 to 26). `book=3` opens the same book.

Tapping a letter, family, or pattern plays it straight away. Hear Ori plays the welcome.

## A unit

Play runs Ori's clips in order: the letter, family, or pattern, a pause, each word (that picture lights up), a pause, then the invitation to say the words. The pauses are about 1.7 seconds. Tapping a picture says that word again. Tapping the big tile says the letter, family, or pattern again.

After the invitation, a grown-up taps Got it or Nearly. Got it fills that unit's star on this device only. Nearly offers Listen again. Record and Hear myself stay in memory on the device, for up to 15 seconds, and are never saved or uploaded.

Find the letter asks the child to tap the letter Ori names. The tiles are letters from this unit and earlier ones, in a mix of capital and lower case. Unit 1 also shows O and T, which look different from A. Find the word family and Find the pattern use only the families or patterns taught so far. A right tap gets a small sparkle. A miss can be tried again.

## Offline

After the first visit, a service worker stores the pages, pictures, and clips so they can open again without a connection, where the browser allows it. A new visit replaces an older cached copy.

## Checks

```bash
npm test
```

That checks the QR links, all 74 units, the clip files, and the find tiles. It does not need a browser.
