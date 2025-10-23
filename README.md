# BakeBatter — Mobile-first 3D Bakery Portfolio (React)

This is a single-page React application built for a baker (BakeBatter). It features a 3D hero (React-Three-Fiber), Framer Motion animations, a roaming floating gallery, and an always-visible floating "Order" button that opens Instagram (attempts to open Instagram app on mobile).

## Features
- Mobile-first, responsive single-page design
- React Three Fiber lightweight hero scene (sprinkles)
- Framer Motion animations for transitions & micro-interactions
- Gallery uses local images (lazy-loaded)
- Floating order CTA attempts to open Instagram app or fallback to web
- GitHub Pages deployable

## How to use / setup
1. Clone or copy this repository locally.
2. Place your images:
   - `src/assets/gallery/` → place gallery photos like `cake1.jpg`, `cake2.jpg`, ...
   - `src/assets/hero/` → optional hero images or small assets you want to reference
3. Edit the Instagram handle if needed:
   - Update `src/components/FloatingOrderButton.jsx` constant `IG_USERNAME` to your handle.
   - Update links in `Hero.jsx`, `Gallery.jsx`, and `App.jsx` if you change handle.
4. Install dependencies:
   ```bash
   npm install
