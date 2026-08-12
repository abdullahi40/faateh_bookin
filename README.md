# Faateh Booking Backend

Backend-ka mashruuca `Faateh Booking` waa API RESTful oo loo dhisay Node.js, Express, iyo Prisma. Mashruucan wuxuu maamulaa:

- Diiwaangelinta iyo galitaanka isticmaalaha
- Abuuridda iyo aruurinta hoteelada
- Maamulka qolalka iyo sawirro
- Samaynta iyo raadinta booking-yada
- Lacag-bixinta deposit-ka iyada oo la adeegsanayo Zaad, EVC+, iyo Sahal
- Soo rogista rasiidhka lacag-bixinta iyo xisaabaadka host-ka

## Faa'iidada backend-ka

- API dhameystiran oo u adeega mobile ama web frontend
- Prisma ORM oo la xidhiidha PostgreSQL
- Authentication JWT based
- Upload sawirro Cloudinary iyada oo loo maro multer
- Taageero booking online iyo offline

## Farsamada la isticmaalay

- Node.js (ES Modules)
- Express.js
- Prisma ORM
- PostgreSQL
- Cloudinary (upload images)
- bcrypt, jsonwebtoken, express-validator
- multer

## Qaabka mashruuca

- `server.js` — entry point-ka server-ka
- `src/app.js` — Express app iyo routing
- `src/routes/` — API routes
- `src/controllers/` — controllers oo codsiyada ka maamula
- `src/services/` — adeegyada ganacsiga (business logic)
- `src/middleware/` — auth, error handling, validation, upload
- `src/config/` — Prisma iyo Cloudinary config
- `prisma/schema.prisma` — model-yada iyo schema database
- `prisma/migrations/` — migrations database

## Sida loo rakibo

1. Gali folder-ka backend:

```bash
cd back-end
```

2. Ku rakib dependencies:

```bash
npm install
```

3. Samee `.env` file oo ka buuxi xogta:

```env
DATABASE_URL=postgresql://USER:PASSWORD@HOST:PORT/DATABASE
JWT_SECRET=your_jwt_secret
CLOUDINARY_CLOUD_NAME=...
CLOUDINARY_API_KEY=...
CLOUDINARY_API_SECRET=...
CORS_ORIGIN=http://localhost:3000
```

4. Samee Prisma client:

```bash
npm run prisma:generate
```

5. Socodsii migrations:

```bash
npm run prisma:migrate
```

6. (Ikhtiyaar) Seed database:

```bash
npm run seed
```

## Sidee loo ordaa

```bash
nodemon server.js
```

Haddii aad rabto horumarinta live reloading:

```bash
npm run dev
```

## API-yada Muhiimka ah

### Auth

- `POST /api/auth/register` — Diiwaangeli user cusub
- `POST /api/auth/login` — Gal user
- `GET /api/auth/me` — Soo qaado macluumaadka user-ka (JWT required)

### Hotels

- `GET /api/hotels` — Liiska hoteelada
- `GET /api/hotels/:hotelId` — Faahfaahinta hoteel
- `POST /api/hotels` — Abuuri hoteel (HOST/ADMIN)
- `PATCH /api/hotels/:hotelId` — Cusbooneysii hoteel (HOST/ADMIN)
- `DELETE /api/hotels/:hotelId` — Ka saar hoteel (HOST/ADMIN)

### Rooms

- Qolalka waxaa lagu maamulaa routes `src/routes/room.routes.js` iyada oo la adeegsanayo hoteel iyo host

### Bookings

- `POST /api/bookings` — User-ka wuxuu sameyn karaa booking online
- `GET /api/bookings/my-bookings` — Liiska booking-yada user-ka
- `GET /api/bookings/:id/payment` —/Get payment info marka booking-ku u baahan yahay deposit
- `PATCH /api/bookings/:id/cancel` — Jooji booking
- `GET /api/bookings/host/list` — Host ama admin-ka liiska booking-yada hotel-kiisa
- `PATCH /api/bookings/:id/host-status` — Host-ka wuxuu beddeli karaa status booking
- `POST /api/bookings/host/offline` — Host-ka wuxuu abuuri karaa booking offline

### Payments

- `GET /api/payments/methods` — Hel hababka lacag-bixinta (Sahal, EVC+, Zaad)
- `POST /api/payments/deposit` — Samee deposit booking payment
  - Isticmaal `multipart/form-data`
  - `senderNumber`, `method`, `transactionReference`, `bookingId`
  - Ku dar ilaa 2 sawir rasiidh ah

## Xogta muhiimka ah ee payment

- `PaymentMethod` enum: `EVC_PLUS`, `ZAAD`, `SAHAL`
- `PaymentStatus` enum: `PENDING`, `PARTIALLY_PAID`, `PAID`, `FAILED`, `REFUNDED`
- Booking status-ka cusub: `PENDING_PAYMENT`, `IN_BOOKING`, `CONFIRMED`, `CANCELLED`, `COMPLETED`
- Site fee-ga waxaa laga xisaabiyaa `totalAmount` ee booking-ka, ma aha `depositAmount`
- Booking-ka deposit-ka hadda waa `30%` oo ka mid ah total amount
- Site fee-ga hadda waa `10%` oo total amount, tusaale `room price $50 x 5 nights = $250`, site fee = `$25`
- Host hoteelka wuxuu kaydin karaa `paymentAccounts` si user-ku u arko xisaabaadka ku habboon

## Notes

- Sawirro waxaa lagu keydiyaa Cloudinary, waxayna u kala go’aan `hotel images`, `room images`, iyo `payment receipts`
- JWT waa laga helaa `Authorization: Bearer <token>`

## Isbadaladii Cusub

- Waxaa lagu daray `PaymentAccount` iyo `PaymentReceipt` model-yada Prisma.
- Host-ka hotel-ka wuxuu kaydin karaa xisaabaadka lacag bixinta (`paymentAccounts`) sida Zaad, EVC+, iyo Sahal.
- Booking deposit workflow-ka hadda wuxuu taageeraa upload ilaa 2 sawir rasiidh ah.
- `POST /api/payments/deposit` wuxuu aqbalaa `multipart/form-data` si uu u qaato `senderNumber`, `method`, `transactionReference`, `bookingId`, iyo rasiidhka sawirada.
- `GET /api/bookings/:id/payment` hadda wuxuu soo celiyaa `hotelPaymentAccounts`, `paymentMethods`, iyo faahfaahinta payment-ka la xiriira.
- Marka lacagta deposit la diro, booking-ka wuxuu dhacaa `paymentStatus: PARTIALLY_PAID` iyo `status: IN_BOOKING`.
- Booking-ka hadda wuxuu xisaabiyaa 30% deposit online iyo 10% site fee.
- Booking model-ka waxaa lagu daray `siteFeeAmount`, `hotelPayoutAmount`, iyo `siteFeePaid`.
- Admin dashboard-ka wuxuu ka heli karaa liiska booking-yada dhammaan macmiisha, status-yada, iyo fee-ga site-ka.
- Admin wuxuu calaamadin karaa markii site fee la bixiyay adigoo isticmaalaya `PATCH /api/admin/bookings/:id/site-fee`.

## Sidee u shaqeeyaa mashruuca

1. User wuu is diiwaan galinayaa si uu u helo token.
2. User wuxuu fiirinayaa hoteelada iyo qolalka.
3. Markuu user-ku sameeyo booking, booking-ka wuxuu noqdaa `PENDING_PAYMENT` oo deposit ayaa la sugayaa.
4. User wuxuu galaa `payment checkout`, wuxuu dooranayaa `ZAAD`, `EVC+`, ama `SAHAL`, wuxuuna galiyaa lambarka lacag bixinta iyo transaction reference.
5. User wuxuu soo galiyaa ilaa laba sawir rasiidh ah.
6. Markii lacagta la diro, system-ku wuxuu kaydiyaa payment iyo rasiidka, wuxuuna cusbooneysiiyaa booking status-ka `PARTIALLY_PAID` iyo `IN_BOOKING`.
7. Host-ka ayaa ka xaqiijin kara lacagta, kadibna wuxuu beddelaa status-ka booking-ka ilaa `CONFIRMED`.

## gunanad team faateh

Waxaad ka dhiiban kartaan fikirkiina filka Readme mashruuca bookin system
waad mahad santihiin
