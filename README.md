# KnowFlow AI

KnowFlow AI is a personal knowledge-base app. Upload TXT or Markdown documents, process them into searchable chunks, and ask questions grounded in those documents with source references.

## Screenshots

### Knowledge Base Workspace & Cited Chat

![KnowFlow AI Workspace and Cited Chat](docs/screenshots/workspace-chat.png)

### Dashboard

![KnowFlow AI Dashboard](docs/screenshots/dashboard.jpg)

### Authentication

| Sign In | Create Account |
| :---: | :---: |
| ![KnowFlow AI Sign In](docs/screenshots/login.jpg) | ![KnowFlow AI Create Account](docs/screenshots/register.jpg) |

## Features

- User registration, login, and session-based authentication
- Private knowledge bases
- TXT and Markdown document upload
- Document processing and chunking
- Semantic search with Gemini embeddings and PostgreSQL pgvector
- AI answers with source citations
- Document retry and delete actions
- React frontend with TanStack Query, Axios, and Sonner

## Tech stack

- Frontend: React, TypeScript, Vite, Tailwind CSS
- API: NestJS, TypeScript
- Database: PostgreSQL with pgvector
- ORM: Prisma
- AI: Google Gemini API

## Project structure

```text
apps/
  api/       NestJS API
  web/       React frontend
docs/        Architecture and auth-flow notes
evals/       Retrieval evaluation data and scripts
prisma/      Prisma schema and database migrations
docker-compose.yml
```

## Requirements

- Node.js and npm
- Docker Desktop
- A Gemini API key for document embeddings and AI answers

## Local setup

### 1. Start PostgreSQL with pgvector

From the project root:

```bash
docker compose up -d
```

### 2. Configure the API

Create `apps/api/.env` using `apps/api/.env.example` as a guide.

Set these values:

```env
PORT=8080
FRONTEND_URI=http://localhost:5173
DATABASE_URL="postgresql://your-user:user-password@localhost:5432/db-name?schema=public"
UPLOAD_DIR=storage/uploads
GEMINI_API_KEY=your_gemini_api_key
GEMINI_GENERATION_MODEL=your_configured_gemini_model
RETRIEVAL_MIN_SIMILARITY=0.65
```

Use your own Gemini key. Do not commit `.env`.

### 3. Install API dependencies and prepare the database

```bash
cd apps/api
npm ci
npx prisma generate
npx prisma migrate deploy
```

Start the API:

```bash
npm run start:dev
```

The API runs at `http://localhost:8080`.

### 4. Configure and start the frontend

In another terminal, create `apps/web/.env.local`:

```env
VITE_API_BASE_URL=http://localhost:8080
```

Then run:

```bash
cd apps/web
npm ci
npm run dev
```

Open `http://localhost:5173`.

## Useful commands

API:

```bash
cd apps/api
npm run build
npm run lint
npm test
```

Frontend:

```bash
cd apps/web
npm run build
npm run lint
```

## API overview

- `POST /auth/register` — create an account
- `POST /auth/login` — sign in
- `POST /auth/logout` — sign out
- `GET /auth/me` — current session user
- `GET /knowledge-bases` — list the signed-in user's knowledge bases
- `POST /knowledge-bases` — create a knowledge base
- `GET /knowledge-bases/:knowledgeBaseId/documents` — list its documents
- `POST /knowledge-bases/:knowledgeBaseId/documents` — upload a document
- `POST /knowledge-bases/:knowledgeBaseId/documents/:documentId/process` — process a document
- `DELETE /knowledge-bases/:knowledgeBaseId/documents/:documentId` — delete a document
- `POST /knowledge-bases/:knowledgeBaseId/search` — search document chunks
- `POST /knowledge-bases/:knowledgeBaseId/ask` — ask a question using document context

Authenticated endpoints use the session cookie. Document upload uses `multipart/form-data` with the field name `file`. Search and ask requests use JSON.

## Notes

- Uploaded files are stored locally under `apps/api/storage/uploads/` by default and are excluded from Git.
- Currently, TXT and Markdown documents are supported by the processing flow.
- Gemini API access and availability depend on the configured key, model, network connection, and provider limits.
- This project is configured for local development and is not a production deployment guide.