# EasyTicket

Smart Journey Discovery Platform.

EasyTicket helps people who cannot travel submit their cancellation intentions and helps other travellers discover matching journey opportunities. The platform does not facilitate ticket resale or transfer between strangers. It matches cancellation intentions with journey searches and directs users to authorised railway booking channels for actual booking.

Accounts, sign-in, role-based dashboards, contributor cancellation intentions, seeker journey searches, matching, in-app notifications, and the admin dashboard are included. Deployment is not.

## Technology stack

**Frontend**

- React
- Vite
- JavaScript
- Tailwind CSS
- React Router DOM
- Axios
- Lucide React

**Backend**

- Java 21
- Spring Boot 3.5
- Maven
- Spring Web
- Spring Data JPA
- Spring Security
- Spring Validation
- MySQL
- Flyway
- JWT authentication (jjwt) with server-side revocation

**Testing**

- JUnit 5
- Mockito (via `spring-boot-starter-test`)
- Postman, or any HTTP client, against `GET /api/health`

## Folder structure

```
EasyTicket/
├── frontend/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── routes/
│       ├── services/
│       ├── hooks/
│       ├── context/
│       ├── utils/
│       └── styles/
├── backend/
│   └── src/main/java/com/easyticket/
│       ├── config/
│       ├── controller/
│       ├── dto/
│       ├── entity/
│       ├── enums/
│       ├── exception/
│       ├── repository/
│       ├── security/
│       ├── service/
│       │   └── impl/
│       └── EasyTicketApplication.java
├── docs/
├── .env.example
└── README.md
```

## Prerequisites

- Node.js 20 or newer, and npm
- JDK 21
- Maven 3.9 or newer
- MySQL 8 or newer

## MySQL setup

Create the database:

```sql
CREATE DATABASE easyticket_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

Copy the environment template and set your own database username and password. Do not commit `.env`.

```bash
cp .env.example .env
```

Spring Boot does not read `.env` on its own. Export the variables before starting the API:

```bash
set -a
source .env
set +a
```

Quote `DB_PASSWORD` in `.env` if it contains spaces or shell characters.

## Backend

From the repository root, with the variables above exported:

```bash
cd backend
mvn spring-boot:run
```

The API listens on `http://localhost:8080`.

Health check:

```bash
curl http://localhost:8080/api/health
```

Expected response:

```json
{
  "status": "UP",
  "application": "EasyTicket"
}
```

Run tests:

```bash
cd backend
mvn test
```

Tests use an in-memory H2 database and do not touch MySQL. Starting the application does need MySQL. Flyway creates `users`, `revoked_tokens`, `cancellation_intentions`, `journey_searches`, `notifications`, and `admin_audit_logs` on startup and does not delete existing rows.

A cancellation intention stays `ACTIVE` only while its journey date is still ahead. Before a contributor reads or withdraws intentions, and again every day at 00:05, one update marks `ACTIVE` rows whose journey date is before today as `EXPIRED`. Withdrawn rows are left as they are. An expired or withdrawn intention cannot be withdrawn again, and withdrawing never deletes the row. An intention is not a confirmed seat.

A journey search stays `ACTIVE` on its journey date and afterwards only until that date passes. Before a seeker reads or cancels searches, and again every day at 00:05, one update marks `ACTIVE` rows whose journey date is before today as `EXPIRED`. Cancelled rows are left as they are. An expired or cancelled search cannot be cancelled again, and cancelling never deletes the row. A saved search is a request for matching information, not a confirmed seat.

A match is calculated when a seeker or contributor opens their match list. It is not stored. Both records must be `ACTIVE`, on the same journey date that is today or later, in the same travel class, and on the same origin and destination after trimming spaces and ignoring letter case. Different station names stay different. Creating an intention or a search makes it visible on the next read. Withdrawing, cancelling, or expiring either record removes that match on the next read. A match is a potential cancellation overlap, not a confirmed seat, and contact details are not included.

An administrator can read live counts, paged users, intentions, and searches. Account enablement and intention withdrawal require a reason and are appended to `admin_audit_logs`. The application does not provide a way to edit or delete those log rows. An administrator cannot disable their own account or the last enabled administrator, and cannot change a role from the status request. Intention and search responses do not include email, phone, or ticket credentials. A contributor withdrawal cannot be restored; an administrator withdrawal can, while the journey date is still ahead.

Opening a match list does not create a notification. A notice is stored once, after a new intention or search is saved, for each person in a valid pair. The same pair is not notified again. Each person can mark one notice or all of their notices as read. Reading does not delete the row. If the intention is withdrawn or the search is cancelled or expired, the notice stays and is marked as no longer active. Contributors and seekers see only their own notices. Admin accounts cannot open this inbox. Email, phone, PNR, and ticket credentials are not stored in a notice.

Access tokens last 15 minutes unless `JWT_EXPIRATION` is changed. Send them as `Authorization: Bearer <token>`. The browser keeps the token in `sessionStorage`, or in `localStorage` when Remember me is checked. Either place is readable by scripts on the page, so a future cookie session would need CSRF protection. Passwords are not stored in the browser.

## Initial admin

Public registration accepts only `CONTRIBUTOR` and `SEEKER`. To create the first admin, export all three variables and start the API once:

```bash
export ADMIN_EMAIL=owner@example.com
export ADMIN_PASSWORD='a-long-password'
export ADMIN_FULL_NAME='Platform Owner'
```

The password must be 8 to 72 characters. If that email is already an admin, startup leaves it unchanged. If it belongs to another role, startup stops. Remove the three variables after the account exists. There is no public admin-creation endpoint.

## Frontend

From the repository root:

```bash
cd frontend
npm install
npm run dev
```

The app listens on `http://localhost:5173`. Vite reads `VITE_API_BASE_URL` from the root `.env`.

Production build:

```bash
cd frontend
npm run build
```

## API base URL

`http://localhost:8080`

The frontend calls it through the Axios client in `frontend/src/services/api.js`.
