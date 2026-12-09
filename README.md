# Koknat Me: Konkan Real Estate & Plots

Website and admin panel for Konkan plots, orchards and homes. Built with Node.js (Express), Three.js and GSAP.

- Public site: 3D Konkan sunset hero, live listings with filters, property pages, 3-step site-visit booking, gated brochure downloads, WhatsApp everywhere.
- Admin at `/admin`: add or edit properties, upload photos (drag to reorder) and brochure PDFs, manage enquiries and visits, export CSV, set the WhatsApp number.

## Run locally
```
npm install
cp .env.example .env    # edit values
npm run dev             # http://localhost:3000, admin at /admin (dev login admin / admin123)
```

## Deploy on Render
1. Create a free MongoDB Atlas cluster. Under Network Access allow `0.0.0.0/0`, then copy the connection string.
2. On Render: **New → Blueprint**, pick this repo (it reads `render.yaml`).
3. Fill in the environment variables:
   - `ADMIN_USERNAME`, `ADMIN_PASSWORD`: your admin login (use a strong password)
   - `MONGODB_URI`: the Atlas connection string. **Required**: without it, uploads and enquiries are lost whenever Render restarts the service.
   - `WHATSAPP_NUMBER`: e.g. `919876543210` (you can also change it later in /admin)
   - `SITE_URL`: e.g. `https://koknat-me.onrender.com`
4. Deploy, open `/admin`, log in, replace the demo listings with real ones.

The free Render plan sleeps after 15 minutes idle, so the first visit afterwards takes about 30 seconds. Use a paid plan for an always-on site.
