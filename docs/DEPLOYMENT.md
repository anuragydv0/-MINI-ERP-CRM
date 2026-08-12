# Deployment Documentation

## 1. Local Development Setup

To run the application in development mode with hot-reloading:

### Prerequisites
- Node.js v18+
- npm v9+
- PostgreSQL database (e.g., Neon PostgreSQL)

### Database Configuration (Neon)
1. Create a Neon PostgreSQL database instance.
2. Retrieve your connection string.

### Environment Variables
Set the following environment variables in your respective `.env` files. **Never commit actual secret values or connection strings to source control.**

**`backend/.env`**:
```env
PORT=5000
NODE_ENV=development
JWT_SECRET=<your-secret-key>
FRONTEND_URL=http://localhost:5173
DATABASE_URL=<your-neon-postgresql-connection-string>
```

**`frontend/.env`**:
```env
VITE_API_URL=http://localhost:5000/api
```

### Backend Setup
```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run dev
```

### Frontend Setup
```bash
cd frontend
npm install
npm run dev
```

---

## 2. Local Production Deployment

To run the application in a local production-like environment (compiled code, no hot-reloading):

> **Note**: This is a production-mode local deployment, not a publicly hosted deployment.

### Backend Production Build
The backend runs on port `5000`.

```bash
cd backend
npm install
npx prisma generate
npx prisma migrate deploy
npm run build
npm start
```

### Frontend Production Build
The frontend runs on port `5173`.

```bash
cd frontend
npm install
npm run build
npm run preview
```

---

## 3. Public Cloud Deployment

**Public cloud deployment is not currently configured.** 

The application can be run locally using the instructions above. If you wish to host it publicly in the future, the typical architecture would involve:
- Database: Managed PostgreSQL (e.g., Neon).
- Backend: Node.js hosting platform (e.g., Render, Railway, AWS).
- Frontend: Static site hosting (e.g., Vercel, Netlify).
