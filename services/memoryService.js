import fs from "fs";

const filePath = "./data/incidents.json";

export const saveIncident = (incident) => {
  const data = JSON.parse(fs.readFileSync(filePath, "utf-8"));
  data.push(incident);
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2));
};

export const getPastIncidents = () => {
  return JSON.parse(fs.readFileSync(filePath, "utf-8"));
};