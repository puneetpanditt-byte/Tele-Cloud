<div align="center">
  <img src="https://readme-typing-svg.demolab.com?font=Plus+Jakarta+Sans&weight=700&size=26&pause=1000&color=2563EB&center=true&vCenter=true&width=650&lines=TeleCloud+%E2%80%94+Google+Drive+Cloud+Storage;Open+Source+Cloudinary+Alternative;On-the-Fly+Image+CDN+%26+Auto+Backups" alt="TeleCloud Banner" />
</div>

# TeleCloud — Open Source Google Drive Cloud Storage & Media CDN

[![Live Demo](https://img.shields.io/badge/Live-telecloud.netbus.online-blue?style=for-the-badge)](https://telecloud.netbus.online)
[![GitHub](https://img.shields.io/badge/GitHub-Tele--Cloud-black?style=for-the-badge&logo=github)](https://github.com/puneetpanditt-byte/Tele-Cloud)

**TeleCloud** is a free and open-source cloud storage, media CDN, and Cloudinary alternative powered by **Google Drive API v3**, **Next.js 16**, and **Neon PostgreSQL**.

Live Website: [https://telecloud.netbus.online](https://telecloud.netbus.online)

---

## Features

- **Multi-Project Workspaces**: Create and manage isolated production projects with dedicated Google Drive folders.
- **Google Drive API v3 Integration**: OAuth 2.0 (`drive.file` scope), encrypted refresh tokens, and automatic folder sorting (`TeleCloud / <project> / images | videos | pdfs | documents | audio | archives | other`).
- **Cloudinary-Style Media Delivery & Transformations**:
  - Inline media serving (`Content-Disposition: inline`) with CDN cache headers.
  - On-the-fly image resizing, cropping, quality compression, and `webp`/`avif`/`jpeg`/`png` conversion powered by `sharp` (`?w=400&h=300&f=webp&q=80`).
  - Public & 7-day expiring shareable links with file extensions (`?token=...png`).
- **Live API Keys (`TeleCloud_...`)**: Cryptographically generated keys with SHA-256 hashing, AES-256-GCM encrypted storage, View, Edit, Rotate, and Revoke.
- **Auto Backups & Cron**: Scheduled Google Drive `/backup` JSON snapshots (`1`, `3`, `7`, or `30` days) via `/api/cron/backup`.
- **Authentication & Security**: Neon Auth (Google OAuth + Email/Password + OTP verification & password reset), server-side `AuthGuard`, rate limiting, and IDOR protection.

---

## Tech Stack

- **Framework**: Next.js 16 (App Router, Turbopack, JavaScript/JSX)
- **Styling**: Tailwind CSS v4 + Lucide React
- **Database**: Neon Serverless PostgreSQL (`@neondatabase/serverless`)
- **Auth**: Neon Auth (`@neon/auth`)
- **Image Processing**: `sharp`
- **Storage**: Google Drive API v3

---

## Local Development Setup

### 1. Clone the repository
```bash
git clone https://github.com/puneetpanditt-byte/Tele-Cloud.git
cd Tele-Cloud
```

### 2. Install dependencies
```bash
npm install
```

### 3. Configure Environment Variables
Create a `.env` file in the root directory:
```env
# Neon PostgreSQL
DATABASE_URL="your_neon_postgresql_url"
DATABASE_URL_POOLED="your_neon_pooled_url"

# Neon Auth
NEON_AUTH_BASE_URL="your_neon_auth_base_url"
NEON_AUTH_COOKIE_SECRET="your_32_char_or_longer_random_secret"

# Google Drive OAuth 2.0 (Google Cloud Console)
GOOGLE_CLIENT_ID="your_google_client_id"
GOOGLE_CLIENT_SECRET="your_google_client_secret"
GOOGLE_REDIRECT_URI="http://localhost:3000/api/integrations/google/callback"
```

### 4. Run locally
```bash
npm run dev
```
Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Quick-Start API Usage

### Upload File
```js
const form = new FormData();
form.append("file", fileInput.files[0]);
form.append("projectId", "YOUR_PROJECT_ID");

const res = await fetch("https://telecloud.netbus.online/api/files/upload", {
  method: "POST",
  body: form,
});
const { file } = await res.json();
```

### Serve & Transform Image
```html
<img
  src="https://telecloud.netbus.online/api/files/FILE_ID/download?token=SHARE_TOKEN.webp&w=400&h=300&f=webp&q=80"
  alt="TeleCloud Media"
/>
```

---

## Links

- **Live App**: [https://telecloud.netbus.online](https://telecloud.netbus.online)
- **How It Works**: [https://telecloud.netbus.online/how-it-works](https://telecloud.netbus.online/how-it-works)
- **Dashboard**: [https://telecloud.netbus.online/dashboard](https://telecloud.netbus.online/dashboard)
- **API Docs**: [https://telecloud.netbus.online/dashboard/docs](https://telecloud.netbus.online/dashboard/docs)

---

## Author

Made with ❤️ by **Puneet Kumar**
