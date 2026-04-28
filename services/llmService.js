import { readLogs } from "../utils/logParser.js";
import { saveIncident, getPastIncidents } from "./memoryService.js";


const processLogs = (logs) => {
  let issues = [];
  let severity = "LOW";

  const timeoutCount = (logs.match(/timeout/gi) || []).length;

  if (timeoutCount > 0) {
    issues.push({
      root_cause: "Database connection timeout",
      occurrences: timeoutCount,
      fix: "Check DB server or increase timeout"
    });

    severity = timeoutCount > 3 ? "CRITICAL" : "HIGH";
  }

  
  const past = getPastIncidents();

  const similar = past.find(p =>
    p.root_cause &&
    logs.toLowerCase().includes(p.root_cause.toLowerCase())
  );

  if (similar) {
    issues.push({
      root_cause: "Repeated historical issue",
      fix: similar.fix
    });
  }

  
  if (issues.length > 0) {
    saveIncident({
      root_cause: issues[0].root_cause,
      fix: issues[0].fix
    });
  }

  return {
    summary:
      issues.length > 0
        ? "Repeated system failures detected"
        : "No major issues found",
    issues,
    severity,
    confidence: issues.length > 0 ? "90%" : "50%"
  };
};


export const analyzeLogs = async (filePath) => {
  const logs = readLogs(filePath);
  return processLogs(logs);
};


export const analyzeLogsFromText = async (logs) => {
  return processLogs(logs);
};