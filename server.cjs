const express = require("express");
const path = require("path");

const app = express();

// Serve static files from the dist folder
app.use(express.static(path.join(__dirname, "dist")));

// Handle all SPA routes
app.get("*", (req, res) => {
  res.sendFile(path.join(__dirname, "dist", "index.html"));
});

// Required for Railway
const port = process.env.PORT || 3000;
app.listen(port, () => {
  console.log(`Frontend running on port ${port}`);
});
