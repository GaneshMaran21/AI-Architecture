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

## Private client access

Set a dedicated, randomly generated admin password in `.env.local` for development or in the deployment's secret settings. The app requires at least 12 characters and accepts no default password. Use a randomly generated password of at least 32 characters for production. Generate one locally with `openssl rand -hex 32`.

```dotenv
SHOWCASE_ADMIN_PASSWORD=<your generated password>
MONGODB_URI=<authenticated MongoDB Atlas connection string>
```

1. Open `/admin/sign-in` and sign in with the admin password.
2. From `/admin`, issue a pass with a client label and a lifetime in minutes. The default is 30 minutes from issuance. The username and code appear when issued.
3. Send the credentials privately with the `/access` URL. A pass can be redeemed in one browser session. When the timer ends, the server rejects the session. Open tabs return to sign-in, and explicit revocation is checked every five seconds while the browser is active.
4. To let the client continue, choose **Issue replacement**. This invalidates the old pass and generates a fresh username and code. Issuance and delivery are manual.

Use a MongoDB Atlas cluster or a MongoDB replica set. The app targets the `AI-architecture` database independently of the database in the URI. Give the app's MongoDB user read/write and index creation permissions for that database, and allow the deployment to connect in Atlas Network Access. The app stores passes in `user_access`, admin sessions in `admin_sessions`, and rate limits in `sign_in_attempts`. Atlas handles persistent storage. Existing SQLite passes are not imported.

Deploy on Node.js 24 with HTTPS. Set both values as server-side secrets and keep them out of version control. The app checks expiry on every session request. Expired passes stay in the dashboard until deleted. MongoDB TTL indexes clean up expired admin sessions and rate-limit counters.

Admin and viewer sessions use separate cookies. You can keep the admin dashboard open in one tab and test a client pass in another. The client watermark stays visible in presentation mode. Viewers can still capture or reproduce content they have already seen. Keep proprietary material out of the demo itself.

Visitors can choose **Request credentials** on `/access`. Requests appear under **Credential requests** in the admin dashboard and are stored in `credential_requests`. Admins issue passes separately. Optional Email and WhatsApp links open a prefilled message for the visitor to send.
