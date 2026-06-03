# Team Task Management Portal

Full-stack developer assessment project with separate `backend/` and `frontend/` folders. It supports task creation, editing, deletion, search, filtering, and progress tracking using Node.js, Next.js, and Neon PostgreSQL.

## Stack
- Backend: Node.js, Express, Drizzle ORM, Zod
- Frontend: Next.js, React, CSS Modules
- Database: Neon PostgreSQL

## Features
- Task CRUD APIs with validation and consistent JSON responses
- Pagination, search by title, and filter by status and priority
- Responsive task table/list
- Create and edit task form with client-side validation
- Delete task with confirmation
- Loading, empty, success, and error states

## Key Files
- API entry: [backend/server.js](/d:/Mern_Stack_Projects/task/backend/server.js)
- Backend source: [backend/src](/d:/Mern_Stack_Projects/task/backend/src)
- Database schema: [backend/database/schema.sql](/d:/Mern_Stack_Projects/task/backend/database/schema.sql)
- Frontend UI: [frontend/src/components/task-portal.jsx](/d:/Mern_Stack_Projects/task/frontend/src/components/task-portal.jsx)
- Postman collection: [postman/task-forge-portal.postman_collection.json](/d:/Mern_Stack_Projects/task/postman/task-forge-portal.postman_collection.json)

## Setup
1. Backend
```bash
cd backend
copy .env.example .env
npm install
npm run db:push
npm run dev
```
Set `PORT=5000`, `CORS_ORIGIN=http://localhost:3000`, and `DATABASE_URL` in `backend/.env`.

2. Frontend
```bash
cd frontend
copy .env.example .env.local
npm install
npm run dev
```
Set `NEXT_PUBLIC_API_BASE_URL=http://localhost:5000/api` in `frontend/.env.local`.

3. Open `http://localhost:3000`.

## API Endpoints
- `GET /api/tasks`
- `GET /api/tasks/:id`
- `POST /api/tasks`
- `PUT /api/tasks/:id`
- `DELETE /api/tasks/:id`
- `GET /api/tasks/stats`, `GET /api/tasks/export/csv`
- `DELETE /api/tasks/bulk-delete`

## Validation Rules
- Title is required and must be 3 to 150 characters
- Description is required
- Status must be `Pending`, `In Progress`, or `Completed`
- Priority must be `Low`, `Medium`, or `High`
- Due date cannot be in the past

## Deliverables
- Source code in `backend/` and `frontend/`
- SQL schema in `backend/database/schema.sql`
- README with setup instructions
- Postman collection in `postman/`
- Screenshot placeholder in [screenshots/README.md](/d:/Mern_Stack_Projects/task/screenshots/README.md)
