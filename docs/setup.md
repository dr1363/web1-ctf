# Operation Broken Vault — Deployment Setup

## Prerequisites
- **Node.js** v18+
- **npm** v9+
- **SQLite3**

## Quick Start

### 1. Backend Setup
```bash
cd backend
npm install
node server.js
```
The API serves hints at `/robots.txt` and certificates at `/api/v1/certs`.

### 2. Frontend Setup
```bash
cd frontend
npm install
npm run dev
```
Open `http://localhost:5174` (Vite dev server with proxy to :3001).

## Customization
- **Flag**: Edit `backend/.env` to change the `FLAG` variable.
- **Keys**: Run `node backend/generateKeys.js` to regenerate the RS256 key pair.
