# Movie Booking System

A simple movie booking system built with:

- HTML
- CSS
- JavaScript
- Node.js + Express
- MongoDB + Mongoose

## Features

- View available movies
- Fill booking form
- Save booking data to MongoDB
- Show recent bookings on the page
- Add new movies from the admin panel in the footer
- Upload and display movie poster images

## Setup

1. Install dependencies:

```bash
npm install
```

2. Create a `.env` file:

```env
PORT=3000
MONGODB_URI=mongodb://127.0.0.1:27017/movie_booking
```

3. Start the server:

```bash
npm start
```

4. Open:

```text
http://localhost:3000
```

## API Endpoints

- `GET /api/movies`
- `POST /api/movies`
- `GET /api/bookings`
- `POST /api/bookings`
