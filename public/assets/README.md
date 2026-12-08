# Enamel Dental Studio — Static Media & 3D Asset Directory

All static media assets are organized cleanly under `/assets/` for immutable Cloudflare CDN edge caching (`Cache-Control: public, max-age=31536000, immutable`).

## Directory Tree
- `/assets/images/` — Clinic interior, treatment photography, and 3D poster fallbacks (keep explicit `width` & `height` attributes on `<img>` tags to guarantee `CLS = 0`).
- `/assets/3d/` — Lightweight `.glb` / `.gltf` 3D dental models (`tooth-enamel-anatomy.glb`, `dental-implant-assembly.glb`, `operatory-chair-preview.glb`).
- `/assets/icons/` — `favicon.ico`, `favicon.svg`, `apple-touch-icon.svg`, and `clinic-logo.svg`.
- `/assets/fonts/` — Drop-in folder for self-hosted `Cormorant Garamond` and `Manrope` WOFF2 subsets (`fonts.css`).

## Drop-In Replacement Guide
1. **Clinic Photography**: Replace files in `/public/assets/images/` with compressed WebP/AVIF clinic photos keeping the exact filenames (or update `src/data/clinicData.ts`), preserving aspect ratios (`16:9` hero, `4:3` showcase cards).
2. **Draco / Meshopt 3D Models**: Export custom intraoral scans or implant assemblies from Blender as `.glb` (< 500 KB, < 25k tris, Draco-compressed) and drop them into `/public/assets/3d/` matching the filenames above.
3. **Edge Performance Note**: Warm HTML/CSS edge cache hits on Cloudflare Pages target ~0.2s (200 ms). The 3D WebGL viewer and `.glb` downloads are strictly lazy-loaded via `IntersectionObserver` + explicit user interaction so initial LCP and mobile Slow 4G connections render immediately.
