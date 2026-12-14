---
title: From Jekyll to GatsbyJS - Sebuah Review Singkat
date: '2019-12-02'
tags:
  - review
  - jekyll
  - gatsbyjs
---

Jujur saja, dulu punya rencana untuk migrasi dari Jekyll ke _framework static web generator_ yang lain. Alasannya? ya karena emang iseng ingin mencoba hal baru (hehe). Tapi gak jadi-jadi karena awalnya mengira bahwa [Github Pages](https://pages.github.com) hanya dapat menerima konten dari Jekyll. Waktu mencoba cari tahu info di salah satu komunitas _dev_, ternyata Github Pages dapat menerima konten selain dari Jekyll. Setelah tahu itu, kemudian nyari-nyari _static web generator_ yang lain. Dan akhirnya, berjumpalah saya dengan GatsbyJS.

![Bukan, yang jelas bukan Gatsby yang ini wkwk](https://i.imgur.com/Gkt2mxW.png)

GatsbyJS ini adalah framework turunan ReactJS yang memang dikhususkan sebagai _static web generator_. Jika Jekyll menggunakan Ruby on Rails sebagai _base language_ untuk _compiling_ _page_-nya, maka Gatsby menggunakan bahasa Node JS untuk melakukan _compiling_ halaman per halaman. Karena turunan langsung dari React, maka Gatsby juga secara tidak langsung memanfaatkan teknologi _progressive web apps_-nya milik ReactJS. Kapan lagi cuy? punya blog dengan rasa _progressive web apps_, wkwk.

![Nah, ini Gatsby yang bener](https://i.imgur.com/4MYxzK7.png)

```toc

```

## Motivasi

Penulis sebenarnya juga kurang begitu mencoba mengamati dan menganalisis secara detail bagaimana perbandingan performa antara GatsbyJS dan Jekyll. Secara fungsional, keduanya sama-sama _static-web generator_ yang berarti web bisa berjalan dan mengambil data tanpa perlu melakukan koneksi ke _database server_. Pengguna cuma tinggal _deploy_, proses _compile_ dilakukan dan kemudian data halaman untuk masing-masing _post_ akan disimpan di layanan _web-hosting_ berbasis _storage_ (dalam hal ini GitHub Pages). Namun ada beberapa dugaan yang menjadi motivasi awal kenapa melakukan migrasi dari Jekyll ke GatsbyJS.

Salah satu alasannya yakni Gatsby JS ini turunan dari ReactJS dan harapannya dengan melakukan migrasi ke _framework_ yang berbasis JavaScript ini, _blog_ yang dihosting dapat secara dinamis berpindah dari halaman ke halaman dalam satu alamat (kebetulan setelah dicoba memang performa navigasinya jauh lebih mendingan dibanding menggunakan Jekyll, hehe).

Alasan yang selanjutnya yaitu _trend framework_ JavaScript (terutama React JS) mengalami peningkatan pengguna dibanding _framework_ yang lain. Otomatis, pengguna yang makin banyak == banyaknya juga _library_ yang mendukung framework React JS ini == fleksibilitas untuk mengembangkan web ini juga semakin bertambah.

## First things first

> I have no idea what I should do

Ya begitulah yang ada di pikiran saya waktu akan melakukan migrasi ke GatsbyJS. Jujur, saya tidak punya latar belakang menggunakan _framework_ berjenis JavaScript (terutama ReactJS). Namun, saya mencoba untuk memahami bagaimana struktur dan teknik pengembangan web menggunakan GatsbyJS ini dengan menggunakan _template_ yang sudah ada. Pilihan jatuh di salah satu _starter_ bernama [gatsby-starter-prologue](https://github.com/anubhavsrivastava/gatsby-starter-prologue).

![gatsby-starter-prologue: sangat beda sekali dengan web ini, wkwk](https://www.gatsbyjs.org/static/97a842a5083dff756f4b0f7d2bfaea2c/7b604/924eddb2c97546a79fec05bea8576b65.png)

Berkat template ini, saya banyak memahami istilah-istilah mulai dari _Component_, _State_, _React Lifecycle_ serta bagaimana cara mengorganisir tiap _React Component_ pada sebuah _project_. Dan mungkin inilah yang paling saya suka dari web yang berbasis ReactJS. Sebuah web dipecah menjadi beberapa komponen dan tiap komponen web memiliki direktori yang berbeda. Selain itu juga tiap komponen juga dapat langsung diaplikasikan sebuah _styling_ (contohnya di component _Sidebar_ ini misalnya). _Technically, better maintainability._

![Yep, better maintainability](https://i.imgur.com/kBScXEn.png)

Berikut ini adalah struktur umum _static web_ berbasis GatsbyJS yang diambil dari _official default starter_ khusus untuk _blog_ ([gatbsy-starter-blog](https://www.gatsbyjs.org/starters/gatsbyjs/gatsby-starter-blog/)).

```text
your-gatsby-project-name/
|
└───content/
|   └───blog/         # tempat meletakkan konten blog
|   |   |   DD-MM-YY-Example-Post.md
|   |   |   ......-.md
|   |
|   └───assets/       # asset dari konten blog
|       |   ...-.jpg
|       |   ...
|
└───src/
|   └───components/   # tempat meletakkan pecahan komponen web
|   |   |   header.js
|   |   |   image.js
|   |   |    ...-.js
|   |
|   └───pages/        # tempat khusus untuk halaman web yang ada
|   |   |   404.js
|   |   |   about-us.js
|   |   |   ...-.js
|   |
|   └───templates/    # template untuk membuat halaman
|   |   |   blog-post.js
|   |   |   blog-list.js
|   |   |   ...-.js
|   |
|   └─────utils/      # tempat meletakkan utilitas simpel yang mungkin membantu
|       |   typography.js
|       |   ...-.js
|
|   gatsby-browser.js # interface yang digunakan untuk komunikasi antara gatsby ke client browser
|   gatsby-config.js  # konfigurasi utama gatsby dan tempat mendefinisikan package gatsby yang akan digunakan
|   gatsby-node.js    # kode yang dijalankan pertama kali setiap proses building dilakukan
|   gatsby-ssr.js     # kode untuk implementasi server-side rendering
|   package.json      # konfigurasi project berbasis npm
|   README.md
```

## Bagaimana halaman per post ditampilkan?

Jika pada Jekyll tiap halaman post akan di-_render_ sesuai dengan _layout_ yang sudah ditentukan dalam _format_ YAML yang didefinisikan pada baris paling atas di _file_ _Markdown_, maka pada GatsbyJS terdapat perbedaan dalam proses pembuatan halamannya.

Pada GatsbyJS, tiap halaman akan dibuat _in programmatic ways_ — begitulah jika merujuk ke dokumentasi GatsbyJS — pada sebuah _file_ yang bernama `gatsby-node.js`. Dalam pembuatan halaman, diperlukan sebuah _template_ yang dibuat dalam bentuk JSX Component. Selain itu juga, data _Markdown_ dari sebuah post hanya dapat diakses menggunakan GraphQL, bahasa _query_ utama dari GatsbyJS. Namun GraphQL disini hanya bersifat sebagai representasi data yang ada di project Gatsby mulai dari _blog_ _post_, gambar dan _file_-_file_ lainnya. Bukan sebagai koneksi ke sebuah mesin database.

Secara garis besar, untuk membuat halaman untuk masing-masing _post_ dapat dilakukan dengan langkah-langkah berikut:

1. Membuat halaman template khusus untuk **masing-masing post**.
2. Membuat halaman template khusus untuk **daftar postingan** (sebagai _index_ postingan tentunya).
3. Melakukan **akses data** postingan ke local GraphQL (sebagai _slug_ atau alamat masing-masing _post_).

   ```javascript
   // File: src/gatsby-node.js
   exports.createPages = async ({ graphql, actions }) => {
   const { createPage } = actions
   return await graphql(
     `
       {
         allMarkdownRemark(
           sort: { fields: [frontmatter___date], order: DESC }
           limit: 1000
         ) {
           edges {
             node {
               fields {
                 slug
               }
               frontmatter {
                 title
                 tags
               }
             }
           }
             group(field: frontmatter___tags) {
               fieldValue
               totalCount
             }
         }
       }
     `
   ).then(result => {
     if (result.errors) {
       throw result.errors
     }

     // Create blog posts pages.
     const posts = result.data.allMarkdownRemark.edges
     createPostPages(createPage, posts, 2)
   }
   ```

4. Lakukan perulangan untuk tiap data postingan dan buat masing-masing halaman dengan perulangan tersebut menggunakan fungsi `createPage` pada _file_ `gatbsy-node.js`.

   ```javascript
   // File: src/gatsby-node.js
   function createPostPages(createPage, posts, postsPerPage) {
     // Create blog post pages
     // template untuk konten dari post
     const blogPost = path.resolve(`./src/templates/blog-post.js`);
     posts.forEach((post, index) => {
       const previous =
         index === posts.length - 1 ? null : posts[index + 1].node;
       const next = index === 0 ? null : posts[index - 1].node;

       createPage({
         path: post.node.fields.slug,
         component: blogPost,
         context: {
           slug: post.node.fields.slug,
           previous,
           next,
           blog_prefix_page,
         },
       });
     });

     // Create blog post list pages
     const numPages = Math.ceil(posts.length / postsPerPage);
     Array.from({ length: numPages }).forEach((_, i) => {
       createPage({
         path:
           i === 0 ? blog_prefix_page + `/` : blog_prefix_page + `/${i + 1}`,
         // template untuk membuat page list dari post
         component: path.resolve(`./src/templates/blog-list.js`),
         context: {
           limit: postsPerPage,
           skip: i * postsPerPage,
           numPages,
           currentPage: i + 1,
           prefix_page: blog_prefix_page,
         },
       });
     });
   }
   ```

## Basic GraphQL queries

Pada section sebelumnya, sempat disinggung mengenai akses data ke sebuah local GraphQL. Namun, akses data tersebut hanya sebatas proses memetakan alamat untuk masing-masing file _Markdown_. Selanjutnya, data alamat _Markdown_ — atau disebut sebagai _slug_ akan menjadi pemicu awal untuk mengakses data konten dari masing-masing _Markdown_, baik itu untuk file `blog-list.js` (daftar postingan) maupun `blog-post.js` (konten dari blog itu sendiri). Normalnya, sebuah _template_ minimal terdapat _syntax_ berikut untuk mengakses data pada GraphQL.

```javascript
// File: src/templates/blog-post.js
export const pageQuery = graphql`
  query BlogPostBySlug($slug: String!) {
    site {
      siteMetadata {
        title
        disqusShortname
      }
    }
    markdownRemark(fields: { slug: { eq: $slug } }) {
      id
      excerpt(pruneLength: 160)
      html
      frontmatter {
        title
        date(formatString: "DD MMMM YYYY")
        tags
      }
      fields {
        slug
        readingTime {
          text
        }
      }
    }
  }
`;
```

Ketika _syntax_ GraphQL diatas telah didefinisikan di sebuah _template_ JSX. Kalian dapat mengakses hasil dari _query_ tersebut dalam bentuk _object_ JavaScript dengan perintah berikut:

```javascript
const post = this.props.data.markdownRemark;
```

Data yang telah disimpan di variabel JS dapat langsung ditampilkan pada _method_ `render()` atau juga dapat diolah terlebih dahulu sebelum ditampilkan.

Untuk lengkapnya kalian dapat mengunjungi tautan berikut:

> [Programmatically create pages from data | Gatsby JS](https://www.gatsbyjs.org/tutorial/part-seven/)

## Deployment

Secara _default_, GatsbyJS telah menyediakan beberapa _task script_ yang sudah didefinisikan pada _file_ `package.json` — tempat konfigurasi dari _project_ berbasis NPM. Beberapa diantaranya yaitu:

1. develop: `gatsby develop`
2. build: `npm run clean && gatsby build`
3. serve: `gatsby serve`
4. clean: `rimraf .cache public`
5. format: `prettier --write '**/*.js'`
6. test: `echo \"Error: no test specified\" && exit 1`
7. deploy: `npm run clean && gatsby build  && gh-pages -d public -b master`

Proses _deployment_ berjalan dengan melakukan _build_ terlebih dahulu. Hasil proses _build_ tersebut akan disimpan di direktori `public` sebelum dikirim ke repository Github Pages. Namun sebelum melakukan _deployment_, ada kalanya untuk menghapus bekas _deployment_ dari Jekyll terlebih dahulu di _repository_ GitHub Pages yang terkait.

![Yang terpenting adalah pastikan branch gh-pages dan bekas deployment Jekyll pada tab Environment telah dihapus sebelum deployment GatsbyJS dilakukan](https://i.imgur.com/e64uav1.png)

Setelah proses _cleaning_ selesai, jalankan perintah _deploy_ pada _file_ `package.json` tersebut untuk memulai proses _deployment_. Direktori _public_ hasil dari _build_ tersebut akan di-_deploy_ di GitHub Pages _repository_ tepatnya pada _branch_ `master`.

> PS: Ini sepertinya ketentuan dari GitHub. Jika ingin melakukan deployment untuk _project_ berbasis selain Jekyll, maka _project_ tersebut harus di-_deploy_ di _branch_ `master`, bukan di _branch_ `gh-pages` layaknya _deployment_ menggunakan Jekyll.

Proses _deployment_ yang berhasil ditandai dengan status _active_ pada halaman _environment repository_ serta halaman _repository setting_ di Github yang menyatakan bahwa Github Pages telah ter-_publish_ di _branch_ `master`.

![Yay, deployment is active](https://i.imgur.com/zAZkIDY.png)

![Yay, site is published](https://i.imgur.com/hTmDgTx.png)

Sekian dari _post_ ini. Mungkin nanti saya juga akan _update_ secara berkala _post_ ini untuk beberapa tambahan lainnya.
