# Ashkan Cinema API – Phase 10

Development backend for account registration, login, profile updates and role-protected admin user management.

## Requirements
- Node.js 22.13+
- npm

## Setup (Windows PowerShell or CMD)
```bash
cd server
npm install
copy .env.example .env
```
Edit `.env` and set a unique `JWT_SECRET` (at least 32 characters). For an initial admin, set `BOOTSTRAP_ADMIN_EMAIL` and a strong `BOOTSTRAP_ADMIN_PASSWORD` (at least 12 characters). Keep `.env` private.

Start:
```bash
npm run dev
```
Health check:
`http://localhost:4000/api/health`

## Mobile connection
Edit `src/config/api.ts` in the app and replace `192.168.1.100` with the Windows PC's LAN IPv4 address from `ipconfig`. MEmu and the PC must be able to reach each other. Allow inbound TCP port 4000 in Windows Firewall for the private network. Do not use `localhost` from inside Android.

## Endpoints
- `GET /api/health`
- `POST /api/auth/register` `{name,email,password}`
- `POST /api/auth/login` `{email,password}`
- `GET /api/auth/me` (Bearer token)
- `PATCH /api/auth/profile` `{name}` (Bearer token)
- `GET /api/admin/users` (admin Bearer token)
- `PATCH /api/admin/users/:id/role` `{role}` (admin Bearer token)
- `GET /api/reviews?contentType=movie|series&contentId=...` (public)
- `POST /api/reviews` `{contentType,contentId,rating,comment}` (Bearer token)
- `PATCH /api/reviews/:id` `{rating,comment}` (author/admin)
- `DELETE /api/reviews/:id` (author/admin)
- `GET /api/admin/reviews` (admin)
- `DELETE /api/admin/reviews/:id` (admin)

## Security and production notes
- Passwords are hashed with bcrypt (12 rounds); plaintext passwords are never stored.
- JWTs are signed and checked with issuer/audience; authentication endpoints are rate-limited.
- Admin endpoints enforce server-side role checks.
- This starter uses a local JSON database for easy Windows development. It is not suitable for production/high concurrency or multi-instance hosting. Before public launch, migrate to PostgreSQL, add backups, email verification, password reset, audit logging, HTTPS/reverse proxy and operational monitoring.
- Never commit `.env` or expose bootstrap admin credentials.


## Social endpoints (Phase 12)
- `GET /api/social/users?q=...` (auth)
- `GET /api/social/users/:id` (auth)
- `POST|DELETE /api/social/follow/:id` (auth)
- `GET /api/social/feed` (auth)
- `GET /api/notifications` and `PATCH /api/notifications/read-all` (auth)
- `POST|DELETE /api/social/block/:id` (auth)
- `POST /api/reports` (auth)
- `POST /api/reviews/:id/like` (auth)
- `GET /api/reviews/:id/replies` (public), `POST /api/reviews/:id/replies` (auth)
- `GET /api/admin/reports`, `PATCH /api/admin/reports/:id` (admin)


## Messaging endpoints (Phase 13)
- `GET /api/messages/conversations` (auth)
- `POST /api/messages/conversations/:userId` (auth; open/create one-to-one)
- `GET /api/messages/conversations/:id` (participant auth)
- `POST /api/messages/conversations/:id` `{body}` (participant auth)
- `PATCH /api/messages/conversations/:id/read` (participant auth)


## WebSocket (Phase 14)
- اتصال: `ws://HOST:PORT/ws?token=JWT`
- رویداد `message:new`: پیام جدید در گفتگو
- رویداد `message:read`: پیام‌های فرستنده خوانده شده‌اند
- توکن فقط برای احراز هویت اتصال استفاده می‌شود؛ اتصال فقط رویدادهای مربوط به کاربر را دریافت می‌کند.


## Movie catalog provider (Phase 18)

The app can search The Movie Database (TMDB) through the backend proxy. The API credential is kept on the server and is never placed in the React Native bundle.

1. Create or obtain a TMDB API Read Access Token from your TMDB account.
2. Add `TMDB_READ_ACCESS_TOKEN=your_token` to `server/.env`.
3. Restart the API with `npm run dev`.
4. Ensure `src/config/api.ts` points to the Windows PC LAN address reachable from MEmu.

New public endpoints (rate-limited):
- `GET /api/catalog/search?query=...&type=movie&page=1`
- `GET /api/catalog/movie/:id`

The mobile search screen shows online movie matches alongside the local catalog. Opening an online result loads its overview, release date, runtime, rating, genres, production countries/languages, director, cast, selected crew, production companies, poster/backdrop and an official YouTube trailer when available.

TMDB results require an internet connection and a configured server token. If the token is missing, the local catalog remains usable and the online section displays a configuration message. Review TMDB's current attribution and usage requirements before public distribution. This integration is metadata discovery, not a movie streaming source.
