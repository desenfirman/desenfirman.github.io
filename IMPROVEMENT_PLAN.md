# Improvement Plan — Personal Site & CV

> Dibuat: 2026-12-14 · Status: draft · Sumber review: audit repo `desenfirman.github.io` (Gatsby 2, last commit 2020-08)

## Tujuan

Repo ini mau diposisikan ulang sebagai **personal site + CV**, dengan data CV yang
diambil dari repo private [`desenfirman/chronicle`](https://github.com/desenfirman/chronicle)
(workspace personal branding, bagian `career/`).

---

## 1. Temuan audit repo saat ini

### 🔴 Critical — stack mati & build rusak

- Gatsby 2, React 16, `node-sass` — kemungkinan besar gagal install/build di Node modern
  (node-sass tidak support Node 16+, Gatsby 2 sudah EOL).
- Deps lama dengan CVE: `axios 0.19.2` (SSRF), `lodash 4.17.20` (prototype pollution),
  `prismjs` lama.
- Upgrade in-place Gatsby 2 → 5 praktis semahal rewrite → **rebuild fresh lebih masuk akal**.

### 🟠 SEO & konfigurasi rusak

- `config.js`: `url` tanpa protokol (`desenfirman.github.io`) → canonical/og:url invalid;
  ada `url` **dan** `siteUrl` dobel, dipakai bergantian.
- `image: '/src/assets/images/dese-firmansyah.jpg'` → path ke folder `src/`, og:image broken.
- Open Graph / Twitter meta tidak ada (komponen Twitter/Facebook di-comment out di `SEO.js`).
- `gatsby-plugin-google-analytics` ada di dependencies tapi tidak diregistrasi di
  `gatsby-config.js`; gtag di-inject manual via `SEO.js` (double-tracking berpotensi).
- Google Analytics masih pakai `UA-128555718-2` — Universal Analytics sudah di-sunset
  mid-2023, **tidak ada data terkumpul sama sekali**.
- `robots.txt` tidak ada (README mengaku sudah) — sitemap.xml dihasilkan tapi tak ada yang menunjuk.
- `postsPerPage = 2` hardcoded di `gatsby-node.js` (placeholder lupa diganti).

### 🟡 Kerapian

- `.travis.yml` sisa era Jekyll (`bundle exec jekyll algolia`, Ruby 2.4) — dead config.
- Deskripsi situs masih "fresh graduate" — basi untuk 2026.
- Algolia overkill untuk 4 post (butuh admin key di build + search key di client).
- `gatsby-plugin-offline` sering bikin visitor nyangkut di cache versi lama di GitHub Pages.
- Deploy `gh-pages -b master` + copy README ke `public/` — bisa diganti GitHub Actions.

---

## 2. Sumber data CV: `desenfirman/chronicle` (private)

Repo private `chronicle` adalah workspace pengolahan riwayat kerja. Bagian relevan:

| Path | Isi | Layak publik? |
|---|---|---|
| `career/application/cv.md` | CV Data Engineer (sanitized, tanpa nama klien) — LNK 2020–sekarang, freelance 2022–26 | ✅ ya |
| `career/application/portfolio.md` | 3 case study English (trade data classification, Airflow migration, market-data BigQuery/Dataflow) | ✅ ya |
| `career/private/*` | Interview STAR stories, project index, technical-dive (ada identitas klien) | ❌ **tetap private** |
| `career/resume/*` | PDF/DOCX versi resume | ⚠️ PDF bisa di-link, isi dievaluasi dulu |

**Prinsip:** file sanitized di `career/application/` adalah satu-satunya sumber yang
boleh mengalir ke site publik. Boundary privacy-nya eksplisit.

---

## 3. Arsitektur yang diusulkan

### Data flow (single source of truth)

1. `chronicle/career/application/` tetap master CV + portfolio.
2. Site punya script sync: `npm run sync:cv` → narik `cv.md` + `portfolio.md` dari
   chronicle via `gh api` (gh CLI sudah login) → copy ke `src/content/` di site repo.
3. Site build dari copy, **bukan submodule** — chronicle private, GitHub Actions di
   public repo tidak bisa menariknya tanpa PAT, dan sync manual membuat publikasi
   tetap butuh persetujuan eksplisit (sesuai aturan chronicle).

### Stack: Astro (rekomendasi)

- Site konten + CV: markdown native via content collections, nol JS runtime default.
- Build cepat, deploy GitHub Actions → Pages langsung dari branch utama.
- Alternatif: Next.js (kalau mau banyak interaktivitas React), atau upgrade Gatsby 5 (banyak kerja).

### Struktur site

- `/` — hero singkat: Data Engineer + 1–2 line summary dari cv.md
- `/cv` — render CV dari synced markdown (pengalaman, skill) + tombol download PDF
- `/work` — 3 case study dari portfolio.md
- `/blog` — opsional: migrasi 4 post lama (2018–2020) atau start fresh

---

## 4. Roadmap

### Fase 0 — keputusan (belum dieksekusi)

- [ ] Pilih stack (Astro / Next.js / Gatsby 5)
- [ ] Konten lama: migrasi blog post saja / start fresh / migrasi semua
- [ ] Kontak publik: email lnk.co.id / gmail / link-only (GitHub + LinkedIn)
- [ ] Evaluasi apakah `career/application/*` aman dipublikasi (approval Dese)

### Fase 1 — rebuild site baru

- [ ] Scaffold Astro di repo ini (atau replace isi repo)
- [ ] Script `sync:cv` (gh api → `src/content/`)
- [ ] Halaman: home, /cv, /work (+ /blog sesuai keputusan)
- [ ] SEO benar: canonical URL + protokol, og/twitter meta, robots.txt, sitemap
- [ ] GA4 (`G-...`) atau tanpa analytics — pilih satu cara tracking

### Fase 2 — deploy & housekeeping

- [ ] GitHub Actions workflow → Pages, dari branch utama
- [ ] Hapus sisa era lama: `.travis.yml`, konfigurasi Algolia jika tak dipakai,
      `gatsby-plugin-offline`, gtag manual di `SEO.js`
- [ ] Update README (hapus checklist usang, dokumentasikan alur sync chronicle → site)

---

## 5. Catatan keamanan

- `career/private/*` (identitas klien, detail pekerjaan) **tidak boleh** masuk site
  publik maupun commit ke repo publik.
- Script sync hanya menarik path tertentu (`career/application/*`), bukan seluruh repo.
- Per `README` chronicle: "Publication or submission requires Dese's approval" —
  setiap update konten CV di site butuh konfirmasi manual (sync dijalankan manual).
