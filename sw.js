const CACHE = "phonics-sparkle-b1-v5";

const FILES = [
  "./",
  "index.html",
  "css/app.css",
  "manifest.webmanifest",
  "favicon.svg",
  "icon-192.png",
  "icon-512.png",
  "fonts/nunito-400.woff2",
  "fonts/nunito-700.woff2",
  "fonts/nunito-800.woff2",
  "js/app.js",
  "js/assets.js",
  "js/audio.js",
  "js/books.js",
  "js/copy.js",
  "js/game.js",
  "js/icons.js",
  "js/launch.js",
  "js/recorder.js",
  "js/views.js",
  "assets/book1/book1_units.json",
  "assets/book1/art/alligator.webp",
  "assets/book1/art/ant.webp",
  "assets/book1/art/apple.webp",
  "assets/book1/art/bag.webp",
  "assets/book1/art/bee.webp",
  "assets/book1/art/box.webp",
  "assets/book1/art/bug.webp",
  "assets/book1/art/cap.webp",
  "assets/book1/art/cat.webp",
  "assets/book1/art/cup.webp",
  "assets/book1/art/dog.webp",
  "assets/book1/art/doll.webp",
  "assets/book1/art/duck.webp",
  "assets/book1/art/egg.webp",
  "assets/book1/art/elephant.webp",
  "assets/book1/art/elf.webp",
  "assets/book1/art/fan.webp",
  "assets/book1/art/fish.webp",
  "assets/book1/art/fox.webp",
  "assets/book1/art/gate.webp",
  "assets/book1/art/gift.webp",
  "assets/book1/art/goat.webp",
  "assets/book1/art/hat.webp",
  "assets/book1/art/hen.webp",
  "assets/book1/art/horse.webp",
  "assets/book1/art/igloo.webp",
  "assets/book1/art/ink.webp",
  "assets/book1/art/insect.webp",
  "assets/book1/art/jam.webp",
  "assets/book1/art/jet.webp",
  "assets/book1/art/jug.webp",
  "assets/book1/art/kangaroo.webp",
  "assets/book1/art/king.webp",
  "assets/book1/art/kite.webp",
  "assets/book1/art/leg.webp",
  "assets/book1/art/lemon.webp",
  "assets/book1/art/lion.webp",
  "assets/book1/art/monkey.webp",
  "assets/book1/art/moon.webp",
  "assets/book1/art/mouse.webp",
  "assets/book1/art/nest.webp",
  "assets/book1/art/net.webp",
  "assets/book1/art/nose.webp",
  "assets/book1/art/octopus.webp",
  "assets/book1/art/orange.webp",
  "assets/book1/art/ox.webp",
  "assets/book1/art/pen.webp",
  "assets/book1/art/pig.webp",
  "assets/book1/art/pin.webp",
  "assets/book1/art/queen.webp",
  "assets/book1/art/quiet.webp",
  "assets/book1/art/quilt.webp",
  "assets/book1/art/rabbit.webp",
  "assets/book1/art/ram.webp",
  "assets/book1/art/rat.webp",
  "assets/book1/art/seal.webp",
  "assets/book1/art/six.webp",
  "assets/book1/art/sock.webp",
  "assets/book1/art/sun.webp",
  "assets/book1/art/teddy.webp",
  "assets/book1/art/tent.webp",
  "assets/book1/art/tiger.webp",
  "assets/book1/art/umbrella.webp",
  "assets/book1/art/umpire.webp",
  "assets/book1/art/up.webp",
  "assets/book1/art/van.webp",
  "assets/book1/art/vet.webp",
  "assets/book1/art/violin.webp",
  "assets/book1/art/web.webp",
  "assets/book1/art/wig.webp",
  "assets/book1/art/window.webp",
  "assets/book1/art/yak.webp",
  "assets/book1/art/yo-yo.webp",
  "assets/book1/art/yoghurt.webp",
  "assets/book1/art/zebra.webp",
  "assets/book1/art/zip.webp",
  "assets/book1/art/zoo.webp",
  "assets/book1/audio/B1_U01_Aa_1_letter.mp3",
  "assets/book1/audio/B1_U01_Aa_2_word1.mp3",
  "assets/book1/audio/B1_U01_Aa_3_word2.mp3",
  "assets/book1/audio/B1_U01_Aa_4_word3.mp3",
  "assets/book1/audio/B1_U01_Aa_5_prompt.mp3",
  "assets/book1/audio/B1_U02_Bb_1_letter.mp3",
  "assets/book1/audio/B1_U02_Bb_2_word1.mp3",
  "assets/book1/audio/B1_U02_Bb_3_word2.mp3",
  "assets/book1/audio/B1_U02_Bb_4_word3.mp3",
  "assets/book1/audio/B1_U02_Bb_5_prompt.mp3",
  "assets/book1/audio/B1_U03_Cc_1_letter.mp3",
  "assets/book1/audio/B1_U03_Cc_2_word1.mp3",
  "assets/book1/audio/B1_U03_Cc_3_word2.mp3",
  "assets/book1/audio/B1_U03_Cc_4_word3.mp3",
  "assets/book1/audio/B1_U03_Cc_5_prompt.mp3",
  "assets/book1/audio/B1_U04_Dd_1_letter.mp3",
  "assets/book1/audio/B1_U04_Dd_2_word1.mp3",
  "assets/book1/audio/B1_U04_Dd_3_word2.mp3",
  "assets/book1/audio/B1_U04_Dd_4_word3.mp3",
  "assets/book1/audio/B1_U04_Dd_5_prompt.mp3",
  "assets/book1/audio/B1_U05_Ee_1_letter.mp3",
  "assets/book1/audio/B1_U05_Ee_2_word1.mp3",
  "assets/book1/audio/B1_U05_Ee_3_word2.mp3",
  "assets/book1/audio/B1_U05_Ee_4_word3.mp3",
  "assets/book1/audio/B1_U05_Ee_5_prompt.mp3",
  "assets/book1/audio/B1_U06_Ff_1_letter.mp3",
  "assets/book1/audio/B1_U06_Ff_2_word1.mp3",
  "assets/book1/audio/B1_U06_Ff_3_word2.mp3",
  "assets/book1/audio/B1_U06_Ff_4_word3.mp3",
  "assets/book1/audio/B1_U06_Ff_5_prompt.mp3",
  "assets/book1/audio/B1_U07_Gg_1_letter.mp3",
  "assets/book1/audio/B1_U07_Gg_2_word1.mp3",
  "assets/book1/audio/B1_U07_Gg_3_word2.mp3",
  "assets/book1/audio/B1_U07_Gg_4_word3.mp3",
  "assets/book1/audio/B1_U07_Gg_5_prompt.mp3",
  "assets/book1/audio/B1_U08_Hh_1_letter.mp3",
  "assets/book1/audio/B1_U08_Hh_2_word1.mp3",
  "assets/book1/audio/B1_U08_Hh_3_word2.mp3",
  "assets/book1/audio/B1_U08_Hh_4_word3.mp3",
  "assets/book1/audio/B1_U08_Hh_5_prompt.mp3",
  "assets/book1/audio/B1_U09_Ii_1_letter.mp3",
  "assets/book1/audio/B1_U09_Ii_2_word1.mp3",
  "assets/book1/audio/B1_U09_Ii_3_word2.mp3",
  "assets/book1/audio/B1_U09_Ii_4_word3.mp3",
  "assets/book1/audio/B1_U09_Ii_5_prompt.mp3",
  "assets/book1/audio/B1_U10_Jj_1_letter.mp3",
  "assets/book1/audio/B1_U10_Jj_2_word1.mp3",
  "assets/book1/audio/B1_U10_Jj_3_word2.mp3",
  "assets/book1/audio/B1_U10_Jj_4_word3.mp3",
  "assets/book1/audio/B1_U10_Jj_5_prompt.mp3",
  "assets/book1/audio/B1_U11_Kk_1_letter.mp3",
  "assets/book1/audio/B1_U11_Kk_2_word1.mp3",
  "assets/book1/audio/B1_U11_Kk_3_word2.mp3",
  "assets/book1/audio/B1_U11_Kk_4_word3.mp3",
  "assets/book1/audio/B1_U11_Kk_5_prompt.mp3",
  "assets/book1/audio/B1_U12_Ll_1_letter.mp3",
  "assets/book1/audio/B1_U12_Ll_2_word1.mp3",
  "assets/book1/audio/B1_U12_Ll_3_word2.mp3",
  "assets/book1/audio/B1_U12_Ll_4_word3.mp3",
  "assets/book1/audio/B1_U12_Ll_5_prompt.mp3",
  "assets/book1/audio/B1_U13_Mm_1_letter.mp3",
  "assets/book1/audio/B1_U13_Mm_2_word1.mp3",
  "assets/book1/audio/B1_U13_Mm_3_word2.mp3",
  "assets/book1/audio/B1_U13_Mm_4_word3.mp3",
  "assets/book1/audio/B1_U13_Mm_5_prompt.mp3",
  "assets/book1/audio/B1_U14_Nn_1_letter.mp3",
  "assets/book1/audio/B1_U14_Nn_2_word1.mp3",
  "assets/book1/audio/B1_U14_Nn_3_word2.mp3",
  "assets/book1/audio/B1_U14_Nn_4_word3.mp3",
  "assets/book1/audio/B1_U14_Nn_5_prompt.mp3",
  "assets/book1/audio/B1_U15_Oo_1_letter.mp3",
  "assets/book1/audio/B1_U15_Oo_2_word1.mp3",
  "assets/book1/audio/B1_U15_Oo_3_word2.mp3",
  "assets/book1/audio/B1_U15_Oo_4_word3.mp3",
  "assets/book1/audio/B1_U15_Oo_5_prompt.mp3",
  "assets/book1/audio/B1_U16_Pp_1_letter.mp3",
  "assets/book1/audio/B1_U16_Pp_2_word1.mp3",
  "assets/book1/audio/B1_U16_Pp_3_word2.mp3",
  "assets/book1/audio/B1_U16_Pp_4_word3.mp3",
  "assets/book1/audio/B1_U16_Pp_5_prompt.mp3",
  "assets/book1/audio/B1_U17_Qq_1_letter.mp3",
  "assets/book1/audio/B1_U17_Qq_2_word1.mp3",
  "assets/book1/audio/B1_U17_Qq_3_word2.mp3",
  "assets/book1/audio/B1_U17_Qq_4_word3.mp3",
  "assets/book1/audio/B1_U17_Qq_5_prompt.mp3",
  "assets/book1/audio/B1_U18_Rr_1_letter.mp3",
  "assets/book1/audio/B1_U18_Rr_2_word1.mp3",
  "assets/book1/audio/B1_U18_Rr_3_word2.mp3",
  "assets/book1/audio/B1_U18_Rr_4_word3.mp3",
  "assets/book1/audio/B1_U18_Rr_5_prompt.mp3",
  "assets/book1/audio/B1_U19_Ss_1_letter.mp3",
  "assets/book1/audio/B1_U19_Ss_2_word1.mp3",
  "assets/book1/audio/B1_U19_Ss_3_word2.mp3",
  "assets/book1/audio/B1_U19_Ss_4_word3.mp3",
  "assets/book1/audio/B1_U19_Ss_5_prompt.mp3",
  "assets/book1/audio/B1_U20_Tt_1_letter.mp3",
  "assets/book1/audio/B1_U20_Tt_2_word1.mp3",
  "assets/book1/audio/B1_U20_Tt_3_word2.mp3",
  "assets/book1/audio/B1_U20_Tt_4_word3.mp3",
  "assets/book1/audio/B1_U20_Tt_5_prompt.mp3",
  "assets/book1/audio/B1_U21_Uu_1_letter.mp3",
  "assets/book1/audio/B1_U21_Uu_2_word1.mp3",
  "assets/book1/audio/B1_U21_Uu_3_word2.mp3",
  "assets/book1/audio/B1_U21_Uu_4_word3.mp3",
  "assets/book1/audio/B1_U21_Uu_5_prompt.mp3",
  "assets/book1/audio/B1_U22_Vv_1_letter.mp3",
  "assets/book1/audio/B1_U22_Vv_2_word1.mp3",
  "assets/book1/audio/B1_U22_Vv_3_word2.mp3",
  "assets/book1/audio/B1_U22_Vv_4_word3.mp3",
  "assets/book1/audio/B1_U22_Vv_5_prompt.mp3",
  "assets/book1/audio/B1_U23_Ww_1_letter.mp3",
  "assets/book1/audio/B1_U23_Ww_2_word1.mp3",
  "assets/book1/audio/B1_U23_Ww_3_word2.mp3",
  "assets/book1/audio/B1_U23_Ww_4_word3.mp3",
  "assets/book1/audio/B1_U23_Ww_5_prompt.mp3",
  "assets/book1/audio/B1_U24_Xx_1_letter.mp3",
  "assets/book1/audio/B1_U24_Xx_2_word1.mp3",
  "assets/book1/audio/B1_U24_Xx_3_word2.mp3",
  "assets/book1/audio/B1_U24_Xx_4_word3.mp3",
  "assets/book1/audio/B1_U24_Xx_5_prompt.mp3",
  "assets/book1/audio/B1_U25_Yy_1_letter.mp3",
  "assets/book1/audio/B1_U25_Yy_2_word1.mp3",
  "assets/book1/audio/B1_U25_Yy_3_word2.mp3",
  "assets/book1/audio/B1_U25_Yy_4_word3.mp3",
  "assets/book1/audio/B1_U25_Yy_5_prompt.mp3",
  "assets/book1/audio/B1_U26_Zz_1_letter.mp3",
  "assets/book1/audio/B1_U26_Zz_2_word1.mp3",
  "assets/book1/audio/B1_U26_Zz_3_word2.mp3",
  "assets/book1/audio/B1_U26_Zz_4_word3.mp3",
  "assets/book1/audio/B1_U26_Zz_5_prompt.mp3",
  "assets/book1/audio/B1_nudge_gotit.mp3",
  "assets/book1/audio/B1_nudge_nearly.mp3",
  "assets/book1/audio/B1_welcome.mp3",
  "assets/book1/audio/game/B1_game_find_A.mp3",
  "assets/book1/audio/game/B1_game_find_B.mp3",
  "assets/book1/audio/game/B1_game_find_C.mp3",
  "assets/book1/audio/game/B1_game_find_D.mp3",
  "assets/book1/audio/game/B1_game_find_E.mp3",
  "assets/book1/audio/game/B1_game_find_F.mp3",
  "assets/book1/audio/game/B1_game_find_G.mp3",
  "assets/book1/audio/game/B1_game_find_H.mp3",
  "assets/book1/audio/game/B1_game_find_I.mp3",
  "assets/book1/audio/game/B1_game_find_J.mp3",
  "assets/book1/audio/game/B1_game_find_K.mp3",
  "assets/book1/audio/game/B1_game_find_L.mp3",
  "assets/book1/audio/game/B1_game_find_M.mp3",
  "assets/book1/audio/game/B1_game_find_N.mp3",
  "assets/book1/audio/game/B1_game_find_O.mp3",
  "assets/book1/audio/game/B1_game_find_P.mp3",
  "assets/book1/audio/game/B1_game_find_Q.mp3",
  "assets/book1/audio/game/B1_game_find_R.mp3",
  "assets/book1/audio/game/B1_game_find_S.mp3",
  "assets/book1/audio/game/B1_game_find_T.mp3",
  "assets/book1/audio/game/B1_game_find_U.mp3",
  "assets/book1/audio/game/B1_game_find_V.mp3",
  "assets/book1/audio/game/B1_game_find_W.mp3",
  "assets/book1/audio/game/B1_game_find_X.mp3",
  "assets/book1/audio/game/B1_game_find_Y.mp3",
  "assets/book1/audio/game/B1_game_find_Z.mp3"
];

self.addEventListener("install", (event) => {
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE);
      await Promise.all(
        FILES.map(async (file) => {
          const url = new URL(file, self.location).href;
          const response = await fetch(url, { cache: "reload" });
          if (!response.ok) throw new Error(String(response.status));
          await cache.put(url, response);
        }),
      );
      await self.skipWaiting();
    })(),
  );
});

self.addEventListener("activate", (event) => {
  event.waitUntil(
    (async () => {
      const keys = await caches.keys();
      await Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key)));
      await self.clients.claim();
    })(),
  );
});

function rangeFrom(request, cached) {
  const header = request.headers.get("range") || "";
  const match = /bytes=(\d+)-(\d*)/.exec(header);
  if (!match) return cached;
  return cached.arrayBuffer().then((buffer) => {
    const start = Number(match[1]);
    const end = match[2] ? Number(match[2]) : buffer.byteLength - 1;
    const slice = buffer.slice(start, end + 1);
    return new Response(slice, {
      status: 206,
      headers: {
        "Content-Type": cached.headers.get("Content-Type") || "audio/mpeg",
        "Content-Range": `bytes ${start}-${end}/${buffer.byteLength}`,
        "Content-Length": String(slice.byteLength),
        "Accept-Ranges": "bytes",
      },
    });
  });
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  if (request.method !== "GET") return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  if (request.headers.has("range")) {
    event.respondWith(
      (async () => {
        const cached = await caches.match(request, { ignoreSearch: true });
        if (!cached) return fetch(request);
        return rangeFrom(request, cached);
      })(),
    );
    return;
  }

  event.respondWith(
    (async () => {
      const cache = await caches.open(CACHE);
      const cached = await cache.match(request, { ignoreSearch: true });
      if (cached) return cached;
      try {
        const response = await fetch(request);
        if (response.ok && response.type === "basic") cache.put(request, response.clone());
        return response;
      } catch (error) {
        if (request.mode === "navigate") {
          const fallback = await cache.match(new URL("index.html", self.location).href);
          if (fallback) return fallback;
        }
        throw error;
      }
    })(),
  );
});
