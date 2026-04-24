# 📋 Backend PRD — King & Queens Academy (MongoDB + Express)

## 🏢 Project Overview

**Business:** King & Queens Academy of Hair & Beauty
**Location:** Butwal, Nepal
**Backend Stack:**

* Express.js
* MongoDB Atlas
* Mongoose
* JWT Auth (admin)
* bcryptjs
* Zod (validation)

---

## 🎯 Goals

* Public users can book appointments (no login)
* Admin can:

  * View bookings
  * Update status
  * Delete bookings
* Prevent double booking using `date + timeSlot`
* Time slots: **10:00 AM → 7:30 PM (30 mins)**

---

## 🗂️ Folder Structure

```
/backend
  /src
    /config
      db.js
    /models
      Appointment.js
      Admin.js
    /controllers
      bookingController.js
      adminController.js
    /routes
      bookingRoutes.js
      adminRoutes.js
    /middleware
      authMiddleware.js
      errorMiddleware.js
    /validations
      bookingValidation.js
    /utils
      generateSlots.js
    app.js
    server.js
```

---

## 🗃️ Database Models (Mongoose)

### Appointment Model

```js
import mongoose from "mongoose";

const appointmentSchema = new mongoose.Schema(
  {
    service: { type: String, required: true },
    serviceCategory: {
      type: String,
      enum: ["BARBERSHOP", "ACADEMY"],
      required: true,
    },
    notes: { type: String, maxlength: 500 },

    date: { type: String, required: true }, // YYYY-MM-DD
    timeSlot: { type: String, required: true },

    customerName: { type: String, required: true },
    phone: { type: String, required: true },
    email: { type: String },

    status: {
      type: String,
      enum: ["PENDING", "CONFIRMED", "CANCELLED", "COMPLETED", "NO_SHOW"],
      default: "PENDING",
    },
    adminNote: { type: String },
  },
  { timestamps: true }
);

appointmentSchema.index({ date: 1, timeSlot: 1 }, { unique: true });

export default mongoose.model("Appointment", appointmentSchema);
```

---

### Admin Model

```js
import mongoose from "mongoose";

const adminSchema = new mongoose.Schema(
  {
    email: { type: String, required: true, unique: true },
    password: { type: String, required: true },
    name: { type: String, required: true },
  },
  { timestamps: true }
);

export default mongoose.model("Admin", adminSchema);
```

---

## 🌐 API Routes

### Public Routes

#### 1. Create Booking

```
POST /api/bookings
```

**Body:**

```json
{
  "service": "Classic Haircut",
  "serviceCategory": "BARBERSHOP",
  "date": "2026-04-20",
  "timeSlot": "10:30 AM",
  "customerName": "Ram",
  "phone": "9800000000"
}
```

**Logic:**

* Validate input
* Check duplicate slot
* Save booking
* Return success

---

#### 2. Get Availability

```
GET /api/bookings/availability?date=YYYY-MM-DD
```

**Response:**

```json
{
  "bookedSlots": ["10:00 AM", "11:30 AM"],
  "allSlots": [...]
}
```

---

### Admin Routes (Protected)

#### 3. Admin Login

```
POST /api/admin/login
```

**Logic:**

* Check email
* Compare password (bcrypt)
* Return JWT

---

#### 4. Get All Bookings

```
GET /api/admin/bookings
```

Query:

```
?status=PENDING
&date=2026-04-20
&page=1
&limit=20
```

---

#### 5. Update Booking

```
PATCH /api/admin/bookings/:id
```

**Body:**

```json
{
  "status": "CONFIRMED",
  "adminNote": "Confirmed via call"
}
```

---

#### 6. Delete Booking

```
DELETE /api/admin/bookings/:id
```

---

## 🔐 Authentication (JWT)

### Login Flow

```js
import jwt from "jsonwebtoken";

const token = jwt.sign(
  { adminId: admin._id },
  process.env.JWT_SECRET,
  { expiresIn: "7d" }
);
```

---

### Auth Middleware

```js
export const protect = (req, res, next) => {
  const token = req.headers.authorization?.split(" ")[1];

  if (!token) {
    return res.status(401).json({ message: "Unauthorized" });
  }

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.admin = decoded;
    next();
  } catch {
    res.status(401).json({ message: "Invalid token" });
  }
};
```

---

## 🧠 Validation Rules

* Phone: 10 digits
* Date: not in past
* Time slot: must match predefined slots
* Notes: max 500 chars

---

## 🗓️ Time Slots

```
10:00 AM → 7:30 PM
(30 min interval)
Total: 20 slots
```

---

## 🔧 Environment Variables

```
PORT=5000
MONGO_URI=your_mongodb_connection
JWT_SECRET=supersecretkey
```

---

## 📦 Dependencies

```bash
npm install express mongoose dotenv cors
npm install bcryptjs jsonwebtoken zod
npm install nodemon --save-dev
```

---

## 🚀 Server Setup

```js
import express from "express";
import dotenv from "dotenv";
import connectDB from "./config/db.js";

dotenv.config();
connectDB();

const app = express();
app.use(express.json());

app.listen(process.env.PORT, () => {
  console.log("Server running...");
});
```

---

## 🔒 Security Checklist

* [ ] Use JWT for admin routes
* [ ] Hash passwords with bcrypt
* [ ] Validate all inputs
* [ ] Prevent double booking (unique index)
* [ ] Do not expose DB credentials

---

## 🚦 Status Flow

```
PENDING → CONFIRMED → COMPLETED
   │           │
   └──────────► CANCELLED
                NO_SHOW
```

---

## ✅ Final Notes

* Keep `date` as **string** for easy unique indexing
* Use **Mongoose index** for preventing double booking
* Separate **controllers, routes, and models**
* Always validate before DB operations

---

**PRD Version:** 2.0
**Stack:** Express.js + MongoDB + JWT
