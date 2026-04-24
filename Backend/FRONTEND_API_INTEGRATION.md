# Frontend API Integration

This project now has the frontend (`fe/`) integrated with the backend (`Backend/`) for the main public and admin flows.

## Integrated frontend flows

- `POST /api/bookings`
  - Used by the booking modal in `fe/components/salon-landing/SalonLanding.tsx`
  - Frontend sends backend-compatible booking fields:
    - `selectedService`
    - `specialRequests`
    - `date`
    - `time`
    - `fullName`
    - `phone`
    - `email`

- `GET /api/bookings/availability?date=YYYY-MM-DD`
  - Used by the booking modal to load real slot availability from backend data
  - Frontend disables already booked slots using the backend response

- `POST /api/contact`
  - Used by the contact form in `fe/components/salon-landing/SalonLanding.tsx`
  - Frontend sends:
    - `firstName`
    - `phone`
    - `interest`
    - `message`

- `POST /api/admin/login`
  - Used by the admin login form in `fe/components/admin-dashboard/AdminDashboard.tsx`
  - Frontend stores the returned token in a persisted Zustand store

- `GET /api/admin/bookings`
  - Used by the admin dashboard after login
  - Frontend transforms backend booking records into dashboard cards, metrics, and customer listings

## Frontend API base URL

Frontend expects:

```env
NEXT_PUBLIC_API_BASE_URL=http://localhost:5001/api
```

If this variable is not set in `fe`, the frontend falls back to:

```txt
http://localhost:5001/api
```

## Backend env requirements

The backend must have these values configured for full frontend integration:

- `MONGO_URI`
- `JWT_SECRET`
- `ADMIN_EMAIL`
- `ADMIN_PASSWORD`
- `ADMIN_NAME`
- `CLIENT_ORIGIN`
- `PORT`

## Notes

- The admin dashboard currently derives some display-only metrics on the frontend from `/api/admin/bookings`.
- If you want richer admin analytics from backend directly, add a dedicated `GET /api/admin/dashboard` endpoint later.
