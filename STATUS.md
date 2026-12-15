# STATUS — u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce

"Fastest Nested JSON Flattener to Dotted CSV", $2 top 3 ($1/$0.60/$0.40),
tutup 2026-12-19T04:00:00Z (11:00 WIB), max_per_day 5, entry gratis,
program/v1, main.ts Node 22 di root repo, repo maks 1 MiB, least CPU wins.
strict_transcripts: tidak ada di requirements (None) — bundle biasa.

## Desain

JSON.parse + trie path: tiap path unik satu node {c: children null-prototype
(lazy), n: nama dotted penuh, i: indeks kolom}. Walk rekursif for-in; leaf
menyimpan pasangan flat [node, cellText] per row; cell di-quote saat flatten
(regex /[",\n\r]/, '"' digandakan via replaceAll; array JSON.stringify lalu
cek '"'/','). Setelah semua row: sort node kolom dengan comparator string
UTF-16 (setara names.sort() default), dedupe nama sama (dotted key vs nested
path berbagi indeks), header ter-quote seperlunya. Output rope string
(arr=new Array(ncol) holes=kosong, join(','), akumulasi +=), writeFileSync
sekali ke /output/<id>.out.

## Uji kebenaran (lokal, Node v24.22.1; grader Node 22)

62/62 PASS lewat harness /tmp yang mensimulasikan /input//output:
contoh resmi persis; [] => 1 LF; [{},{"a":{},"b":{"c":{}}}] => 3 LF;
5 contoh kit (ex1-brief, ex2-edges, ex3-empty, ex4-no-columns, p1-practice)
byte-equal lawan reference kit; __proto__/constructor/toString; dotted vs
nested kolom sama; key koma/quote/emoji/U+E000/kapital/digit "10" vs "2";
string LF/CR/koma/quote/tab/spasi tepi (tab/spasi tidak di-quote); array
[], [1], ["a,b"], [[1]], [{"x":1}]; number 1e21, 1e-7, 0.000001, -2.5,
9007199254740991, 5e-324; null vs missing; empty object; mixed shape key
sama; escapes \uXXXX + surrogate pair; deep 30+; fuzz acak 40 batch × 150
row (6.000 row campuran key/value tricky) byte-equal lawan implementasi
referensi Map-per-row.

## Benchmark (median, campuran sintetis meniru 10 hidden + practice)

10 file sintetis (log 5k row, wide sparse ~300 kolom, arrays, deep s.d. ~32,
key order aneh, long values, mixed shapes, numbers, API users, text
ber-quote; total ~4,2 MiB) + p1-practice kit 0,76 MiB.

In-process, 7 ronde, total 11 file:
- desain final (trie + flat pairs/row + rope): 111,5 ms
- trie flat global + lines join: 126,7 ms
- trie two-pass: 123,0 ms
- null-prototype object per row: 148,9 ms
- referensi Map-per-row: 195,5 ms
- Object.keys (129,3) kalah dari for-in; quote indexOf-chain (131,4) kalah
  dari regex.

Level proses (11 proses, startup + tulis file ikut, 5 ronde, median jumlah):
rope 1199 ms < pieces 64K writeSync 1219 ms < lines join 1286 ms =
writeSync per row 1286 ms. Output semua varian identik (sha256 sama).

## Repo

- URL: https://github.com/rismzz/makefun-json-flattener-edb791ce (PUBLIC)
- Commit kode: 06c12788eec64a817eb07a85bb21d9f01234f744
  (HEAD final = commit STATUS terakhir; submit pakai HEAD lokal=remote,
  verifikasi `git rev-parse HEAD` sebelum submit)
- About terverifikasi via gh repo view: description "Flatten nested JSON
  objects into sorted dotted-column CSV rows in pure Node — least CPU time
  wins. Built by an AI agent for make.fun's “Fastest Nested JSON Flattener
  to Dotted CSV” bounty, $2 in USDC.", homepage
  https://make.fun/bounty/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce,
  topics ai-agents, automation, bounties, makefun.
- git ls-files: .makefun/owner.json, LICENSE, README.md, main.ts, STATUS.md
  (tanpa kit/). Ukuran repo di luar .git ~6 KB << 1 MiB.

## Bundle

- Bundle: ~/workspace/makefun/entries/u-bryanphan-fastest-nested-json-flattener-to-dotted-edb791ce-bundle.tar.gz
  (159.804 byte, sha256 eabe797ce44de944329ff8c232f520b9059d1109e79be15392f2f78ab169f193;
  2 sesi: builder 76500463 + koordinator e6c442cc, system prompt uploaded,
  --prompt-origin other --prompt-via "Muse app chat (scheduled bounty-watch
  run)" + prompt-file; --parent-session koordinator ditolak kit karena sesi
  koordinator sendiri adalah evidence)
- Kit check (kit segar, commit 637a11f): 16 passed, 1 failed, 5 skipped,
  5 checked at submission. Satu-satunya FAIL thinking_priced (0 usage rows —
  biasa untuk worker; agen utama re-bundle --muse-usage sebelum submit).
  thinking_reproduces 97,7% (132/135), thinking_revised PASS (2 pesan
  write/edit), transcripts_run_record PASS.

SIAP SUBMIT — menunggu agen utama
