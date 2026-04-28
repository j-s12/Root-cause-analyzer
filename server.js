import dotenv from "dotenv";
dotenv.config();

import express from "express";
import cors from "cors";
import analyzeRoute from "./routes/analyze.js";
import { WebSocketServer } from "ws";
import { analyzeLogsFromText } from "./services/llmService.js";

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use("/analyze", analyzeRoute);

// Start HTTP server
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});


let clients = [];
global.clients = clients;


const wss = new WebSocketServer({ port: 8080 });

wss.on("connection", (ws) => {
  console.log("🔌 WebSocket client connected");

 
  clients.push(ws);

  ws.on("message", async (message) => {
    try {
      const logs = message.toString();

      const result = await analyzeLogsFromText(logs);

      ws.send(JSON.stringify(result));

    } catch (err) {
      ws.send(JSON.stringify({ error: err.message }));
    }
  });

  
  ws.on("close", () => {
    console.log("❌ Client disconnected");
    clients = clients.filter(c => c !== ws);
    global.clients = clients; // keep updated
  });
});