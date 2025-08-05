import express from "express";
import { createServer as createHttpServer } from "http";
import cors from "cors";
import dotenv from "dotenv";

// Import routes
import { handleDemo } from "./routes/demo";
import { githubAuth, githubCallback, githubUser } from "./routes/auth";

dotenv.config();

export function createServer() {
  const app = express();
  
  app.use(cors());
  app.use(express.json());
  app.use(express.urlencoded({ extended: true }));

  // API routes
  app.get("/api/ping", (req, res) => {
    res.json({ message: "pong" });
  });

  app.get("/api/demo", handleDemo);

  // GitHub OAuth routes
  app.get("/auth/github", githubAuth);
  app.get("/auth/callback", githubCallback);
  app.get("/api/user", githubUser);

  return app;
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const app = createServer();
  const server = createHttpServer(app);
  const port = process.env.PORT || 3001;
  
  server.listen(port, () => {
    console.log(`Server running on port ${port}`);
  });
}
