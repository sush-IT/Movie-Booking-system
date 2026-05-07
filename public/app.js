const movieList = document.getElementById("movieList");
const movieSelect = document.getElementById("movieSelect");
const timeSelect = document.getElementById("timeSelect");
const bookingForm = document.getElementById("bookingForm");
const bookingList = document.getElementById("bookingList");
const message = document.getElementById("message");
const refreshBookings = document.getElementById("refreshBookings");

const showTimes = ["10:00 AM", "1:30 PM", "5:00 PM", "8:00 PM"];

function setMessage(text, type = "", target = message) {
  target.textContent = text;
  target.className = `message ${type}`.trim();
}

function renderMovies(movies) {
  movieList.innerHTML = movies
    .map(
      (movie) => `
        <article class="movie-card">
          <div class="poster-wrap">
            <img src="${movie.poster || "https://via.placeholder.com/600x800?text=Movie+Poster"}" alt="${movie.title} poster" />
          </div>
          <div class="movie-card-body">
            <h3>${movie.title}</h3>
            <p>${movie.genre}</p>
            <p>Show: ${movie.time}</p>
          </div>
        </article>
      `
    )
    .join("");

  movieSelect.innerHTML = movies
    .map((movie) => `<option value="${movie.title}">${movie.title}</option>`)
    .join("");
}

function renderTimes() {
  timeSelect.innerHTML = showTimes
    .map((time) => `<option value="${time}">${time}</option>`)
    .join("");
}

function renderBookings(bookings) {
  if (!bookings.length) {
    bookingList.innerHTML = "<p>No bookings yet.</p>";
    return;
  }

  bookingList.innerHTML = bookings
    .map(
      (booking) => `
        <div class="booking-item">
          <strong>${booking.name} - ${booking.movie}</strong>
          <span>Email: ${booking.email}</span><br />
          <span>Time: ${booking.showTime}</span><br />
          <span>Seats: ${booking.seats}</span>
        </div>
      `
    )
    .join("");
}

async function loadMovies() {
  const response = await fetch("/api/movies");
  if (!response.ok) {
    movieList.innerHTML = "<p>Unable to load movies right now.</p>";
    movieSelect.innerHTML = "";
    return;
  }

  const movies = await response.json();
  renderMovies(movies);
}

async function loadBookings() {
  const response = await fetch("/api/bookings");
  if (!response.ok) {
    bookingList.innerHTML = "<p>Unable to load bookings right now.</p>";
    return;
  }

  const bookings = await response.json();
  renderBookings(bookings);
}

bookingForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("Saving booking...", "");

  const formData = new FormData(bookingForm);
  const payload = Object.fromEntries(formData.entries());
  payload.seats = Number(payload.seats);

  try {
    const response = await fetch("/api/bookings", {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify(payload)
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Booking failed");
    }

    bookingForm.reset();
    document.querySelector('input[name="seats"]').value = 1;
    setMessage("Booking confirmed successfully.", "success");
    await loadBookings();
  } catch (error) {
    setMessage(error.message, "error");
  }
});

refreshBookings.addEventListener("click", loadBookings);

renderTimes();
loadMovies();
loadBookings();
