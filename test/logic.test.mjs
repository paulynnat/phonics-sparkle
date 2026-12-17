import assert from "node:assert/strict";
import fs from "node:fs";
import http from "node:http";
import path from "node:path";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { BOOKS, PAUSE_MS, mediaFiles, meetSteps, sharedAudio, unitAudio } from "../js/books.js";
import { UI, allCopy } from "../js/copy.js";
import { buildRound, taughtFrom } from "../js/game.js";
import { parseLaunch, settleLaunch } from "../js/launch.js";
import { renderApp } from "../js/views.js";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const units = JSON.parse(fs.readFileSync(path.join(root, BOOKS.prek.unitsFile), "utf8"));

function renderUnit(unit) {
  return renderApp({ screen: "unit", unit, units, bookMeta: BOOKS.prek, message: "" });
}

test("printed QR links open Book 1 units and the letter list", () => {
  assert.equal(parseLaunch("").screen, "home");
  assert.equal(parseLaunch("?book=prek").screen, "home");
  assert.equal(parseLaunch("?book=PreK").screen, "home");
  for (let n = 1; n <= 26; n += 1) {
    const launch = settleLaunch(parseLaunch(`?book=prek&unit=${n}`), units);
    assert.equal(launch.screen, "unit", n);
    assert.equal(launch.unitData.letter[0], "ABCDEFGHIJKLMNOPQRSTUVWXYZ"[n - 1]);
  }
  const legacy = settleLaunch(parseLaunch("?book=prek&unit=2&page=13"), units);
  assert.equal(legacy.screen, "unit");
  assert.equal(legacy.unitData.letter, "Bb");
  assert.equal(settleLaunch(parseLaunch("?book=prek&unit=2&play=bee"), units).unitData.unit, 2);
  assert.equal(parseLaunch("?book=k1").screen, "later");
  assert.equal(parseLaunch("?book=k1").message, UI.laterK1);
  assert.equal(parseLaunch("?book=k2").message, UI.laterK2);
  assert.equal(parseLaunch("?book=3").screen, "later");
  assert.equal(settleLaunch(parseLaunch("?book=prek&unit=99"), units).screen, "missing");
  assert.equal(parseLaunch("?book=prek&unit=0").screen, "missing");
  assert.equal(parseLaunch("?book=prek&unit=nope").screen, "missing");
});

test("meet steps pause between the letter and each word", () => {
  assert.ok(PAUSE_MS >= 1500 && PAUSE_MS <= 2000);
  for (const unit of units) {
    const steps = meetSteps(BOOKS.prek, unit);
    assert.deepEqual(steps.map((step) => step.id), ["letter", "word-0", "word-1", "word-2", "prompt"]);
    assert.equal(steps[0].pause, PAUSE_MS);
    assert.equal(steps[1].pause, PAUSE_MS);
    assert.equal(steps[2].pause, PAUSE_MS);
    assert.equal(steps[3].pause, PAUSE_MS);
    assert.equal(steps[4].pause, 0);
    assert.equal(steps[1].url.includes("_2_word1.mp3"), true);
    assert.equal(steps[2].url.includes("_3_word2.mp3"), true);
    assert.equal(steps[3].url.includes("_4_word3.mp3"), true);
    assert.equal(steps[4].url.includes("_5_prompt.mp3"), true);
  }
  const first = unitAudio(BOOKS.prek, units[0]);
  assert.equal(first.letter, "assets/book1/audio/B1_U01_Aa_1_letter.mp3");
  assert.equal(first.game, "assets/book1/audio/game/B1_game_find_A.mp3");
  assert.equal(first.words[2].picture, "assets/book1/art/alligator.webp");
  const shared = sharedAudio(BOOKS.prek);
  assert.equal(shared.welcome, "assets/book1/audio/B1_welcome.mp3");
  assert.equal(shared.got, "assets/book1/audio/B1_nudge_gotit.mp3");
  assert.equal(shared.nearly, "assets/book1/audio/B1_nudge_nearly.mp3");
});

test("find-the-letter uses taught letters and mixes case", () => {
  const alphabet = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  units.forEach((unit, index) => {
    assert.equal(unit.unit, index + 1);
    assert.equal(unit.letter, `${alphabet[index]}${alphabet[index].toLowerCase()}`);
    assert.equal(unit.words.length, 3);
    assert.equal(unit.pictures.length, 3);
  });
  assert.equal(units[24].words[2], "Yoghurt");

  const unit1 = buildRound(units, 1, 0, () => 0);
  assert.deepEqual(unit1.tiles.map((tile) => tile.letter).sort(), ["A", "O", "T"]);
  const unit2 = buildRound(units, 2, 0, () => 0);
  assert.deepEqual(unit2.tiles.map((tile) => tile.letter).sort(), ["A", "B"]);
  const unit3 = buildRound(units, 3, 1, () => 0);
  assert.deepEqual(unit3.tiles.map((tile) => tile.letter).sort(), ["A", "B", "C"]);

  for (let n = 1; n <= 26; n += 1) {
    for (let roundIndex = 0; roundIndex < 6; roundIndex += 1) {
      const round = buildRound(units, n, roundIndex, Math.random);
      const letters = round.tiles.map((tile) => tile.letter);
      assert.equal(new Set(letters).size, letters.length, n);
      assert.equal(letters.filter((letter) => letter === round.target).length, 1);
      assert.equal(round.tiles.filter((tile) => tile.correct).length, 1);
      assert.ok(round.tiles.length >= 2 && round.tiles.length <= 4, n);
      const allowed = new Set(n === 1 ? ["A", "O", "T"] : taughtFrom(units, n));
      for (const tile of round.tiles) {
        assert.equal(allowed.has(tile.letter), true, `${n} ${tile.letter}`);
        assert.equal(tile.glyph.toUpperCase(), tile.letter);
      }
      const cases = new Set(round.tiles.map((tile) => (tile.glyph === tile.letter ? "upper" : "lower")));
      assert.equal(cases.size, 2, n);
      const target = round.tiles.find((tile) => tile.correct);
      assert.equal(target.glyph, roundIndex % 2 === 0 ? round.target : round.target.toLowerCase());
    }
  }
});

test("every unit page shows the letter, the three words, and grown-up checks", () => {
  const home = renderApp({ screen: "home", units, bookMeta: BOOKS.prek, message: "" });
  assert.equal(home.includes('data-screen="home"'), true);
  assert.equal([...home.matchAll(/data-act="open"/g)].length, 26);
  assert.equal(home.includes("Hear Ori"), true);
  assert.equal(home.includes(">Play<"), false);

  for (const unit of units) {
    const html = renderUnit(unit);
    assert.equal(html.includes(`data-unit="${unit.unit}"`), true, unit.unit);
    assert.equal(html.includes(`Page ${unit.page}`), false, unit.unit);
    assert.equal(html.includes('class="chip"'), false, unit.unit);
    for (const word of unit.words) assert.equal(html.includes(word), true, `${unit.unit} ${word}`);
    for (const picture of unit.pictures) assert.equal(html.includes(picture), true, picture);
    assert.equal(html.includes(">Play<"), true, unit.unit);
    assert.equal(html.includes("Got it!"), true);
    assert.equal(html.includes("Nearly"), true);
    assert.equal(html.includes("Listen again"), true);
    assert.equal(html.includes("Say it back"), true);
    assert.equal(html.includes(">Record<"), true);
    assert.equal(html.includes("Hear myself"), true);
    assert.equal(html.includes("Grown-up: after listening, tap"), true);
    assert.equal(html.includes('data-act="replay" hidden'), true);
    assert.equal(html.includes("Find the letter"), true);
    assert.equal(/\bme\b/i.test(html), false, html);
    assert.equal(/microphone|letter sound|sound-b/i.test(html), false, unit.unit);
  }
});

test("on screen copy is British, warm, and speaks as Ori", () => {
  const banned = /\b(color|colors|favorite|gray|recognize|mom|wrong|fail|score|nonsense|expert|eyeball|microphone)\b/i;
  for (const line of allCopy()) {
    assert.equal(/[\u2014\u2013]/.test(line), false, line);
    assert.equal(/ - /.test(line), false, line);
    assert.equal(banned.test(line), false, line);
    assert.equal(/\bme\b/i.test(line), false, line);
    assert.equal(/\bI\b/.test(line), false, line);
  }
});

test("the client has no tracking, no speech capture, and relative URLs", () => {
  const clientFiles = ["index.html", "css/app.css", "sw.js", "manifest.webmanifest"];
  for (const file of fs.readdirSync(path.join(root, "js"))) clientFiles.push(`js/${file}`);
  const secret = /AIza[0-9A-Za-z\-_]{10,}|GEMINI_API_KEY\s*=\s*["'][^"']+["']|generativelanguage|google-analytics|googletagmanager|fonts\.googleapis/;
  const capture = /SpeechRecognition|webkitSpeechRecognition|speechSynthesis/;
  const mic = /getUserMedia|mediaDevices/;
  for (const file of clientFiles) {
    const text = fs.readFileSync(path.join(root, file), "utf8");
    assert.equal(secret.test(text), false, file);
    assert.equal(capture.test(text), false, file);
    if (file !== "js/recorder.js") assert.equal(mic.test(text), false, file);
    assert.equal(/\s(?:src|href)=["']\//.test(text), false, file);
    assert.equal(/url\(\s*["']?\//.test(text), false, file);
    assert.equal(/https?:\/\//.test(text), false, file);
  }
  assert.equal(fs.existsSync(path.join(root, "server")), false);
  assert.equal(fs.existsSync(path.join(root, "audio")), false);
  assert.equal(fs.existsSync(path.join(root, "js/speech.js")), false);
  assert.equal(Object.values(BOOKS).filter((item) => item.ready).map((item) => item.id).join(), "prek");
});

test("every Book 1 clip and picture is on disk and in the service worker", async () => {
  const expected = mediaFiles(BOOKS.prek, units);
  const audio = expected.filter((file) => file.endsWith(".mp3"));
  const pictures = expected.filter((file) => file.endsWith(".webp"));
  assert.equal(audio.length, 159);
  assert.equal(pictures.length, 77);
  assert.equal(expected.includes("assets/book1/book1_units.json"), true);
  for (const file of expected) {
    const full = path.join(root, file);
    assert.equal(fs.existsSync(full), true, file);
    assert.ok(fs.statSync(full).size > 400, file);
  }

  const sw = fs.readFileSync(path.join(root, "sw.js"), "utf8");
  const block = sw.slice(sw.indexOf("const FILES"), sw.indexOf("];"));
  const listed = [...block.matchAll(/"([^"]+)"/g)].map((match) => match[1]).filter((file) => file !== "./");
  for (const file of expected) assert.equal(listed.includes(file), true, file);
  for (const file of listed) assert.equal(fs.existsSync(path.join(root, file)), true, file);

  const shell = [
    "index.html",
    "css/app.css",
    "js/app.js",
    "js/audio.js",
    "js/books.js",
    "js/views.js",
    "js/recorder.js",
  ];
  for (const file of shell) assert.equal(listed.includes(file), true, file);

  const server = http.createServer((req, res) => {
    const url = new URL(req.url, "http://127.0.0.1");
    let rel = decodeURIComponent(url.pathname);
    if (rel === "/") rel = "/index.html";
    const file = path.normalize(path.join(root, rel));
    if (!file.startsWith(root) || !fs.existsSync(file) || fs.statSync(file).isDirectory()) {
      res.writeHead(404);
      res.end("missing");
      return;
    }
    res.writeHead(200);
    fs.createReadStream(file).pipe(res);
  });
  await new Promise((resolve) => server.listen(0, "127.0.0.1", resolve));
  const port = server.address().port;
  try {
    const targets = [...expected, ...Array.from({ length: 26 }, (_, index) => `index.html?book=prek&unit=${index + 1}`)];
    let cursor = 0;
    const failures = [];
    async function worker() {
      while (cursor < targets.length) {
        const target = targets[cursor];
        cursor += 1;
        const response = await fetch(`http://127.0.0.1:${port}/${target}`);
        if (response.status !== 200) failures.push(`${response.status} ${target}`);
        const bytes = await response.arrayBuffer();
        if (bytes.byteLength < 200) failures.push(`short ${target}`);
      }
    }
    await Promise.all(Array.from({ length: 12 }, worker));
    assert.deepEqual(failures, []);
  } finally {
    await new Promise((resolve) => server.close(resolve));
  }
});
