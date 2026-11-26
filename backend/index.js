const express = require("express");
const threadsRouter = require("./routes/posts");

const app = express();
const PORT = 3000;

app.use(express.json());
app.use("/posts", threadsRouter);

app.use((req, res) => {
  res.status(404).json({ error: "Page Not Found" });
});

app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
});
