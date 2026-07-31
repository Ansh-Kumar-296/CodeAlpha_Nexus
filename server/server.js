import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import path from "path";
import http from "http";
import { Server } from "socket.io";

import connectDB from "./config/db.js";

import authRoutes from "./routes/authRoutes.js";
import userRoutes from "./routes/userRoutes.js";
import postRoutes from "./routes/postRoutes.js";
import commentRoutes from "./routes/commentRoutes.js";
import messageRoutes from "./routes/messageRoutes.js";
import storyRoutes from "./routes/storyRoutes.js";

dotenv.config();

const app = express();
const httpServer = http.createServer(app);

const allowedOrigins = [
  "http://localhost:5173",
  "https://code-alpha-nexus.vercel.app",
];

const corsOptions = {
  origin: (origin, callback) => {
    // Allows Postman, Thunder Client and server-to-server requests
    if (!origin) {
      return callback(null, true);
    }

    if (allowedOrigins.includes(origin)) {
      return callback(null, true);
    }

    return callback(
      new Error(`CORS blocked for origin: ${origin}`)
    );
  },
  credentials: true,
  methods: [
    "GET",
    "POST",
    "PUT",
    "PATCH",
    "DELETE",
    "OPTIONS",
  ],
  allowedHeaders: [
    "Content-Type",
    "Authorization",
  ],
};

const io = new Server(httpServer, {
  cors: corsOptions,
});

app.set("io", io);

app.use(cors(corsOptions));

app.use(express.json());

app.use(
  express.urlencoded({
    extended: true,
  })
);

app.use(
  "/uploads",
  express.static(
    path.join(process.cwd(), "uploads")
  )
);

app.use("/api/auth", authRoutes);
app.use("/api/users", userRoutes);
app.use("/api/posts", postRoutes);
app.use("/api/comments", commentRoutes);
app.use("/api/messages", messageRoutes);
app.use("/api/stories", storyRoutes);

app.get("/", (req, res) => {
  res.send("SocialSphere API Running...");
});

const onlineUsers = new Map();

io.on("connection", (socket) => {
  console.log(
    "Socket connected:",
    socket.id
  );

  socket.on("addUser", (userId) => {
    if (!userId) {
      return;
    }

    onlineUsers.set(
      userId.toString(),
      socket.id
    );

    socket.join(userId.toString());

    io.emit(
      "onlineUsers",
      Array.from(onlineUsers.keys())
    );
  });

  socket.on(
    "markDelivered",
    async ({ messageId, senderId }) => {
      try {
        const Message = (
          await import("./models/Message.js")
        ).default;

        const message =
          await Message.findByIdAndUpdate(
            messageId,
            {
              status: "delivered",
            },
            {
              new: true,
            }
          );

        if (message && senderId) {
          io.to(senderId.toString()).emit(
            "messageDelivered",
            {
              messageId,
            }
          );
        }
      } catch (error) {
        console.log(
          "Delivery status error:",
          error.message
        );
      }
    }
  );

  socket.on("disconnect", () => {
    for (const [
      userId,
      socketId,
    ] of onlineUsers.entries()) {
      if (socketId === socket.id) {
        onlineUsers.delete(userId);
        break;
      }
    }

    io.emit(
      "onlineUsers",
      Array.from(onlineUsers.keys())
    );

    console.log(
      "Socket disconnected:",
      socket.id
    );
  });
});

app.use((req, res) => {
  res.status(404).json({
    message: "Route not found",
  });
});

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    await connectDB();

    httpServer.listen(PORT, () => {
      console.log(
        `Server running on port ${PORT}`
      );
    });
  } catch (error) {
    console.error(
      "Server failed to start:",
      error.message
    );

    process.exit(1);
  }
};

startServer();