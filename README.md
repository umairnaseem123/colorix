# ColorIX

ColorIX is a fabric-quality inspection dashboard. It lets a mill team create an account, upload fabric images, receive an AI-style inspection result, track batches, and review quality analytics.

## Features

- Secure user registration and sign-in
- Fabric image upload with type and batch-length details
- Image storage and visual inspection baseline
- Batch history, status, quality score, and detected defect types
- Dashboard and analytics for quality reporting
- Responsive, production-style React interface

## Project structure

```text
colorix/
├── Backend/          # Node.js API, authentication, storage, inspection baseline
├── Frontend/         # React + Vite dashboard
├── test-images/      # Example fabric images for manual testing
└── uploads/          # Local runtime upload storage (not committed)
```

## Run locally

Requirements: Node.js 18 or later.

Start the API in one terminal:

```powershell
cd Backend
node server.js
```

Start the frontend in another terminal:

```powershell
cd Frontend
npm install
npm run dev
```

Open the local URL shown by Vite, normally `http://localhost:5173`.

## Test the app

1. Create a new account.
2. Open **New inspection**.
3. Upload an image from `test-images`, choose a fabric type, and enter a length in meters.
4. Review the created batch, quality score, status, and analytics dashboard.

## Current AI status

The included inspection engine is a working visual baseline for the software prototype. It is designed to be replaced with a trained model when a labeled fabric-defect dataset is available.

For a real hardware deployment, a phone or industrial camera, fixed stand, and ring light can capture fabric images. A Python edge agent can then run a trained model and send results to this API.

## Security notes

Before deployment, set a strong `JWT_SECRET` environment variable and configure `FRONTEND_URL` to the deployed frontend address. Local uploaded images and user data are intentionally excluded from Git.
