# Atharv Infotech - Products & Services Website

## Run locally

```bash
npm run dev
# open http://localhost:3000
```

## Features
- Products browsing: projectors, smart boards, smart panels
- Service request form (saved to `data/service-requests.json`)
- Simple JSON APIs: `GET /api/products`, `POST /api/service-requests`

## Scripts
- `npm run dev`: start with nodemon for development
- `npm start`: start production server

## Structure
- `src/server.js`: Express app and routes
- `views/`: EJS templates
- `public/`: static assets (CSS)
- `data/`: stored service requests

## Customize
- Update products in `src/server.js` products array
- Tweak styles in `public/css/styles.css`
