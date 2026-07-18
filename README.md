# Field & Form — eCommerce Web App

A responsive eCommerce site built with Node.js, Express, MongoDB (Mongoose), and EJS.
Covers static routing, dynamic product rendering, server-side search, pagination,
JWT-based authentication, and an "add product" flow.

This project also includes a **Books catalog**, merged in from a standalone
bookstore REST API. Books behave just like Products — their own listing page
with search/filter/pagination, a details page, and an "add book" form — and
reuse the same authentication system (see [Notes on the Books merge](#notes-on-the-books-merge) below).

## Stack

- **Server:** Node.js + Express.js
- **Database:** MongoDB via Mongoose
- **Views:** EJS templates, partials for header/nav/footer
- **Auth:** JWT stored in an httpOnly cookie, passwords hashed with bcrypt
- **Styling:** Hand-written responsive CSS (mobile-first, breakpoints at 640px / 860px / 1024px), no framework

## Folder structure

```
ecommerce-app/
├── server.js              # App entrypoint
├── config/
│   └── db.js               # Mongoose connection
├── models/
│   ├── Product.js
│   ├── Book.js              # merged in from the bookstore API
│   └── User.js
├── middleware/
│   └── auth.js             # attachUser / requireAuth / requireAdmin
├── routes/
│   ├── index.js             # GET / (featured products + featured books)
│   ├── products.js          # GET /products, /products/new, /products/:id
│   ├── books.js              # GET /books, /books/new, /books/:id
│   └── auth.js               # /login, /signup, /logout
├── views/
│   ├── partials/            # header.ejs, navbar.ejs, footer.ejs
│   ├── index.ejs
│   ├── products.ejs
│   ├── product-details.ejs
│   ├── books.ejs
│   ├── book-details.ejs
│   ├── add-book.ejs
│   ├── login.ejs
│   ├── signup.ejs
│   ├── add-product.ejs
│   └── 404.ejs
├── public/
│   ├── css/style.css
│   ├── js/main.js
│   ├── images/placeholder.svg
│   └── images/books/general.svg
├── seed/
│   ├── seedProducts.js
│   └── seedBooks.js
├── package.json
└── .env.example
```

## Setup

1. **Install dependencies** (requires internet access — this was built in a
   sandboxed environment without npm registry access, so packages were not
   pre-installed):

   ```bash
   npm install
   ```

2. **Configure environment variables**

   ```bash
   cp .env.example .env
   ```

   Then edit `.env`:
   - `MONGODB_URI` — point at a local MongoDB instance (`mongodb://127.0.0.1:27017/ecommerce`)
     or a MongoDB Atlas connection string.
   - `JWT_SECRET` — any long random string.

3. **Start MongoDB** locally (`mongod`) or use Atlas.

4. **Seed sample data**

   ```bash
   npm run seed          # both products and books
   npm run seed:products # just products
   npm run seed:books    # just books
   ```

   `seed:products` clears the `products` collection and inserts 12 sample
   items across categories (outerwear, knitwear, bottoms, footwear, shirts,
   accessories). `seed:books` clears the `books` collection and inserts 5
   sample books.

5. **Run the server**

   ```bash
   npm run dev     # nodemon, auto-restarts on change
   # or
   npm start
   ```

   Visit `http://localhost:3000`.

## Routes

| Method | Path            | Description                                      | Auth required |
|--------|-----------------|---------------------------------------------------|----------------|
| GET    | `/`             | Home page, featured products                      | No             |
| GET    | `/products`     | Product listing — supports `?q=`, `?category=`, `?page=` | No       |
| GET    | `/products/new` | Add product form                                   | Yes            |
| POST   | `/products/new` | Create a product                                   | Yes            |
| GET    | `/products/:id` | Product details page                               | No             |
| GET    | `/books`        | Book listing — supports `?q=`, `?author=`, `?page=` | No       |
| GET    | `/books/new`    | Add book form                                      | Yes            |
| POST   | `/books/new`    | Create a book                                      | Yes            |
| GET    | `/books/:id`    | Book details page                                  | No             |
| GET    | `/signup`       | Signup form                                        | No             |
| POST   | `/signup`       | Create account, logs in on success                 | No             |
| GET    | `/login`        | Login form                                         | No             |
| POST   | `/login`        | Authenticate, sets JWT cookie                       | No             |
| POST   | `/logout`       | Clears the auth cookie                              | Yes (implicit) |

## Search & pagination

`/products` accepts:
- `q` — case-insensitive match against product `name` and `category`
- `category` — exact category filter (chip/pill navigation)
- `page` — 1-indexed page number, 9 products per page (`PAGE_SIZE` in `routes/products.js`)

## Authentication

- Passwords are hashed with bcrypt before saving (`models/User.js` pre-save hook).
- On login/signup, a JWT is signed with `JWT_SECRET` and set as an `httpOnly`,
  `sameSite=lax` cookie — not readable by client-side JS, which mitigates XSS
  token theft.
- `middleware/auth.js` exposes:
  - `attachUser` — runs on every request, makes `currentUser` available to all EJS views
  - `requireAuth` — redirects to `/login?redirect=...` if not logged in
  - `requireAdmin` — same, plus checks `role === 'admin'` (schema supports
    `customer` / `admin` roles; promote a user's `role` field directly in
    MongoDB to test admin-only behavior)
- `/products/new` (add product) is currently gated with `requireAuth`. Swap in
  `requireAdmin` if you want only admins to add products rather than any
  logged-in user.

## Responsive design

- Mobile-first CSS with a hamburger menu that toggles a full-width mobile nav
  below 860px (`public/css/style.css`, `public/js/main.js`).
- Product grid: 2 columns on mobile, 3 columns ≥640px, 4 columns ≥1024px.
- Product details page stacks image above content on mobile, side-by-side ≥860px.

## Notes / things to double check before going live

- This was built in a network-isolated sandbox, so `npm install` and a live
  MongoDB connection were **not** exercised end-to-end here — do a full local
  run-through before deploying.
- `JWT_SECRET` in `.env.example` is a placeholder — generate a real random
  value for any real deployment.
- Add-to-cart is currently a UI stub (the button on the details page has no
  backend cart logic yet) — the spec didn't ask for a cart/checkout flow, but
  it's a natural next step if you want one.
- File uploads for product images aren't wired up (the add-product form takes
  an image URL); `multer` is included in `package.json` if you want to add
  local file uploads.

## Product imagery

Every seeded product now uses a real image instead of a blank placeholder —
a small set of custom line-art illustrations in `public/images/products/`
(one per category: outerwear, knitwear, bottoms, footwear, shirts,
accessories), plus a hero illustration at `public/images/hero.svg`. They're
hand-drawn SVGs in the site's own palette rather than hotlinked stock photos,
so they render instantly, never break, and carry no licensing questions.
`models/Product.js` still falls back to `public/images/placeholder.svg` (a
plain "no image" graphic) only if a product is added without any image at
all — that's an intentional fallback for the add-product form, not something
you'll see in the seeded data.

Swap in real product photography any time by pointing a product's `image`
field at a URL or a file you drop into `public/images/` — nothing else needs
to change.

## Notes on the Books merge

This app started as two separate projects: this eCommerce site, and a
standalone `bookstore-api` (Express + Mongoose, JSON-only, no auth, no UI).
The bookstore's `Book` model and its create/list/detail behavior have been
folded in as a first-class catalog — same treatment as Products:

- **`models/Book.js`** keeps the bookstore's core fields (`title`, `author`,
  `price`, `isbn`, `publishedDate`) and adds `image`, `description`, `stock`,
  and `featured` so it can use the same product-card UI, homepage "featured"
  section, and add/detail page layouts as Products.
- **`routes/books.js`** mirrors `routes/products.js`: search (`q`) across
  title/author, an `author` pill filter (bookstore's equivalent of category),
  pagination, a `requireAuth`-gated add form, and a details page with
  "more by this author" recommendations.
- **Single shared `User` model.** The original bookstore API had its own
  password-less `User` model (just `name`/`email`, used only so a book could
  reference "who added it"). That's been dropped in favor of this app's real
  `User` model (JWT auth, hashed passwords, roles). `Book.addedBy` now
  references the same `users` collection as everything else, and is
  automatically set from `req.user` when a logged-in user adds a book — there's
  no more separate `POST /users` endpoint for creating bare-bones user records.
- **What was left behind.** The bookstore's own `app.js`, `config/db.js`,
  `userController.js`/`userRoutes.js`, and its `.env`/`MONGO_URI` variable
  were not carried over — this app's `server.js`, `config/db.js`, and
  `MONGODB_URI` are now the only ones in play. If you need the original
  standalone bookstore behavior (e.g. `GET /users/:id/books`), it's still in
  `bookstore-api.zip` for reference, but nothing here depends on it.
- **Validation** for books reuses `express-validator`, which was already a
  dependency of the eCommerce app, so no new packages were needed.
