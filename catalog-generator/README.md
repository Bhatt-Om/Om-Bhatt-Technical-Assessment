# Catalog Generator

A full-stack web app for building product catalogs and exporting them as ready-to-print PDF brochures. Pick products from an inventory, choose cover/index/separator page designs (presets), name the catalog, and generate a downloadable PDF. Generated catalogs are also saved with history so they can be viewed, edited, or re-downloaded later.

## Tech Stack

**Backend**
- Node.js + Express 5
- MongoDB with Mongoose
- `pdf-lib` for PDF generation
- `sharp` for image processing
- `multer`, `axios`, `uuid`, `morgan`, `cors`

**Frontend**
- React 19 + Vite
- React Router
- Tailwind CSS 4
- Axios for API calls
- SweetAlert2 for UI alerts

## Project Structure

```
catalog-generator/
├── backend/
│   ├── data/productData.json      # Sample product dataset used for seeding
│   └── src/
│       ├── app.js                 # Express app setup, routes, static serving
│       ├── server.js              # Entry point, connects DB and starts server
│       ├── config/db.js           # MongoDB connection
│       ├── model/                 # Mongoose schemas (Product, Catalog)
│       ├── routes/                # Express routes (products, presets, catalogs)
│       ├── controllers/           # Route handlers
│       ├── services/              # Business logic (catalog build, PDF generation, presets)
│       ├── repositories/          # DB access layer
│       ├── presets/                # Preset design assets (cover, index, separator, product page)
│       ├── generated-pdfs/         # Output folder for generated catalog PDFs
│       ├── middleware/errorHandler.js
│       ├── utils/                  # ApiError, ApiResponse helpers
│       └── scripts/seedProducts.js # Script to seed MongoDB from productData.json
│
└── frontend/
    └── src/
        ├── pages/                 # ProductsPage, GeneratorPage, HistoryPage
        ├── components/            # Product cards/grid, preset picker, catalog cards, navbar
        ├── context/CatalogContext.jsx   # Global state for selected products/presets
        ├── api/                   # Axios wrappers for products, presets, catalogs
        └── routes/AppRoutes.jsx   # App routing
```

## What the App Does

1. **Products page** — browse the product inventory (image, SKU, size/category) and select the ones to include in a catalog.
2. **Generator page** — name the catalog, review selected products, and choose a design preset for each catalog section (starting brochure/cover, index page, collection separator, product page, ending brochure). Submitting generates a PDF on the backend and saves a catalog record.
3. **History page** — view previously generated catalogs, with the ability to view, edit (re-open in the generator), delete, or download the PDF.

### Backend API

| Method | Endpoint | Description |
|---|---|---|
| GET | `/api/products` | List products (paginated) |
| GET | `/api/products/:id` | Get a single product |
| GET | `/api/presets` | List available design presets per section |
| POST | `/api/catalogs` | Create a catalog and generate its PDF |
| GET | `/api/catalogs` | List catalogs (search + pagination) |
| GET | `/api/catalogs/:id` | Get a single catalog |
| PUT | `/api/catalogs/:id` | Update a catalog (regenerates PDF) |
| DELETE | `/api/catalogs/:id` | Delete a catalog |
| GET | `/api/catalogs/:id/download` | Redirect to the generated PDF |

## Setup

### Prerequisites
- Node.js (v18+ recommended)
- npm
- A MongoDB database (local or Atlas connection string)

### 1. Backend

```bash
cd backend
npm install
```

Create a `.env` file in `backend/` with:

```
PORT=5000
MONGODB_URI=your_mongodb_connection_string
BASE_URL=http://localhost:5000
```

Seed the database with the sample product data (`backend/data/productData.json`):

```bash
npm run seed
```

Start the backend:

```bash
npm run dev     # development, with nodemon
# or
npm start       # production
```

The API runs at `http://localhost:5000` by default.

### 2. Frontend

```bash
cd frontend
npm install
npm run dev
```

The frontend runs on Vite's default port (`http://localhost:5173`) and expects the backend API at `http://localhost:5000/api` (configured in `frontend/src/api/api.js` — update this if your backend runs elsewhere).

### 3. Using the App

1. Open the frontend in your browser.
2. Go to **Products**, select the products you want in the catalog.
3. Go to **Generator**, give the catalog a name, choose presets for each section, and generate.
4. Find and download the generated PDF from the **History** page.

## Notes

- The sample `productData.json` uses placeholder images from `picsum.photos`; replace with real product data as needed.
- Preset design assets (cover pages, separators, etc.) live under `backend/src/presets/` and are served statically at `/presets/...`.
- Generated PDFs are written to `backend/src/generated-pdfs/` and served statically at `/generated-pdfs/...`.
