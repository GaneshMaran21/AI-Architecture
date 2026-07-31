# Enterprise AI Architectures — Interactive Showcase

Premium interactive demo of four enterprise AI architectures for client presentations.

## Stack

- Next.js 15 (App Router) + React 19 + TypeScript
- Tailwind CSS 4
- Framer Motion
- Zustand
- Lucide Icons
- Radix UI primitives

## Getting Started

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Routes

| Route | Description |
|-------|-------------|
| `/` | Cinematic hero + architecture preview |
| `/architectures` | Selection cards with 3D tilt |
| `/architectures/[id]` | Interactive viewer (`mcp`, `rag`, `text-to-sql`, `hybrid`) |
| `/compare` | Expandable comparison matrix |

## Presentation Mode

Click **Present** in the navbar (or use keyboard arrows once active) to hide chrome and step through architectures for live demos.

## Scripts

- `npm run dev` — development (Turbopack)
- `npm run build` — production build
- `npm run start` — serve production build
