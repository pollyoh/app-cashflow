# SH's Cash Flow

A personal finance management application with user authentication and PostgreSQL database backend.

## Features

- User authentication (login/register)
- Per-user data isolation
- Transaction management (income, expenses, savings, investments)
- Category and tag management
- Financial dashboard with Sankey chart visualization
- Trend analysis (yearly, monthly, weekly)

## Tech Stack

### Frontend
- React 19.2.3
- TypeScript
- Vite
- Tailwind CSS
- React Router v7
- D3.js & Recharts for visualizations

### Backend
- Node.js (>=20.0.0)
- Express.js
- TypeScript
- Prisma ORM
- PostgreSQL
- JWT Authentication

## Prerequisites

- Node.js >= 20.0.0
- Docker (for PostgreSQL)
- npm

## Project Structure

```
app_cashflow/
├── backend/              # Backend API server
│   ├── src/
│   │   ├── config/       # Database, env configuration
│   │   ├── modules/      # Feature modules
│   │   │   ├── auth/     # Authentication
│   │   │   ├── users/    # User management
│   │   │   ├── categories/  # Category CRUD
│   │   │   ├── tags/     # Tag CRUD
│   │   │   └── transactions/  # Transaction CRUD
│   │   └── shared/       # Shared utilities
│   ├── prisma/           # Database schema & migrations
│   └── package.json
└── frontend/             # Frontend application
    ├── services/         # API service layer
    │   ├── api.ts        # Base API configuration
    │   ├── authService.ts    # Auth operations
    │   └── dataService.ts    # Data CRUD operations
    ├── screens/          # Page components
    ├── App.tsx           # Main app component
    └── package.json
```

## Quick Start

### 1. Start PostgreSQL Database

```bash
docker run -d \
  --name cashflow-postgres \
  -e POSTGRES_USER=postgres \
  -e POSTGRES_PASSWORD=password \
  -e POSTGRES_DB=cashflow_db \
  -p 5432:5432 \
  postgres:15
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Copy environment file
cp .env.example .env

# Update .env with your settings (see Environment Variables section)

# Generate Prisma client
npm run db:generate

# Run database migrations
npm run db:migrate

# Start backend server (development)
npm run dev
```

The backend server will run on `http://localhost:4000`.

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start frontend server (development)
npm run dev
```

The frontend will run on `http://localhost:3000`.

### 4. Access the Application

Open `http://localhost:3000` in your browser. Create a new account to get started.

## Environment Variables

### Backend (.env)

| Variable | Description | Default |
|----------|-------------|---------|
| `NODE_ENV` | Environment mode | `development` |
| `PORT` | Backend server port | `4000` |
| `API_PREFIX` | API route prefix | `/api/v1` |
| `DATABASE_URL` | PostgreSQL connection string | See .env.example |
| `JWT_SECRET` | JWT signing secret | (required) |
| `JWT_ACCESS_TOKEN_EXPIRES_IN` | Access token expiry | `15m` |
| `JWT_REFRESH_TOKEN_EXPIRES_IN` | Refresh token expiry | `7d` |
| `BCRYPT_SALT_ROUNDS` | Password hashing rounds | `12` |
| `CORS_ORIGIN` | Allowed CORS origin | `http://localhost:3000` |

## API Endpoints

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/v1/auth/register` | Register new user |
| POST | `/api/v1/auth/login` | Login user |
| POST | `/api/v1/auth/logout` | Logout user |
| POST | `/api/v1/auth/refresh` | Refresh access token |
| GET | `/api/v1/users/me` | Get current user |

### Categories

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/categories` | List all categories |
| GET | `/api/v1/categories/:id` | Get category by ID |
| POST | `/api/v1/categories` | Create category |
| PUT | `/api/v1/categories/:id` | Update category |
| DELETE | `/api/v1/categories/:id` | Delete category |

### Tags

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/tags` | List all tags |
| GET | `/api/v1/tags/:id` | Get tag by ID |
| POST | `/api/v1/tags` | Create tag |
| PUT | `/api/v1/tags/:id` | Update tag |
| DELETE | `/api/v1/tags/:id` | Delete tag |

### Transactions

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/v1/transactions` | List transactions (supports ?year=&month= filters) |
| GET | `/api/v1/transactions/:id` | Get transaction by ID |
| POST | `/api/v1/transactions` | Create transaction |
| PUT | `/api/v1/transactions/:id` | Update transaction |
| DELETE | `/api/v1/transactions/:id` | Delete transaction |
| GET | `/api/v1/transactions/stats` | Get transaction statistics |

## Available Scripts

### Backend

```bash
npm run dev          # Start development server with hot reload
npm run build        # Build for production
npm run start        # Start production server
npm run db:generate  # Generate Prisma client
npm run db:migrate   # Run database migrations
npm run db:studio    # Open Prisma Studio (database GUI)
npm run test         # Run tests
npm run lint         # Run ESLint
```

### Frontend

```bash
npm run dev          # Start development server
npm run build        # Build for production
npm run preview      # Preview production build
```

## Database Schema

### User
- id, email, passwordHash, displayName, avatarUrl, locale, timezone, status, emailVerified

### Category
- id, userId, name, type (income/expenditure/savings/investment), sourceNode, targetNode

### Tag
- id, userId, name, color

### Transaction
- id, userId, categoryId, tagId, date, amount, note

## Development Notes

### Adding a New API Endpoint

1. Create module folder in `backend/src/modules/`
2. Add service file (business logic)
3. Add controller file (request handling)
4. Add routes file (endpoint definitions)
5. Add validation file (Zod schemas)
6. Register routes in `backend/src/app.ts`

### Frontend API Integration

The frontend uses a service layer pattern:
- `api.ts` - Base fetch wrapper with authentication
- `authService.ts` - Login, register, logout
- `dataService.ts` - CRUD operations for categories, tags, transactions

## Troubleshooting

### Port Already in Use

If ports 3000 or 4000 are in use:
- Backend: Update `PORT` in `.env`
- Frontend: Update `vite.config.ts` and `CORS_ORIGIN` in backend `.env`

### Database Connection Failed

1. Ensure PostgreSQL is running: `docker ps | grep postgres`
2. Check `DATABASE_URL` in `.env` matches your PostgreSQL credentials
3. Run migrations: `npm run db:migrate`

### CORS Errors

Ensure `CORS_ORIGIN` in backend `.env` matches your frontend URL.
