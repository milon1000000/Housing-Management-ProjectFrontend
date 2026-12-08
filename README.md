# Housing & Roommate Management Platform

A full-stack property, room, and roommate rental management platform built to simplify how tenants discover and book rooms and how landlords manage properties, seat capacities, and rent payments.

- **Live Demo:** [housing-management-frontend.vercel.app](https://housing-management-frontend.vercel.app/)
- **Repository:** [Housing-Management-ProjectFrontend](https://github.com/milon1000000/Housing-Management-ProjectFrontend)

---

## Key Features

- **Multi-Role Access Control:** Dedicated workflows and dashboards for Tenants, Landlords, and Admins.
- **Authentication & OAuth:** Secure JWT access/refresh token authentication alongside Google OAuth 2.0 login.
- **Seat & Capacity Management:** Accurate room capacity and available seat tracking to prevent concurrent overbooking.
- **bKash Payment Integration:** Automated rent payments, transaction verification, and revenue tracking via bKash Tokenized Checkout API with Redis token caching.
- **Advanced Search & Notifications:** Multi-filter property discovery and automated email notifications for bookings.

---

## Tech Stack

- **Frontend:** Next.js, Tailwind CSS, shadcn/ui
- **Backend:** Node.js, Express.js
- **Database & Caching:** PostgreSQL, Prisma ORM, Redis
- **Auth & Payments:** JWT, Google OAuth 2.0, bKash Tokenized Checkout API

---

## Environment Variables

Create a `.env.local` (frontend) / `.env` (backend) file:

```env
# Frontend (.env.local)
NEXT_PUBLIC_API_URL=http://localhost:5000/api

# Backend (.env)
PORT=5000
DATABASE_URL=postgresql://user:password@localhost:5432/housing_db
JWT_ACCESS_SECRET=your_access_secret
JWT_REFRESH_SECRET=your_refresh_secret
GOOGLE_CLIENT_ID=your_google_client_id
REDIS_HOST=localhost
REDIS_PORT=6379
REDIS_PASSWORD=your_redis_password
FRONTEND_URL=http://localhost:3000
```

---

## Local Setup

```bash
# 1. Clone the repository
git clone https://github.com/milon1000000/Housing-Management-ProjectFrontend.git
cd Housing-Management-ProjectFrontend

# 2. Install dependencies
npm install

# 3. Configure environment variables
# Add .env.local using the example above

# 4. Run the development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## Author

**Md. Mahinur Rahman Milon**
- Portfolio: [milon-protfolio-omega-self.vercel.app](https://milon-protfolio-omega-self.vercel.app/)
- GitHub: [@milon1000000](https://github.com/milon1000000)
- LinkedIn: [md-mahinur-rahman-milon](https://www.linkedin.com/in/md-mahinur-rahman-milon-a70748317)
