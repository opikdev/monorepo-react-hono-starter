# 001. Serve both apps from one address

- **Status**: accepted
- **Context**: The web app needs the API. On separate addresses, that takes cross-origin settings, cookies that some browsers block, and two deployments to keep in step.
- **Decision**: One server answers both. The API's paths start with `/api/`, and every other path gets the built web app from `apps/web/dist`. In development, Vite serves the web app and passes `/api/` to the API.
- **Consequences**:
  - One image, one deployment, and one version of both apps.
  - Login uses a cookie that scripts can't read, with no cross-origin settings.
  - The Node server also sends the static files. They're small, compressed ahead of time, and cached for good, so a CDN in front is optional.
  - To host the web app somewhere else, set `SERVE_WEB=false` and have that host pass `/api/` to the API.
