import express from "express";
import multer from "multer";
import axios from "axios";
import fs from "fs";
import unzipper from "unzipper";
import path from "path";

import {
  analyzeLogs,
  analyzeLogsFromText
} from "../services/llmService.js";

const router = express.Router();
const upload = multer({ dest: "uploads/" });


router.post("/", upload.single("logfile"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a log file"
      });
    }

    const result = await analyzeLogs(req.file.path);
    res.json({ result });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});


router.get("/github", async (req, res) => {
  try {
    const { url } = req.query;

    if (!url) {
      return res.status(400).json({ error: "URL is required" });
    }

    const response = await axios.get(url);
    const result = await analyzeLogsFromText(response.data);

    res.json({ result });

  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post("/project", upload.single("project"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        error: "Please upload a ZIP file"
      });
    }

    const extractPath = "uploads/extracted";

    if (!fs.existsSync(extractPath)) {
      fs.mkdirSync(extractPath, { recursive: true });
    }

    await fs.createReadStream(req.file.path)
      .pipe(unzipper.Extract({ path: extractPath }))
      .promise();

    const files = fs.readdirSync(extractPath);
    let logs = "";

    files.forEach(file => {
      if (file.endsWith(".log") || file.endsWith(".txt")) {
        logs += fs.readFileSync(
          path.join(extractPath, file),
          "utf-8"
        ) + "\n";
      }
    });

    const result = await analyzeLogsFromText(logs);
    res.json({ result });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post("/webhook", async (req, res) => {
  try {
    console.log("GitHub webhook received");

    // If no pipeline/logs available → just acknowledge
    if (!req.body || !req.body.head_commit) {
      return res.json({
        message: "Webhook received (no log data to analyze)"
      });
    }

    const logs = `
      Commit: ${req.body.head_commit.message}
    `;

    const result = await analyzeLogsFromText(logs);

    if (global.clients) {
      global.clients.forEach(c => c.send(JSON.stringify(result)));
    }

    res.json({ result });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.post("/pipeline", async (req, res) => {
  try {
    const { stages } = req.body;

    if (!stages || stages.length === 0) {
      return res.status(400).json({
        error: "No pipeline data provided"
      });
    }

    let logs = "";

    stages.forEach(stage => {
      logs += `Stage: ${stage.name}\n`;

      if (stage.error) {
        logs += `Error: ${stage.error}\n`;
      } else {
        logs += `Status: SUCCESS\n`;
      }

      logs += "\n";
    });

    const result = await analyzeLogsFromText(logs);

    if (global.clients) {
      global.clients.forEach(c => c.send(JSON.stringify(result)));
    }

    res.json({ result });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


router.get("/pipeline-status", async (req, res) => {
  res.json({
    connected: false,
    message: "No CI/CD pipeline connected"
  });
});

export default router;