const movieForm = document.getElementById("movieForm");
const movieMessage = document.getElementById("movieMessage");

function setMessage(text, type = "") {
  movieMessage.textContent = text;
  movieMessage.className = `message ${type}`.trim();
}

movieForm.addEventListener("submit", async (event) => {
  event.preventDefault();
  setMessage("Saving movie...");

  const formData = new FormData(movieForm);

  try {
    const response = await fetch("/api/movies", {
      method: "POST",
      body: formData
    });

    const data = await response.json();

    if (!response.ok) {
      throw new Error(data.message || "Movie upload failed");
    }

    movieForm.reset();
    setMessage("Movie added successfully.", "success");
  } catch (error) {
    setMessage(error.message, "error");
  }
});
