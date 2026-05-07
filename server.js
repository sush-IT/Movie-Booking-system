const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
require("dotenv").config();

const Booking = require("./models/Booking");
const Movie = require("./models/Movie");

const app = express();
const PORT = process.env.PORT || 3000;
const uploadsDir = path.join(__dirname, "public", "uploads");

if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    cb(null, `${uniqueSuffix}${path.extname(file.originalname)}`);
  }
});

const upload = multer({ storage });

const defaultMovies = [
  { title: "Inception", genre: "Sci-Fi", time: "10:00 AM", poster: "https://images.unsplash.com/photo-1489599849927-2ee91cede3ba?auto=format&fit=crop&w=900&q=80" },
  { title: "Interstellar", genre: "Drama", time: "5:00 PM", poster: "https://images.unsplash.com/photo-1460881680858-30d872d5b530?auto=format&fit=crop&w=900&q=80" },
  { title: "The Dark Knight", genre: "Thriller", time: "8:00 PM", poster: "https://images.unsplash.com/photo-1509316785289-025f5b846b35?auto=format&fit=crop&w=900&q=80" }
];

app.use(cors());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "public", "uploads")));
app.use(express.static("public"));

app.get("/api/movies", async (req, res) => {
  try {
    const movies = await Movie.find().sort({ createdAt: -1 });
    res.json(movies);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch movies" });
  }
});

app.get("/api/bookings", async (req, res) => {
  try {
    const bookings = await Booking.find().sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch bookings" });
  }
});

app.post("/api/movies", upload.single("poster"), async (req, res) => {
  try {
    const { title, genre, time } = req.body;
    const poster = req.file ? `/uploads/${req.file.filename}` : "";

    if (!title || !genre || !time) {
      return res.status(400).json({ message: "Title, genre, and time are required" });
    }

    const movie = await Movie.create({
      title,
      genre,
      time,
      poster
    });

    res.status(201).json({
      message: "Movie added successfully",
      movie
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to add movie" });
  }
});

app.post("/api/bookings", async (req, res) => {
  try {
    const { name, email, movie, showTime, seats } = req.body;

    if (!name || !email || !movie || !showTime || !seats) {
      return res.status(400).json({ message: "All fields are required" });
    }

    const booking = await Booking.create({
      name,
      email,
      movie,
      showTime,
      seats
    });

    res.status(201).json({
      message: "Booking confirmed",
      booking
    });
  } catch (error) {
    res.status(500).json({ message: "Failed to create booking" });
  }
});

async function startServer() {
  try {
    const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/movie_booking";
    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB");
    const existingMovies = await Movie.countDocuments();
    if (existingMovies === 0) {
      await Movie.insertMany(defaultMovies);
      console.log("Seeded default movies");
    }
  } catch (error) {
    console.warn("MongoDB connection failed. The app will still start, but bookings will not save.");
    console.warn(error.message);
  }

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
