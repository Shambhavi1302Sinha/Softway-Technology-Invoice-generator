# Invoice Generator

Invoice generator built with **MySQL + Express + React + Node.js**, modeled after the structure of the template on `invoice-generator.com`.

## Features

- Invoice metadata (number, issue date, due date)
- From / Bill To / Ship To sections
- Dynamic line items (description, quantity, rate, amount)
- Tax, shipping, and discount modes (percent, flat, off)
- Currency selector
- Notes and terms
- Auto-calculated subtotal and total
- Save/update invoice in MySQL
- Download invoice PDF

## Project Structure

```text
.
|-- client
|   `-- React + Vite frontend
|-- server
|   `-- Express + MySQL API
`-- package.json
```

## Setup

1. Install dependencies:

```bash
npm run install:all
```

2. Configure environment:

- Copy `server/.env.example` to `server/.env`
- Set your MySQL connection values:

```env
PORT=5000
DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=
DB_NAME=mydb
```

3. Make sure your MySQL server is running on `127.0.0.1:3306`.

4. Run development servers:

```bash
npm run dev
```

- Frontend: `http://localhost:5173`
- Backend: `http://localhost:5000`

The backend creates the `mydb` database and the `invoices` table automatically if your MySQL user has permission to create databases and tables.

## API Endpoints

- `GET /api/health`
- `POST /api/invoices`
- `GET /api/invoices`
- `GET /api/invoices/:id`
- `PUT /api/invoices/:id`
- `DELETE /api/invoices/:id`
- `GET /api/invoices/:id/pdf`
