# CampusFlow Vue Frontend Shell

CampusFlow Vue frontend shell. The current integration uses the real backend authentication flow, while course catalog, enrollment, wishlist, professor, and staff feature data still use `src/data/mockData.js`.

## Run

```bash
npm install
npm run dev
```

Required servers:

```text
Spring Boot backend: http://localhost:8080
Vue dev server: http://localhost:5173
```

The frontend calls `/api/v1/...`; Vite proxies `/api` to `http://localhost:8080`.

## Environment

```text
VITE_API_BASE_URL=/api/v1
```

## Authentication

Backend auth APIs:

```text
GET  /api/v1/csrf
POST /api/v1/auth/login
POST /api/v1/auth/reissue
POST /api/v1/auth/logout
GET  /api/v1/members/me
```

Authentication uses HttpOnly cookies for access and refresh tokens. The frontend does not read or store those token values. Unsafe requests include the CSRF token from the `XSRF-TOKEN` cookie in the `X-XSRF-TOKEN` header.

`XSRF-TOKEN` must be readable from the frontend route after `GET /api/v1/csrf`. If the cookie appears in the browser Application tab but is not available through `document.cookie`, check the backend cookie settings:

```text
Name: XSRF-TOKEN
HttpOnly: false
Path: /
SameSite: Lax
```

If `Path` is `/api` or `/api/v1`, pages such as `/login` and `/student` may not be able to read the token.

Login requires STUDENT / PROFESSOR / STAFF accounts in the backend DB. The old frontend mock accounts are no longer used for real login.

Role routing:

```text
STUDENT   -> /student
PROFESSOR -> /professor
STAFF     -> /staff
```

## Build

```bash
npm run build
```

## Notes

- Mock screen data is intentionally kept for non-auth features.
- AccessToken and RefreshToken must not be saved to `localStorage` or `sessionStorage`.
- Refreshing the browser restores the user through `GET /api/v1/members/me`.
