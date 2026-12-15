const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const http = require("http");                 // normal Node server (Socket.IO needs it)
const { Server } = require("socket.io");      // real-time library
require("dotenv").config();

const app = express();

app.use(cors());          // lets the frontend talk to us
app.use(express.json());  // lets us read JSON sent by the frontend

mongoose
  .connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 10000 })
  .then(() => console.log("MongoDB connected ✅"))
  .catch((err) => console.log("DB ERROR:", err.message));

app.get("/", (req, res) => res.send("API is runn0ing"));
app.get("/api/health", (req, res) =>
  res.json({
    ok: true,
    db: mongoose.connection.readyState === 1 ? "connected" : "NOT connected",
  })
);
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/tasks", require("./routes/taskRoutes"));

// Wrap express in a normal server so Socket.IO can share it
const server = http.createServer(app);
const io = new Server(server, { cors: { origin: "*" } });

// Make io usable inside route files
app.set("io", io);

io.on("connection", (socket) => {
  // Each user joins a private room named after their id
  socket.on("join", (userId) => socket.join(userId));
});

// server.listen (not app.listen) so real-time works
server.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);