# ✈ SkyBook – Full-Stack Flight Booking Website

A complete flight booking platform built with **React + Django REST Framework + SQLite/PostgreSQL + JWT Authentication**.

## 🗂 Project Structure

```
flight/
├── backend/                    # Django REST API
│   ├── manage.py
│   ├── requirements.txt
│   ├── db.sqlite3              # Created after migrations
│   ├── backend/
│   │   ├── settings.py         # Django config (JWT, CORS, DB)
│   │   └── urls.py
│   └── api/
│       ├── models.py           # Airport, Flight, Booking, Passenger, Payment
│       ├── serializers.py      # DRF serializers
│       ├── views.py            # All API views
│       ├── urls.py             # API routes
│       └── management/commands/seed_data.py  # Demo data seeder
└── frontend/                   # React + Vite app
    ├── package.json
    ├── vite.config.js          # Proxies /api to Django
    └── src/
        ├── App.jsx             # Routes + protected routes
        ├── api/index.js        # Axios service layer
        ├── context/AuthContext.jsx
        ├── components/Navbar.jsx
        └── pages/              # All 11 pages
```

---

## 🚀 Quick Start

### Prerequisites
- **Python 3.10+** installed
- **Node.js 18+** installed

---

### Step 1: Setup Backend

```powershell
# Navigate to backend
cd "C:\Users\Pampana Sai Kishore\OneDrive\Desktop\flight\backend"

# Create virtual environment
python -m venv venv

# Activate virtual environment (PowerShell)
.\venv\Scripts\Activate.ps1

# If you get an execution policy error, run:
# Set-ExecutionPolicy -ExecutionPolicy RemoteSigned -Scope CurrentUser

# Install dependencies
pip install -r requirements.txt

# Run migrations (creates SQLite DB)
python manage.py migrate

# Seed demo data (airports + 3000+ flights)
python manage.py seed_data

# Create admin superuser
python manage.py createsuperuser

# Start backend server
python manage.py runserver
# → Backend running at http://localhost:8000
```

---

### Step 2: Setup Frontend

Open a **new terminal window**:

```powershell
cd "C:\Users\Pampana Sai Kishore\OneDrive\Desktop\flight\frontend"

# Install dependencies
npm install

# Start development server
npm run dev
# → Frontend running at http://localhost:5173
```

---

## 🌐 Access the App

| URL | Description |
|-----|-------------|
| `http://localhost:5173` | Main website |
| `http://localhost:5173/signup` | Create account |
| `http://localhost:5173/login` | Login |
| `http://localhost:5173/dashboard` | My Bookings |
| `http://localhost:5173/admin` | Admin Panel (staff only) |
| `http://localhost:8000/admin/` | Django Admin |

---

## 🔑 API Endpoints

### Auth
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register/` | Register |
| POST | `/api/auth/login/` | Login (returns JWT) |
| POST | `/api/auth/logout/` | Logout (blacklist token) |
| GET | `/api/auth/me/` | Current user |
| POST | `/api/auth/token/refresh/` | Refresh access token |

### Flights
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/flights/search/?from=DEL&to=BOM&date=2026-03-08&passengers=2` | Search flights |
| GET | `/api/flights/<id>/` | Flight detail |

### Bookings
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/bookings/` | Create booking |
| GET | `/api/bookings/` | My bookings |
| DELETE | `/api/bookings/<id>/` | Cancel booking |

### Payment
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/payments/` | Process mock payment |

### Admin (staff only)
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET/POST | `/api/admin/flights/` | List / create flights |
| PUT/DELETE | `/api/admin/flights/<id>/` | Update / delete flight |
| GET | `/api/admin/bookings/` | All bookings |
| GET | `/api/admin/users/` | All users |

---

## 📋 Example API Responses

### POST `/api/auth/login/`
```json
{
  "user": {
    "id": 1, "username": "john", "email": "john@example.com",
    "first_name": "John", "last_name": "Doe", "is_staff": false
  },
  "tokens": {
    "access": "eyJ0eXAiOiJKV1QiLCJhbGci...",
    "refresh": "eyJ0eXAiOiJKV1QiLCJhbGci..."
  }
}
```

### GET `/api/flights/search/?from=DEL&to=BOM&date=2026-03-08`
```json
{
  "count": 5,
  "results": [
    {
      "id": 1,
      "airline": "IndiGo", "airline_code": "6E", "flight_number": "6E234",
      "origin": {"code": "DEL", "city": "Delhi", "name": "Indira Gandhi International"},
      "destination": {"code": "BOM", "city": "Mumbai", "name": "Chhatrapati Shivaji International"},
      "departure_time": "2026-03-08T06:15:00+05:30",
      "arrival_time": "2026-03-08T08:25:00+05:30",
      "duration_display": "2h 10m",
      "price": "3499.00", "seats_available": 87,
      "class_type": "economy", "status": "scheduled",
      "amenities": ["Snacks"]
    }
  ]
}
```

---

## 🗄 Database Schema

```sql
airports  (id, code, name, city, country)
flights   (id, airline, flight_number, origin_id→airports, destination_id→airports,
           departure_time, arrival_time, duration_minutes, price, seats_total, seats_available,
           class_type, status, amenities)
bookings  (id, user_id→users, flight_id→flights, booking_ref, status, total_price, num_passengers)
passengers(id, booking_id→bookings, first_name, last_name, date_of_birth,
           passport_number, seat_number, meal_preference)
payments  (id, booking_id→bookings, amount, payment_method, status, transaction_id, paid_at)
```

---

---

## 🚀 Deployment to Render (Recommended)

This project is pre-configured for **Render**. You can deploy both the React frontend and Django backend together on a single Web Service.

### Step 1: Push to GitHub
Push your entire project folder to a GitHub repository.

### Step 2: Create a Blueprint on Render
1.  **Login to [Render](https://render.com/)**.
2.  Click **"New"** → **"Blueprint"**.
3.  **Connect your GitHub repository**.
4.  Render will automatically detect the `render.yaml` file and set up:
    - **Web Service**: Runs the Django app (serving React).
    - **PostgreSQL Database**: Persistent storage for flights and users.

### Step 3: Manual Environment Variables (if needed)
If you are not using Blueprints, create a **Web Service** manually and set these:
- **Build Command**: `./build.sh`
- **Start Command**: `gunicorn backend.wsgi`
- **Environment Variables**:
  - `SECRET_KEY`: (A random string)
  - `DATABASE_URL`: (Your Render PostgreSQL URL)
  - `ALLOWED_HOSTS`: `.onrender.com`

---

## 🏠 Single-Server Mode (Local)

You no longer need `npm run dev`! You can run the entire system using only Django.

1. **Build the React app once**:
   ```powershell
   cd frontend
   npm install
   npm run build
   ```
2. **Start Django**:
   ```powershell
   cd ../backend
   .\venv\Scripts\Activate.ps1
   python manage.py runserver
   ```
3. Open **`http://localhost:8000`** in your browser.

---

## 🎨 Features Summary

| Feature | Status |
|---------|--------|
| User Registration & JWT Login | ✅ |
| Password Reset | ✅ |
| Flight Search with Filters | ✅ |
| Interactive Seat Map (30×6) | ✅ |
| Passenger Details Form | ✅ |
| Mock Payment (Card/UPI/Netbanking) | ✅ |
| Booking Confirmation + Ticket | ✅ |
| User Dashboard (cancel, print) | ✅ |
| Admin Panel (CRUD flights, bookings, users) | ✅ |
| Django Admin Panel | ✅ |
| Responsive Mobile Design | ✅ |
| JWT Auto-refresh | ✅ |
| 3000+ Seeded Demo Flights | ✅ |
