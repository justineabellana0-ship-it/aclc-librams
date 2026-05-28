# LibraMS — Library Management System
### Full-Stack MERN Application

---

## Project Structure

```
librams/
├── package.json              ← Root scripts (run both with one command)
├── backend/
│   ├── server.js
│   ├── package.json
│   ├── .env.example          ← Copy to .env and fill in your values
│   ├── models/
│   │   ├── Book.js
│   │   ├── Member.js
│   │   ├── Loan.js
│   │   └── User.js
│   ├── controllers/
│   │   ├── authController.js
│   │   ├── bookController.js
│   │   ├── memberController.js
│   │   └── loanController.js
│   ├── routes/
│   │   ├── authRoutes.js
│   │   ├── bookRoutes.js
│   │   ├── memberRoutes.js
│   │   └── loanRoutes.js
│   ├── middleware/
│   │   └── auth.js           ← JWT protection middleware
│   └── config/
│       └── seed.js           ← Sample data seeder
└── frontend/
    ├── package.json
    ├── .env
    └── src/
        ├── App.js
        ├── index.js
        ├── index.css
        ├── api/
        │   ├── axios.js      ← Axios instance with JWT interceptors
        │   └── services.js   ← All API calls
        ├── context/
        │   └── AuthContext.js
        ├── components/
        │   ├── Layout.js     ← Sidebar navigation
        │   └── Modal.js
        └── pages/
            ├── Login.js
            ├── Dashboard.js
            ├── Books.js
            ├── Members.js
            ├── Loans.js
            └── AIAssistant.js
```

---

## Setup Instructions

### Step 1: MongoDB Atlas (Free Database)

1. Go to https://cloud.mongodb.com and sign up free
2. Create a new **free cluster** (M0 tier)
3. Under **Database Access** → Add a new user with password
4. Under **Network Access** → Add `0.0.0.0/0` to allow all IPs
5. Click **Connect** → **Drivers** → copy the connection string
6. Replace `<password>` in the string with your actual password

### Step 2: Backend Setup

```bash
cd backend
npm install
cp .env.example .env
```

Edit `.env`:
```
PORT=5000
MONGO_URI=mongodb+srv://youruser:yourpassword@cluster0.mongodb.net/librarydb
JWT_SECRET=any_long_random_string_here
```

### Step 3: Seed Sample Data (Optional)

```bash
cd backend
npm run seed
```

This creates:
- 8 sample books
- 5 sample members  
- Admin login: **admin@librams.com** / **admin123**

### Step 4: Frontend Setup

```bash
cd frontend
npm install
```

The frontend `.env` already points to `http://localhost:5000/api`.

### Step 5: Run the App

**Option A — Run both at once from root:**
```bash
npm install          # installs concurrently
npm run dev          # starts both backend + frontend
```

**Option B — Run separately:**
```bash
# Terminal 1
cd backend && npm run dev

# Terminal 2
cd frontend && npm start
```

Open: **http://localhost:3000**
Login: **admin@librams.com** / **admin123**

---

## API Reference

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register new admin/librarian |
| POST | `/api/auth/login` | Login → returns JWT token |
| GET  | `/api/auth/me` | Get current logged-in user |

### Books
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/books` | Get all books (supports `?search=` and `?genre=`) |
| GET  | `/api/books/:id` | Get single book |
| POST | `/api/books` | Add book *(auth required)* |
| PUT  | `/api/books/:id` | Update book *(auth required)* |
| DELETE | `/api/books/:id` | Delete book *(auth required)* |

### Members
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/members` | Get all members (supports `?search=` and `?status=`) |
| GET  | `/api/members/:id` | Get single member |
| POST | `/api/members` | Register member *(auth required)* |
| PUT  | `/api/members/:id` | Update/suspend member *(auth required)* |
| DELETE | `/api/members/:id` | Delete member *(auth required)* |

### Loans
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET  | `/api/loans` | Get all loans (supports `?status=active/overdue/returned`) |
| GET  | `/api/loans/stats` | Dashboard statistics |
| POST | `/api/loans` | Issue a book loan *(auth required)* |
| PUT  | `/api/loans/:id/return` | Return a book, calculate fine *(auth required)* |

---

## Features

- JWT Authentication (login/logout)
- Book catalog with search, genre filter, add/edit/delete
- Issue loans — select member, auto-sets 14-day due date
- Return books — auto-calculates overdue fine (₱10/day)
- Members management — register, edit, suspend/reinstate
- Loan tracking — filter by status, overdue detection
- Dashboard — live stats, genre chart, recent activity
- AI Assistant — Claude with live library data context
- Collapsible sidebar navigation
- Responsive design

---

## Deployment

### Backend → Render
1. Push `backend/` to a GitHub repo
2. Go to render.com → New Web Service
3. Connect repo, set: Build = `npm install`, Start = `npm start`
4. Add env vars: `MONGO_URI`, `JWT_SECRET`, `PORT=5000`

### Frontend → Vercel
1. Push `frontend/` to GitHub
2. Go to vercel.com → New Project, import repo
3. Add env var: `REACT_APP_API_URL=https://your-render-url.onrender.com/api`

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Database | MongoDB + Mongoose |
| Backend | Node.js + Express |
| Auth | JWT + bcryptjs |
| Frontend | React + React Router |
| HTTP Client | Axios |
| AI | Claude (Anthropic API) |
