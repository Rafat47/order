# 📦 Order Viewer

A minimal, dark-mode admin panel to view MongoDB orders — built for Netlify free tier.

## Stack
- **Frontend**: React + Tailwind (Vite)
- **Backend**: Netlify Functions (serverless Node.js)
- **DB**: MongoDB via official driver

---

## 🚀 Deploy to Netlify (Free)

> **Important:** Because this project uses Netlify Functions (`netlify/functions/orders.js`), deploy via **Git** or **Netlify CLI** (`npx netlify deploy --prod --build`) rather than static drag-and-drop, so Netlify builds and bundles the serverless API function.

### Option A — Deploy via GitHub (Recommended)
1. Push to GitHub:
   ```bash
   git init
   git add .
   git commit -m "init"
   git remote add origin https://github.com/YOUR_USERNAME/order-viewer.git
   git push -u origin main
   ```
2. Go to [netlify.com](https://netlify.com) → **Add new site** → **Import from Git** and choose your GitHub repo.
3. Build settings are auto-detected from `netlify.toml` (`npm run build`, publish `dist`, functions `netlify/functions`).
4. In Netlify Dashboard → **Site configuration → Environment variables**, add:

| Key | Value |
|-----|-------|
| `MONGODB_URI` | `mongodb+srv://user:pass@cluster.mongodb.net/` |
| `MONGODB_DB` | `hairsurokkha` *(your DB name)* |
| `ADMIN_USERNAME` | `admin` |
| `ADMIN_PASSWORD` | `your-secure-password` |

5. Trigger deploy (or **Clear cache and deploy site**).

### Option B — Deploy via Netlify CLI
```bash
npm install
npx netlify login
npx netlify init
# Set environment variables in Netlify Dashboard (or `npx netlify env:import .env`)
npx netlify deploy --prod --build
```

---

## 🔧 Local Development

```bash
# Install dependencies (includes frontend + mongodb for Netlify Functions)
npm install

# Copy env file
cp .env.example .env
# → Fill in your values in .env

# Run with Netlify CLI (runs both frontend + functions)
npx netlify dev
```

---

## 📁 Project Structure

```
order-viewer/
├── netlify/
│   └── functions/
│       └── orders.js        ← Serverless API: auth + MongoDB fetch
├── src/
│   ├── components/
│   │   └── OrderCard.jsx    ← Expandable order detail card
│   ├── pages/
│   │   ├── LoginPage.jsx    ← Auth form
│   │   └── OrdersPage.jsx   ← Orders list + search
│   ├── App.jsx              ← State management
│   ├── main.jsx
│   └── index.css
├── index.html
├── netlify.toml             ← Netlify build + redirect config
├── package.json             ← Root dependencies (frontend + mongodb)
├── vite.config.js
├── tailwind.config.js
└── .env.example
```
