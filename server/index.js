require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const helmet = require("helmet");
const { rateLimit } = require("express-rate-limit");

const app = express();
app.use(cors());
app.use(helmet());
app.use(express.json());
app.use("/api/auth", rateLimit({ windowMs: 15 * 60 * 1000, max: 50 }));

app.get("/", (req, res) => res.send("Server is running"));
app.use("/api/auth", require("./routes/auth"));
app.use("/api/accounts", require("./routes/accounts"));
app.use("/api/transactions", require("./routes/transactions"));

// unknown route
app.use((req, res) => res.status(404).json({ message: "Route not found" }));
// unexpected error
app.use((err, req, res, next) => res.status(500).json({ message: "Something went wrong" }));

mongoose.connect(process.env.MONGO_URI)
  .then(() => {
    console.log("MongoDB connected");
    app.listen(process.env.PORT, () => console.log("Server started"));
  })
  .catch((err) => console.log(err.message));