import express from "express";

const app = express();
app.use(express.json());

const KEY = process.env.OPENWEATHER_KEY;

// Two routes built from one recipe: /api/weather (now) and /api/forecast (next days)
for (const kind of ["weather", "forecast"]) {
  app.get(`/api/${kind}`, async (req, res) => {
    const city = String(req.query.city || "").trim();
    if (!city) {
      return res.status(400).json({ message: "City is required" });
    }

    try {
      const url = `https://api.openweathermap.org/data/2.5/${kind}?q=${encodeURIComponent(city)}&units=metric&appid=${KEY}`;
      const response = await fetch(url);
      const data = await response.json();
      res.status(response.status).json(data);
    } catch (err) {
      res.status(502).json({ message: "Weather service unreachable" });
    }
  });
}

// Favourites, kept in memory (they reset when the server restarts)
let favorites = ["London"];

app.get("/api/favorites", (req, res) => {
  res.json(favorites);
});

app.post("/api/favorites", (req, res) => {
  const city = String(req.body?.city || "").trim();
  if (!city) {
    return res.status(400).json({ message: "City is required" });
  }
  if (!favorites.includes(city)) favorites.push(city);
  res.status(201).json(favorites);
});

// NEW: the page's "x" button removes a favourite
app.delete("/api/favorites/:city", (req, res) => {
  favorites = favorites.filter((c) => c !== req.params.city);
  res.json(favorites);
});

app.listen(3001, () => console.log("Server running on http://localhost:3001"));