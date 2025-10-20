Angular20-app server
====================

This small Express server exposes POST /api/instagram/posts and forwards the payload to the Instagram Graph API (media creation + publish). It's intended as an example and requires valid Instagram credentials.

Setup
-----

1. Copy `.env.example` to `.env` and fill values:

   - `IG_USER_ID`: Instagram Business Account ID
   - `IG_ACCESS_TOKEN`: Long-lived token with `instagram_content_publish` permission

2. Install and run (in the `server` folder):

```powershell
cd angular20-app\server
npm install
npm run dev   # for development (requires ts-node-dev)
# or
npm run build; npm start
```

API
---

POST /api/instagram/posts

Accepts JSON payload:

```json
{
  "caption": "Hello world",
  "imageUrl": "https://example.com/photo.jpg",
  "tags": ["tag1","tag2"],
  "scheduled": false
}
```

Returns the Instagram publish response or an error object.

Security & notes
----------------
- Keep access tokens secret. Do not commit `.env`.
- This example does not implement authentication; add it for production.
- The Graph API flow requires your Instagram Business account and a connected Facebook Page. See Facebook docs for details.
