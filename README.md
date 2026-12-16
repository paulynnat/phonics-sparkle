# Phonics Sparkle

A quiet companion for the Phonics Sparkle books. Book 1 (Pre-K) is letter names and saying three words aloud, with a grown-up. Ori is the guide. There is no microphone and no separate letter sound.

Books 2 and 3 are not in the app yet. A book is a folder of data: a units JSON file, pictures, and clips. Book 1 lives in `assets/book1/`.

## Open it

The app is static. Paths are relative, so GitHub Pages can serve it from the repository root.

```bash
python -m http.server 8080
```

Then open `http://localhost:8080/`.

Published site: https://paulynnat.github.io/phonics-sparkle/

The printed QR codes open a unit directly.

- Letter list: `index.html` or `index.html?book=prek`
- A unit: `index.html?book=prek&unit=N` for N from 1 to 26

The first tap on the letter list plays Ori's welcome. A unit does not play until someone taps Play.

## A unit

Play runs Ori's clips in order: the letter name, a pause, each of the three words (that picture is highlighted), a pause, then the invitation to say the words. The pauses are about 1.7 seconds. Tapping a picture says that word again. Tapping the letter says the letter name again.

After the invitation, a grown-up taps Got it or Nearly. Nearly offers Listen again.

Find the letter asks the child to tap the letter Ori names. The tiles are letters from this unit and earlier ones, in a mix of capital and lower case. Unit 1 also shows O and T, which look different from A. A right tap gets a small sparkle. A miss can be tried again.

## Offline

After the first visit, a service worker stores the pages, pictures, and Book 1 clips so they can open again without a connection, where the browser allows it.

## Checks

```bash
npm test
```

That checks the QR links, the 26 units, the clip files, and the find-the-letter tiles. It does not need a browser.
