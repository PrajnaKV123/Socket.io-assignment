const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const userRoutes = require("./routes/users");
const transactionRoutes = require("./routes/transactions");
const socketHandler = require("./socket");

const app = express();
app.use(express.json());

const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: "*" }
});

// Routes
app.use("/users", userRoutes);
app.use("/transactions", transactionRoutes(io));

// Socket
socketHandler(io);

server.listen(3000, () => {
  console.log("Server running on port 3000");
});