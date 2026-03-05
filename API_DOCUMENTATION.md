# Wave BookRide — Full Backend API Documentation
> For Mobile Application Integration (Flutter / React Native / Native)

---

## Contents
1. [Overview & Setup](#1-overview--setup)
2. [Authentication Headers](#2-authentication-headers)
3. [Data Models / Schemas](#3-data-models--schemas)
4. [Health Check](#4-health-check)
5. [Auth APIs — `/api/auth`](#5-auth-apis)
6. [Customer APIs — `/api/customer`](#6-customer-apis)
7. [Rides APIs — `/api/rides`](#7-rides-apis)
8. [Bookings APIs — `/api/bookings`](#8-bookings-apis)
9. [Notifications APIs — `/api/notifications`](#9-notifications-apis)
10. [Driver Panel APIs — `/api/driver`](#10-driver-panel-apis)
11. [Driver Shared APIs — `/api/drivers`](#11-driver-shared-apis)
12. [Admin APIs — `/api/admin`](#12-admin-apis)
13. [Booking Status Flow](#13-booking-status-flow)
14. [Error Responses](#14-error-responses)
15. [Mobile Checklist](#15-mobile-checklist)

---

## 1. Overview & Setup

| Item | Value |
|------|-------|
| **Base URL (Dev)** | `http://localhost:5000` |
| **Content-Type** | `application/json` (unless uploading files) |
| **File Uploads** | `multipart/form-data` |
| **Auth Method** | JWT Bearer token OR cookie `token` |
| **Token Expiry** | 7 days (access), 30 days (refresh) |
| **DB** | MongoDB via Mongoose |
| **File Storage** | Cloudinary |

### Environment Variables needed in `.env`
```
PORT=5000
MONGO_URI=mongodb://localhost:27017/wave
JWT_SECRET=your_jwt_secret_key
JWT_EXPIRE=7d
REFRESH_TOKEN_EXPIRE=30d
NODE_ENV=development
FRONTEND_URL=http://localhost:3000
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
```

---

## 2. Authentication Headers

For all **protected** routes, send the JWT token in **one** of these ways:

**Option A — Authorization Header (recommended for mobile):**
```
Authorization: Bearer <your_jwt_token>
```

**Option B — Cookie (web only):**
```
Cookie: token=<your_jwt_token>
```

When a user logs in, the server returns both a `token` (JWT) and sets an httpOnly `token` cookie. Mobile apps should store the `token` field from the response body in secure storage.

---

## 3. Data Models / Schemas

### 3.1 User Model
```json
{
  "_id": "ObjectId",
  "name": "string (2-50 chars, required)",
  "email": "string (unique, required)",
  "password": "string (hashed, min 6 chars, never returned)",
  "profileImage": "string | null",
  "gender": "male | female | other | prefer_not_to_say",
  "dateOfBirth": "Date | null",
  "address": {
    "street": "string",
    "city": "string",
    "state": "string",
    "zipCode": "string",
    "country": "string"
  },
  "accountType": "customer | driver | admin",
  "isVerified": "boolean (default: false)",
  "isActive": "boolean (default: true)",
  "preferences": {
    "rideReminders": "boolean",
    "safetyAlerts": "boolean",
    "promotions": "boolean",
    "updates": "boolean"
  },
  "totalRides": "number",
  "averageRating": "number (1-5)",
  "totalSpent": "number",
  "emergencyContact": {
    "name": "string",
    "phone": "string",
    "relationship": "string"
  },
  "lastLogin": "Date",
  "walletBalance": "number",
  "favoriteLocations": [
    { "label": "string", "address": "string", "latitude": "number", "longitude": "number" }
  ],
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### 3.2 Booking Model
```json
{
  "_id": "ObjectId",
  "customer": "ObjectId -> User",
  "driver": "ObjectId -> Driver | null",
  "pickupLocation": {
    "address": "string (required)",
    "latitude": "number",
    "longitude": "number",
    "city": "string"
  },
  "dropoffLocation": {
    "address": "string (required)",
    "latitude": "number",
    "longitude": "number",
    "city": "string"
  },
  "rideType": "car | sedan | bike | premium",
  "passengers": "number (1-6)",
  "scheduledTime": "Date | null",
  "pickupTime": "Date",
  "dropoffTime": "Date",
  "distance": "number (km)",
  "duration": "number (minutes)",
  "fareBreakdown": {
    "baseFare": "number",
    "distanceFare": "number",
    "timeFare": "number",
    "surgePricing": "number",
    "discount": "number",
    "tax": "number"
  },
  "totalFare": "number (required)",
  "paymentMethod": "card | wallet | cash",
  "paymentStatus": "pending | completed | failed | refunded",
  "transactionId": "string",
  "status": "requested | accepted | arrived | ongoing | completed | cancelled",
  "cancellationReason": "string",
  "cancelledBy": "customer | driver | admin",
  "route": [{ "latitude": "number", "longitude": "number", "timestamp": "Date" }],
  "customerRating": { "rating": "number (1-5)", "review": "string", "timestamp": "Date" },
  "driverRating": { "rating": "number (1-5)", "review": "string", "timestamp": "Date" },
  "notes": "string",
  "promoCode": "string",
  "rideOtp": "6-digit string (hidden, select:false — used for ride start verification)",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

### 3.3 Driver Model
```json
{
  "_id": "ObjectId",
  "user": "ObjectId -> User",
  "licenseNumber": "string (unique, required)",
  "licenseExpiry": "Date (required)",
  "licenseDocument": "string (Cloudinary URL, required)",
  "vehicle": {
    "type": "car | sedan | bike | premium",
    "make": "string",
    "model": "string",
    "year": "number",
    "licensePlate": "string (unique)",
    "color": "string",
    "seatingCapacity": "1 | 4 | 5",
    "registrationDocument": "string (URL)",
    "insuranceDocument": "string (URL)",
    "insuranceExpiry": "Date"
  },
  "isApproved": "boolean (default: false)",
  "isActive": "boolean (default: true)",
  "onlineStatus": "online | offline | on_ride",
  "currentLocation": {
    "type": "Point",
    "coordinates": "[longitude, latitude]"
  },
  "serviceArea": [{ "city": "string", "state": "string" }],
  "totalRides": "number",
  "averageRating": "number (1-5)",
  "totalEarnings": "number",
  "acceptanceRate": "number",
  "createdAt": "Date",
  "updatedAt": "Date"
}
```

---

## 4. Health Check

### `GET /api/health`
No auth required.

**Response `200`:**
```json
{
  "status": "OK",
  "timestamp": "2026-03-02T00:00:00.000Z",
  "environment": "development",
  "uptime": 123.45
}
```

---

## 5. Auth APIs

**Base path:** `/api/auth`

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/auth/register` | None | `authController.register` | Register new customer or driver |
| POST | `/api/auth/login` | None | `authController.login` | Login (any role) |
| POST | `/api/auth/logout` | Required | `authController.logout` | Logout and clear cookie |
| GET  | `/api/auth/me` | Required | `authController.getCurrentUser` | Get current user profile |

**File:** `backend/controllers/customer/authController.js`
**Route File:** `backend/routes/customerRoutes/authRoutes.js`

---

### `POST /api/auth/register`

**Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123",
  "accountType": "customer"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `name` | string | YES | Full name |
| `email` | string | YES | Must be unique |
| `password` | string | YES | Min 6 characters |
| `accountType` | string | No | `"customer"` (default) or `"driver"`. Admin cannot self-register. |

**Response `201`:**
```json
{
  "success": true,
  "message": "Registration successful",
  "data": {
    "user": {
      "id": "64abc...",
      "name": "John Doe",
      "email": "john@example.com",
      "accountType": "customer"
    },
    "token": "<jwt_access_token>",
    "refreshToken": "<jwt_refresh_token>"
  }
}
```

---

### `POST /api/auth/login`

**Body:**
```json
{
  "email": "john@example.com",
  "password": "password123",
  "accountType": "customer"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `email` | string | YES | |
| `password` | string | YES | |
| `accountType` | string | YES | `"customer"` / `"driver"` / `"admin"` |

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "user": {
      "id": "64abc...",
      "name": "John Doe",
      "email": "john@example.com",
      "accountType": "customer"
    },
    "token": "<jwt_access_token>",
    "refreshToken": "<jwt_refresh_token>"
  }
}
```

**Error Cases:**
- `400` — Missing email/password/accountType
- `401` — Wrong credentials
- `403` — Account type mismatch or account deactivated

---

### `POST /api/auth/logout`
Auth: Bearer token required. No body. Clears the `token` httpOnly cookie.

**Response `200`:**
```json
{ "success": true, "message": "Logout successful" }
```

---

### `GET /api/auth/me`
Auth: Bearer token required.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "user": {
      "id": "64abc...",
      "name": "John Doe",
      "email": "john@example.com",
      "accountType": "customer",
      "isActive": true
    }
  }
}
```

---

## 6. Customer APIs

**Base path:** `/api/customer`
**File:** `backend/controllers/customer/customerController.js`
**Route File:** `backend/routes/customerRoutes/customerRoutes.js`

All routes require `Authorization: Bearer <token>`.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/customer/search` | Required | `searchRides` | Search available rides |
| GET  | `/api/customer/estimate/fare` | Required | `estimateFare` | Estimate trip fare |
| POST | `/api/customer/book` | Required | `createBooking` | Create booking (legacy) |
| GET  | `/api/customer/my-bookings` | Required | `getMyBookings` | Get my booking history |
| GET  | `/api/customer/:id` | Required | `getRideById` | Get single ride by ID |

---

### `POST /api/customer/search`

**Body:**
```json
{
  "pickup": "MG Road",
  "drop": "Koramangala",
  "passengers": 2
}
```

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "pickupLocation": "MG Road",
      "dropoffLocation": "Koramangala",
      "availableSeats": 3,
      "status": "available"
    }
  ]
}
```

---

### `GET /api/customer/estimate/fare`

**Query Params:**

| Param | Type | Description |
|-------|------|-------------|
| `distance` | number | Distance in km |
| `rideType` | string | `standard` / `premium` / `sedan` / `bike` |

**Fare Logic:**
- `bike` — base Rs.30 + Rs.10/km
- `standard` — base Rs.50 + Rs.10/km
- `sedan` — base Rs.80 + Rs.10/km
- `premium` — base Rs.120 + Rs.10/km

**Example:** `GET /api/customer/estimate/fare?distance=8&rideType=sedan`

**Response `200`:**
```json
{
  "success": true,
  "data": { "estimatedFare": 160 }
}
```

---

### `POST /api/customer/book`

**Body:**
```json
{
  "rideId": "64abc...",
  "passengers": 2
}
```

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "_id": "...",
    "ride": "...",
    "customer": "...",
    "passengers": 2,
    "status": "confirmed"
  }
}
```

---

### `GET /api/customer/my-bookings`

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "ride": { "pickupLocation": "...", "dropoffLocation": "..." },
      "passengers": 1,
      "status": "confirmed",
      "createdAt": "..."
    }
  ]
}
```

---

### `GET /api/customer/:id`

**Response `200`:**
```json
{
  "success": true,
  "data": { "_id": "...", "pickupLocation": "...", "status": "available" }
}
```

---

## 7. Rides APIs

**Base path:** `/api/rides`
**File:** `backend/controllers/customer/rideController.js`
**Route File:** `backend/routes/customerRoutes/rideRoutes.js`

| Method | Endpoint | Auth | Role | Controller | Description |
|--------|----------|------|------|-----------|-------------|
| POST | `/api/rides/book` | Required | Customer | `bookRide` | Book a new ride |
| GET  | `/api/rides/my-rides` | Required | Customer | `getMyBookings` | My ride history |
| GET  | `/api/rides/` | None | Admin | `getRides` | All rides (paginated) |
| GET  | `/api/rides/:id` | Required | Any | `getRideById` | Get ride by ID |
| PATCH | `/api/rides/:id/assign` | None | Admin | `assignDriver` | Assign driver |
| PATCH | `/api/rides/:id/cancel` | None | Admin | `cancelRide` | Cancel ride |
| GET  | `/api/rides/available-drivers` | None | Admin | `getAvailableDrivers` | Online approved drivers |

---

### `POST /api/rides/book`
Auth: Required.

**Body:**
```json
{
  "pickup": "MG Road, Bangalore",
  "drop": "Koramangala, Bangalore",
  "departureDate": "2026-03-05T10:00:00.000Z",
  "rideType": "car",
  "passengers": 1,
  "notes": "Please come to gate 2"
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `pickup` | string | YES | Pickup address text |
| `drop` | string | YES | Destination address text |
| `departureDate` | ISO Date | No | For scheduled future rides |
| `rideType` | string | No | `car` (default), `sedan`, `bike`, `premium` |
| `passengers` | number | No | Default: 1 |
| `notes` | string | No | Special instructions |

**Response `201`:**
```json
{
  "success": true,
  "data": {
    "_id": "64abc...",
    "customer": "...",
    "pickupLocation": { "address": "MG Road, Bangalore" },
    "dropoffLocation": { "address": "Koramangala, Bangalore" },
    "rideType": "car",
    "passengers": 1,
    "status": "requested",
    "fare": 0,
    "createdAt": "..."
  }
}
```

---

### `GET /api/rides/my-rides`
Auth: Required.

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "pickup": "MG Road, Bangalore",
      "drop": "Koramangala, Bangalore",
      "farePerSeat": 150,
      "totalSeats": 1,
      "status": "COMPLETED",
      "departureDate": "2026-03-01T10:00:00.000Z",
      "createdAt": "...",
      "driverId": {
        "user": { "name": "Ravi Kumar" },
        "vehicle": { "type": "car" }
      }
    }
  ]
}
```

---

### `GET /api/rides/`
No auth required. Admin panel use.

**Query Params:**

| Param | Type | Default | Description |
|-------|------|---------|-------------|
| `page` | number | `1` | Page number |
| `limit` | number | `20` | Results per page |
| `search` | string | `""` | Search pickup/drop address |
| `status` | string | `"All"` | `All`, `SCHEDULED`, `ONGOING`, `COMPLETED`, `CANCELLED` |

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "rides": [
      {
        "_id": "...",
        "pickup": "MG Road",
        "drop": "Koramangala",
        "farePerSeat": 150,
        "totalSeats": 1,
        "status": "SCHEDULED",
        "departureDate": "...",
        "createdAt": "...",
        "driverId": null,
        "customerId": { "name": "John" },
        "rideType": "car"
      }
    ],
    "total": 150,
    "page": 1,
    "pages": 8
  }
}
```

---

### `PATCH /api/rides/:id/assign`

**Body:**
```json
{ "driverId": "64xyz..." }
```

**Response `200`:**
```json
{
  "success": true,
  "data": { "_id": "...", "status": "ONGOING", "driverId": { "user": { "name": "Ravi" } } }
}
```

---

### `PATCH /api/rides/:id/cancel`
No body required.

**Response `200`:**
```json
{ "success": true, "data": { "_id": "...", "status": "CANCELLED" } }
```

---

### `GET /api/rides/available-drivers`

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "user": { "_id": "...", "name": "Ravi Kumar", "isActive": true },
      "vehicle": { "type": "car", "make": "Honda", "model": "City", "licensePlate": "KA01AB1234" },
      "onlineStatus": "online",
      "averageRating": 4.8
    }
  ]
}
```

---

## 8. Bookings APIs

**Base path:** `/api/bookings`
**File:** `backend/controllers/customer/bookingController.js`
**Route File:** `backend/routes/customerRoutes/bookingRoutes.js`

All routes require auth (`protect` middleware).

| Method | Endpoint | Auth | Role | Controller | Description |
|--------|----------|------|------|-----------|-------------|
| POST | `/api/bookings` | Required | Customer | `createBooking` | Create new booking |
| GET  | `/api/bookings/my` | Required | Customer | `getMyBookings` | My bookings list |
| GET  | `/api/bookings/:id` | Required | Customer/Driver | `getBookingById` | Booking detail |
| POST | `/api/bookings/:id/cancel` | Required | Customer | `cancelBooking` | Cancel a booking |
| POST | `/api/bookings/:id/rate` | Required | Customer | `rateRide` | Rate completed ride |
| GET  | `/api/bookings/:id/status` | Required | Any | `getBookingStatus` | Live status polling |
| POST | `/api/bookings/:id/accept` | Required | Driver | `acceptBooking` | Driver accepts |
| POST | `/api/bookings/:id/arrive` | Required | Driver | `markArrival` | Driver marks arrival |
| POST | `/api/bookings/:id/start` | Required | Driver | `startRide` | Start ride |
| POST | `/api/bookings/:id/complete` | Required | Driver | `completeRide` | Complete ride |

---

### `POST /api/bookings`

**Body:**
```json
{
  "pickupLocation": {
    "address": "MG Road, Bangalore",
    "latitude": 12.9716,
    "longitude": 77.5946,
    "city": "Bangalore"
  },
  "dropoffLocation": {
    "address": "Koramangala, Bangalore",
    "latitude": 12.9352,
    "longitude": 77.6245,
    "city": "Bangalore"
  },
  "rideType": "car",
  "passengers": 1,
  "totalFare": 250,
  "paymentMethod": "cash",
  "scheduledTime": null
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `pickupLocation.address` | string | YES | |
| `dropoffLocation.address` | string | YES | |
| `rideType` | string | YES | `car`, `sedan`, `bike`, `premium` |
| `passengers` | number | YES | 1-6 |
| `totalFare` | number | YES | Fare in currency units |
| `paymentMethod` | string | YES | `cash`, `card`, `wallet` |
| `scheduledTime` | ISO Date | No | `null` for immediate booking |
| `latitude/longitude` | number | No | For map display |

**Response `201`:**
```json
{
  "success": true,
  "message": "Booking created successfully",
  "data": {
    "booking": {
      "_id": "64abc...",
      "customer": { "_id": "...", "name": "John", "email": "john@..." },
      "driver": null,
      "pickupLocation": { "address": "MG Road, Bangalore", "latitude": 12.9716, "longitude": 77.5946 },
      "dropoffLocation": { "address": "Koramangala, Bangalore" },
      "rideType": "car",
      "passengers": 1,
      "totalFare": 250,
      "paymentMethod": "cash",
      "paymentStatus": "pending",
      "status": "requested",
      "createdAt": "2026-03-02T10:00:00.000Z"
    }
  }
}
```

> A 6-digit `rideOtp` is auto-generated on creation and stored in the DB (hidden from all responses). This OTP should be shown to the customer; the driver enters it before calling `/start`.

---

### `GET /api/bookings/my`

**Response `200`:**
```json
{
  "success": true,
  "results": 3,
  "data": {
    "bookings": [
      {
        "_id": "...",
        "pickupLocation": { "address": "MG Road" },
        "dropoffLocation": { "address": "Koramangala" },
        "status": "completed",
        "totalFare": 250,
        "driver": { "_id": "...", "name": "Ravi Kumar", "phone": "9876543210" },
        "createdAt": "..."
      }
    ]
  }
}
```

---

### `GET /api/bookings/:id`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "booking": {
      "_id": "...",
      "customer": { "name": "John Doe", "email": "...", "phone": "..." },
      "driver": { "name": "Ravi Kumar", "email": "...", "phone": "..." },
      "pickupLocation": { "address": "MG Road", "latitude": 12.9716 },
      "dropoffLocation": { "address": "Koramangala", "latitude": 12.9352 },
      "rideType": "car",
      "passengers": 1,
      "totalFare": 250,
      "paymentMethod": "cash",
      "paymentStatus": "pending",
      "status": "accepted"
    }
  }
}
```

---

### `GET /api/bookings/:id/status`
Use this for **live polling** on the customer app (e.g. every 3-5 seconds) to track ride progress.

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "status": "ongoing",
    "booking": {
      "_id": "...",
      "status": "ongoing",
      "pickupLocation": { "address": "MG Road" },
      "dropoffLocation": { "address": "Koramangala" },
      "driver": "64xyz..."
    }
  }
}
```

---

### `POST /api/bookings/:id/cancel`
Only works when booking status is `requested` or `accepted`.

**Body:**
```json
{ "reason": "Changed plans" }
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Booking cancelled successfully",
  "data": {
    "booking": {
      "_id": "...",
      "status": "cancelled",
      "cancellationReason": "Changed plans",
      "cancelledBy": "customer"
    }
  }
}
```

**Error `400`:** Booking cannot be cancelled in current status (e.g. ongoing/completed).

---

### `POST /api/bookings/:id/rate`
Only works on `completed` bookings.

**Body:**
```json
{
  "rating": 4.5,
  "review": "Great ride, very comfortable!"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Ride rated successfully",
  "data": {
    "booking": {
      "_id": "...",
      "customerRating": {
        "rating": 4.5,
        "review": "Great ride, very comfortable!",
        "timestamp": "..."
      }
    }
  }
}
```

---

### `POST /api/bookings/:id/accept` — Driver Only
No body required. Authenticates driver from JWT, assigns as booking driver.

**Response `200`:**
```json
{
  "success": true,
  "message": "Booking accepted",
  "data": {
    "booking": {
      "_id": "...",
      "status": "accepted",
      "driver": { "_id": "...", "name": "Ravi Kumar" }
    }
  }
}
```

---

### `POST /api/bookings/:id/arrive` — Driver Only
No body required. Sets status to `arrived`.

**Response `200`:**
```json
{
  "success": true,
  "message": "Driver arrived",
  "data": { "booking": { "_id": "...", "status": "arrived" } }
}
```

---

### `POST /api/bookings/:id/start` — Driver Only
No body required. Sets status to `ongoing` and records `pickupTime`.

> Driver must verify the customer's OTP before calling this endpoint (OTP shown to customer in their app).

**Response `200`:**
```json
{
  "success": true,
  "message": "Ride started",
  "data": {
    "booking": {
      "_id": "...",
      "status": "ongoing",
      "pickupTime": "2026-03-02T10:15:00.000Z"
    }
  }
}
```

---

### `POST /api/bookings/:id/complete` — Driver Only

**Body:**
```json
{
  "distance": 12.5,
  "duration": 28
}
```

| Field | Type | Required | Notes |
|-------|------|----------|-------|
| `distance` | number | No | Actual trip distance in km |
| `duration` | number | No | Actual trip duration in minutes |

**Response `200`:**
```json
{
  "success": true,
  "message": "Ride completed",
  "data": {
    "booking": {
      "_id": "...",
      "status": "completed",
      "dropoffTime": "2026-03-02T10:43:00.000Z",
      "distance": 12.5,
      "duration": 28
    }
  }
}
```

---

## 9. Notifications APIs

**Base path:** `/api/notifications`
**File:** `backend/controllers/customer/notificationController.js`
**Route File:** `backend/routes/customerRoutes/notificationRouter.js`

All routes require auth (`protect` middleware).

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| GET    | `/api/notifications` | Required | `getNotifications` | All notifications + unread stats |
| PATCH  | `/api/notifications/:id/read` | Required | `markRead` | Mark one notification as read |

---

### `GET /api/notifications`

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "1",
      "title": "System Maintenance",
      "message": "Scheduled maintenance on Nov 1 at 2AM.",
      "audience": "all",
      "type": "system",
      "read": false,
      "createdAt": "2026-03-01T08:00:00.000Z"
    },
    {
      "_id": "2",
      "title": "New Promo Code RIDE20",
      "message": "Get 20% off your next ride with RIDE20.",
      "audience": "customers",
      "type": "promo",
      "read": false,
      "createdAt": "..."
    }
  ],
  "stats": {
    "totalUsers": 120,
    "totalDrivers": 35,
    "unread": 2
  }
}
```

---

### `PATCH /api/notifications/:id/read`
No body required.

**Response `200`:**
```json
{
  "success": true,
  "data": { "_id": "1", "title": "System Maintenance", "read": true }
}
```

---

## 10. Driver Panel APIs

**Base path:** `/api/driver`
**File:** `backend/controllers/driver/driverController.js`
**Route File:** `backend/routes/driver/driverRouter.js`

These are public routes — no auth required.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/driver/register` | None | `registerDriver` | Register with document uploads |
| POST | `/api/driver/login` | None | `loginDriver` | Driver login |

---

### `POST /api/driver/register`
**Content-Type:** `multipart/form-data`

**Form Fields:**

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `firstName` | string | YES | Driver's first name |
| `lastName` | string | No | Driver's last name |
| `username` | string | No | Unique username |
| `email` | string | No | Email address |
| `phone` | string | YES | Phone (used for login) |
| `password` | string | YES | Min 6 characters |
| `designation` | string | YES | e.g. `"Cab Driver"` |
| `zones` | string | YES | Comma-separated zones e.g. `"North,South"` |
| `commissionType` | string | No | `"percentage"` or `"fixed"` |
| `commissionValue` | number | No | Commission value |
| `addressLine1` | string | No | Street address |
| `addressLine2` | string | No | Address line 2 |
| `city` | string | No | City |
| `state` | string | No | State |
| `pincode` | string | No | PIN/ZIP code |
| `aadhaarNumber` | string | YES | 12-digit Aadhaar |
| `panNumber` | string | YES | PAN card number |
| `aadhaarImage` | file | No | Aadhaar card image (uploaded to Cloudinary) |
| `panImage` | file | No | PAN card image (uploaded to Cloudinary) |
| `passportPhoto` | file | No | Passport-size photo (uploaded to Cloudinary) |
| `companyCertificate` | file | No | Company certificate (uploaded to Cloudinary) |

**Response `201`:**
```json
{
  "success": true,
  "message": "Driver registered, waiting for admin approval",
  "driverId": "64abc...",
  "token": "<jwt_token>"
}
```

**Error Cases:**
- `400` — Missing required fields
- `400` — User already exists (duplicate phone/email/username)
- `400` — Aadhaar or PAN already registered
- `500` — Server/Cloudinary error

> After registration, `driverStatus` is `"pending"`. The driver CANNOT login until admin approves. Admin approval is done outside this API (via admin panel).

---

### `POST /api/driver/login`

**Body:**
```json
{
  "phone": "9876543210",
  "password": "password123"
}
```

**Response `200`:**
```json
{
  "token": "<jwt_token>",
  "driver": {
    "_id": "...",
    "firstName": "Ravi",
    "lastName": "Kumar",
    "phone": "9876543210",
    "role": "driver",
    "driverStatus": "approved",
    "designation": "Cab Driver",
    "zones": ["North", "South"],
    "documents": {
      "aadhaarImage": "https://res.cloudinary.com/...",
      "panImage": "https://res.cloudinary.com/..."
    }
  }
}
```

**Error Cases:**
- `404` — Driver not found
- `403` — Driver not approved by admin yet. Show message: "Your account is pending admin approval."
- `401` — Invalid credentials

---

## 11. Driver Shared APIs

**Base path:** `/api/drivers`
**File:** `backend/controllers/driver/driverController.js`
**Route File:** `backend/routes/customerRoutes/driverRoutes.js`

These mirror `/api/driver` and are also accessible via customer routes module.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/drivers/register` | None | `registerDriver` | Same as `/api/driver/register` |
| POST | `/api/drivers/login` | None | `loginDriver` | Same as `/api/driver/login` |

---

## 12. Admin APIs

**Base path:** `/api/admin`
**File:** `backend/controllers/admin/adminController.js`
**Route File:** `backend/routes/adminRoutes/adminRouter.js`

---

### 12.1 Admin Auth

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/admin/login` | None | `adminController.adminLogin` | Admin login |

### `POST /api/admin/login`
**File:** `backend/controllers/admin/adminController.js → adminLogin`

**Body:**
```json
{
  "email": "admin@wave.com",
  "password": "adminPassword"
}
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Login successful.",
  "data": {
    "user": {
      "_id": "...",
      "name": "Admin",
      "email": "admin@wave.com",
      "accountType": "admin",
      "isActive": true,
      "lastLogin": "2026-03-02T10:00:00.000Z"
    },
    "token": "<jwt_token>"
  }
}
```

**Error Cases:**
- `400` — Email or password missing
- `401` — Invalid credentials
- `403` — Not an admin account or account deactivated

---

### 12.2 Admin Dashboard

**File:** `backend/controllers/admin/dashboardController.js`
**Route File:** `backend/routes/adminRoutes/dashboardRoutes.js`
All require Admin JWT token.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| GET | `/api/admin/dashboard/stats` | Admin | `getStats` | Platform overview stats |
| GET | `/api/admin/dashboard/revenue` | Admin | `getRevenueChart` | Monthly revenue chart |
| GET | `/api/admin/dashboard/ride-stats` | Admin | `getRideChart` | Daily ride count chart |
| GET | `/api/admin/dashboard/recent-rides` | Admin | `getRecentRides` | Recently completed rides |

---

#### `GET /api/admin/dashboard/stats`

**Response `200`:**
```json
{
  "success": true,
  "data": {
    "totalUsers": 1250,
    "totalDrivers": 85,
    "activeDrivers": 23,
    "totalRides": 4500,
    "completedRides": 4100,
    "cancelledRides": 145,
    "totalRevenue": 920000,
    "newUsersThisMonth": 120,
    "newDriversThisMonth": 8,
    "newRidesThisMonth": 450,
    "completedThisMonth": 410,
    "usersChange": "+12.5%",
    "driversChange": "+5.2%",
    "ridesChange": "+8.9%",
    "revenueChange": "+11.3%"
  }
}
```

---

#### `GET /api/admin/dashboard/revenue`

**Query Params:**

| Param | Default | Options |
|-------|---------|---------|
| `period` | `6m` | `7d`, `30d`, `6m`, `1y` |

**Response `200`:**
```json
{
  "success": true,
  "data": [
    { "month": "Jan", "year": 2026, "revenue": 78000, "rides": 320 },
    { "month": "Feb", "year": 2026, "revenue": 92000, "rides": 385 },
    { "month": "Mar", "year": 2026, "revenue": 105000, "rides": 420 }
  ]
}
```

---

#### `GET /api/admin/dashboard/ride-stats`

**Query Params:**

| Param | Default | Options |
|-------|---------|---------|
| `period` | `7d` | `7d`, `30d` |

**Response `200`:**
```json
{
  "success": true,
  "data": [
    { "date": "Mon", "rides": 45 },
    { "date": "Tue", "rides": 62 }
  ]
}
```

---

#### `GET /api/admin/dashboard/recent-rides`

**Query Params:**

| Param | Default | Description |
|-------|---------|-------------|
| `limit` | `10` | Number of most recent rides to return |

**Response `200`:**
```json
{
  "success": true,
  "data": [
    {
      "_id": "...",
      "customer": { "name": "John Doe" },
      "driver": { "name": "Ravi Kumar" },
      "pickupLocation": { "address": "MG Road" },
      "dropoffLocation": { "address": "Koramangala" },
      "totalFare": 250,
      "status": "completed",
      "createdAt": "..."
    }
  ]
}
```

---

### 12.3 Admin — Rides Management

**Base:** `/api/admin/rides`  All require Admin JWT.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| GET  | `/api/admin/rides/` | Admin | `rideController.getRides` | All rides (paginated, filterable) |
| GET  | `/api/admin/rides/:id` | Admin | `rideController.getRideById` | Ride detail |
| POST | `/api/admin/rides/book` | Admin | `rideController.bookRide` | Create a ride |
| GET  | `/api/admin/rides/my-rides` | Admin | `rideController.getMyBookings` | Rides list |
| PATCH | `/api/admin/rides/:id/assign` | Admin | `rideController.assignDriver` | Assign driver |
| PATCH | `/api/admin/rides/:id/cancel` | Admin | `rideController.cancelRide` | Cancel ride |
| GET  | `/api/admin/rides/available-drivers` | Admin | `rideController.getAvailableDrivers` | Available drivers list |

*(Same request/response shapes as the `/api/rides/*` section above)*

---

### 12.4 Admin — User Management

**Base:** `/api/admin/users`  All require Admin JWT.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/admin/users/search` | Admin | `customerController.searchRides` | Search rides |
| GET  | `/api/admin/users/estimate/fare` | Admin | `customerController.estimateFare` | Fare estimate |
| GET  | `/api/admin/users/my-bookings` | Admin | `customerController.getMyBookings` | Bookings |
| GET  | `/api/admin/users/:id` | Admin | `customerController.getRideById` | Get by ID |

---

### 12.5 Admin — Driver Management

**Base:** `/api/admin/drivers`  All require Admin JWT.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| POST | `/api/admin/drivers/register` | Admin | `driverController.registerDriver` | Register driver |
| POST | `/api/admin/drivers/login` | Admin | `driverController.loginDriver` | Driver login |

---

### 12.6 Admin — Notifications

**Base:** `/api/admin/notifications`  All require Admin JWT.

| Method | Endpoint | Auth | Controller | Description |
|--------|----------|------|-----------|-------------|
| GET   | `/api/admin/notifications` | Admin | `notificationController.getNotifications` | All notifications + stats |
| PATCH | `/api/admin/notifications/:id/read` | Admin | `notificationController.markRead` | Mark as read |

---

## 13. Booking Status Flow

```
[Customer creates booking]
         |
         v
    "requested"
         |
         |-- Driver calls /accept
         v
    "accepted"  ---------> "cancelled"  (customer calls /cancel,
         |                              only from requested or accepted)
         |-- Driver calls /arrive
         v
    "arrived"
         |
         |-- Driver verifies OTP + calls /start
         v
    "ongoing"
         |
         |-- Driver calls /complete
         v
    "completed"
         |
         |-- Customer calls /rate
         v
    customerRating saved
```

| Status | Triggered By | API Endpoint |
|--------|-------------|-------------|
| `requested` | Customer creates booking | `POST /api/bookings` |
| `accepted` | Driver accepts | `POST /api/bookings/:id/accept` |
| `arrived` | Driver arrives at pickup | `POST /api/bookings/:id/arrive` |
| `ongoing` | Driver starts ride | `POST /api/bookings/:id/start` |
| `completed` | Driver completes ride | `POST /api/bookings/:id/complete` |
| `cancelled` | Customer or admin cancels | `POST /api/bookings/:id/cancel` / `PATCH /api/rides/:id/cancel` |

---

## 14. Error Responses

All errors follow this shape:

```json
{
  "success": false,
  "message": "Human-readable error description"
}
```

| HTTP Code | Meaning | Common Causes |
|-----------|---------|---------------|
| `400` | Bad Request | Missing fields, invalid enum value, duplicate record |
| `401` | Unauthorized | No token, expired token, wrong password |
| `403` | Forbidden | Wrong role (e.g. customer calling driver route), deactivated account, driver not approved |
| `404` | Not Found | Booking/user/ride ID not found in DB |
| `500` | Server Error | Database error, Cloudinary error, unexpected exception |

---

## 15. Mobile Checklist

### Customer App

| # | Screen / Feature | Method | Endpoint |
|---|-----------------|--------|----------|
| 1 | Register screen | POST | `/api/auth/register` |
| 2 | Login screen | POST | `/api/auth/login` |
| 3 | Profile screen | GET | `/api/auth/me` |
| 4 | Logout | POST | `/api/auth/logout` |
| 5 | Search rides | POST | `/api/customer/search` |
| 6 | Fare estimate | GET | `/api/customer/estimate/fare?distance=10&rideType=car` |
| 7 | Create booking | POST | `/api/bookings` |
| 8 | My bookings list | GET | `/api/bookings/my` |
| 9 | Booking detail | GET | `/api/bookings/:id` |
| 10 | Live ride tracking (poll) | GET | `/api/bookings/:id/status` |
| 11 | Cancel booking | POST | `/api/bookings/:id/cancel` |
| 12 | Rate a ride | POST | `/api/bookings/:id/rate` |
| 13 | Notifications list | GET | `/api/notifications` |
| 14 | Mark notification read | PATCH | `/api/notifications/:id/read` |

---

### Driver App

| # | Screen / Feature | Method | Endpoint |
|---|-----------------|--------|----------|
| 1 | Register with documents | POST | `/api/driver/register` (multipart/form-data) |
| 2 | Login | POST | `/api/driver/login` |
| 3 | View available rides | GET | `/api/rides/?status=SCHEDULED` |
| 4 | Accept a ride | POST | `/api/bookings/:id/accept` |
| 5 | Mark arrived at pickup | POST | `/api/bookings/:id/arrive` |
| 6 | Start ride (after OTP verify) | POST | `/api/bookings/:id/start` |
| 7 | Complete ride | POST | `/api/bookings/:id/complete` |
| 8 | My rides history | GET | `/api/rides/my-rides` |
| 9 | Ride detail | GET | `/api/rides/:id` |
| 10 | Notifications | GET | `/api/notifications` |
| 11 | Mark notification read | PATCH | `/api/notifications/:id/read` |

---

### Admin Panel

| # | Screen / Feature | Method | Endpoint |
|---|-----------------|--------|----------|
| 1 | Admin login | POST | `/api/admin/login` |
| 2 | Dashboard overview | GET | `/api/admin/dashboard/stats` |
| 3 | Revenue chart | GET | `/api/admin/dashboard/revenue?period=6m` |
| 4 | Ride stats chart | GET | `/api/admin/dashboard/ride-stats?period=7d` |
| 5 | Recent rides | GET | `/api/admin/dashboard/recent-rides?limit=10` |
| 6 | All rides paginated | GET | `/api/admin/rides/?page=1&limit=20&status=All` |
| 7 | Ride detail | GET | `/api/admin/rides/:id` |
| 8 | Assign driver to ride | PATCH | `/api/admin/rides/:id/assign` |
| 9 | Cancel ride | PATCH | `/api/admin/rides/:id/cancel` |
| 10 | Get available drivers | GET | `/api/admin/rides/available-drivers` |
| 11 | Notifications | GET | `/api/admin/notifications` |
| 12 | Mark notification read | PATCH | `/api/admin/notifications/:id/read` |

---

## Quick Reference — All Paths

```
GET     /api/health

# AUTH
POST    /api/auth/register
POST    /api/auth/login
POST    /api/auth/logout                           [auth]
GET     /api/auth/me                               [auth]

# CUSTOMER
POST    /api/customer/search                       [auth]
GET     /api/customer/estimate/fare                [auth]
POST    /api/customer/book                         [auth]
GET     /api/customer/my-bookings                  [auth]
GET     /api/customer/:id                          [auth]

# RIDES
POST    /api/rides/book                            [auth]
GET     /api/rides/my-rides                        [auth]
GET     /api/rides/
GET     /api/rides/:id                             [auth]
PATCH   /api/rides/:id/assign
PATCH   /api/rides/:id/cancel
GET     /api/rides/available-drivers

# BOOKINGS
POST    /api/bookings                              [auth]
GET     /api/bookings/my                           [auth]
GET     /api/bookings/:id                          [auth]
POST    /api/bookings/:id/cancel                   [auth]
POST    /api/bookings/:id/rate                     [auth]
GET     /api/bookings/:id/status                   [auth]
POST    /api/bookings/:id/accept                   [auth] driver
POST    /api/bookings/:id/arrive                   [auth] driver
POST    /api/bookings/:id/start                    [auth] driver
POST    /api/bookings/:id/complete                 [auth] driver

# NOTIFICATIONS
GET     /api/notifications                         [auth]
PATCH   /api/notifications/:id/read               [auth]

# DRIVER (panel)
POST    /api/driver/register                       multipart/form-data
POST    /api/driver/login

# DRIVER (shared)
POST    /api/drivers/register                      multipart/form-data
POST    /api/drivers/login

# ADMIN
POST    /api/admin/login
GET     /api/admin/dashboard/stats                 [admin]
GET     /api/admin/dashboard/revenue               [admin]  ?period=7d|30d|6m|1y
GET     /api/admin/dashboard/ride-stats            [admin]  ?period=7d|30d
GET     /api/admin/dashboard/recent-rides          [admin]  ?limit=10
GET     /api/admin/rides/                          [admin]  ?page&limit&search&status
GET     /api/admin/rides/:id                       [admin]
POST    /api/admin/rides/book                      [admin]
GET     /api/admin/rides/my-rides                  [admin]
PATCH   /api/admin/rides/:id/assign                [admin]
PATCH   /api/admin/rides/:id/cancel                [admin]
GET     /api/admin/rides/available-drivers         [admin]
POST    /api/admin/users/search                    [admin]
GET     /api/admin/users/estimate/fare             [admin]
GET     /api/admin/users/my-bookings               [admin]
GET     /api/admin/users/:id                       [admin]
POST    /api/admin/drivers/register                [admin]
POST    /api/admin/drivers/login                   [admin]
GET     /api/admin/notifications                   [admin]
PATCH   /api/admin/notifications/:id/read         [admin]
```

---

## Notes for Mobile Integration

1. **Token Storage:** Store JWT in secure storage — Keychain (iOS) or EncryptedSharedPreferences (Android). Attach as `Authorization: Bearer <token>` header on every protected request.

2. **Driver Registration:** Must use `Content-Type: multipart/form-data`. Send document files as binary file fields.

3. **Driver Login:** Only returns `200` if admin has approved the driver. If `403` — show message: *"Your account is awaiting admin approval."*

4. **OTP for Ride Start:** When a booking is created (`POST /api/bookings`), a 6-digit OTP is auto-generated and saved in the DB (field `rideOtp`, hidden from API). Show the OTP to the customer in their app. The driver must enter/verify this OTP before calling `POST /api/bookings/:id/start`.

5. **Real-time Status:** A Socket.IO server is available at `notificationSocket.js`. For live ride tracking without polling, connect via WebSocket with the auth token. Until WebSockets are integrated, poll `GET /api/bookings/:id/status` every 3-5 seconds.

6. **Fare Calculation:** The `POST /api/bookings` expects the `totalFare` pre-calculated by the client. Use `GET /api/customer/estimate/fare?distance=X&rideType=Y` to get the estimate first.

7. **Payment:** Payment routes at `/api/payments` are currently stubbed (Stripe integration pending). For Razorpay integration, see `controllers/customer/reviewController.js` — it has `createOrder` and `confirmPayment` functions ready for wiring.

8. **Admin Seed:** Use `backend/scripts/seedAdmin.js` to create the initial admin user. Run: `node backend/scripts/seedAdmin.js`

9. **CORS:** The server allows any `localhost:*` origin in dev. For production mobile apps, set `FRONTEND_URL` in `.env` or configure CORS to allow your API gateway/domain.
