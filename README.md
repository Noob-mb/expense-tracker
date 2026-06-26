# 💰 Fintrak — Expense Tracker

A full-stack expense tracking app built with **React.js**, **Node.js/Express**, and **PostgreSQL**.

---

## 📸 Features

- **Dashboard** — Net balance, income/expense summaries, donut chart, 6-month area trend
- **Transactions** — Add, edit, delete transactions with category & type filtering
- **Analytics** — Bar charts, pie charts, savings rate, category breakdown bars
- **Budgets** — Set monthly spending limits per category with progress bars
- **12 built-in categories** — Seeded automatically on first run
- **Month navigation** — Browse any past month's data

---

## 🏗️ Tech Stack

| Layer     | Technology                        |
|-----------|-----------------------------------|
| Frontend  | React 18, Recharts, Lucide Icons  |
| Backend   | Node.js, Express 4                |
| Database  | PostgreSQL (via `pg`)             |
| Styling   | Custom CSS (dark navy theme)      |

---

## 🚀 Setup

### Prerequisites
- **Node.js** v18+
- **PostgreSQL** v14+
- **npm** v9+

---

### 1. Clone & Install

```bash
git clone <your-repo>
cd expense-tracker

# Install root dev tools
npm install

# Install backend & frontend dependencies
npm run install:all
```

---

### 2. Set Up PostgreSQL Database

```bash
# Create the database
psql -U postgres -c "CREATE DATABASE expense_tracker;"

# Or using npm script
npm run setup:db
```

---

### 3. Configure Backend Environment

```bash
cd backend
cp .env.example .env
```

Edit `.env`:
```env
PORT=5000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=expense_tracker
DB_USER=postgres
DB_PASSWORD=your_actual_password
FRONTEND_URL=http://localhost:3000
```

---

### 4. Run the App

**Option A — Run both together (from root):**
```bash
npm start
```

**Option B — Run separately:**

Terminal 1 (backend):
```bash
cd backend
npm run dev
```

Terminal 2 (frontend):
```bash
cd frontend
npm start
```

The app will be at **http://localhost:3000**  
The API runs at **http://localhost:5000**

---

## 📁 Project Structure

```
expense-tracker/
├── backend/
│   ├── db/
│   │   └── index.js          # DB connection + schema init
│   ├── routes/
│   │   ├── transactions.js   # CRUD + summary endpoints
│   │   ├── categories.js     # Category management
│   │   └── budgets.js        # Budget CRUD
│   ├── server.js             # Express app entry point
│   ├── .env.example
│   └── package.json
│
└── frontend/
    ├── public/
    │   └── index.html
    └── src/
        ├── components/
        │   ├── Sidebar.jsx        # Navigation sidebar
        │   └── TransactionModal.jsx  # Add/edit modal
        ├── context/
        │   └── AppContext.jsx     # Global state
        ├── pages/
        │   ├── Dashboard.jsx      # Overview + charts
        │   ├── Transactions.jsx   # Full transaction list
        │   ├── Analytics.jsx      # Deep analytics
        │   └── Budgets.jsx        # Budget management
        ├── utils/
        │   └── api.js             # Axios API helpers
        ├── App.jsx
        ├── App.css
        └── index.js
```

---

## 🔌 API Endpoints

### Transactions
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/transactions` | List (filter by type, category, date) |
| GET | `/api/transactions/summary` | Monthly stats + trend |
| POST | `/api/transactions` | Create transaction |
| PUT | `/api/transactions/:id` | Update transaction |
| DELETE | `/api/transactions/:id` | Delete transaction |

### Categories
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/categories` | List all |
| POST | `/api/categories` | Create category |
| DELETE | `/api/categories/:id` | Delete category |

### Budgets
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/budgets` | List budgets for month |
| POST | `/api/budgets` | Create/update budget |
| DELETE | `/api/budgets/:id` | Delete budget |

---

## 🎨 Customization

- **Currency**: Change `currency: 'INR'` to `'USD'`, `'EUR'`, etc. in the `fmt()` functions
- **Categories**: Add/remove via the PostgreSQL `categories` table or API
- **Theme colors**: Edit CSS variables in `src/App.css`

---

## 🐛 Troubleshooting

**DB connection error**: Make sure PostgreSQL is running and your `.env` credentials are correct.

**CORS error**: Ensure `FRONTEND_URL` in `.env` matches your React dev server URL.

**Port conflict**: Change `PORT` in `.env` and update `proxy` in `frontend/package.json`.
