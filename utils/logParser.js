import fs from "fs";

export const readLogs = (filePath) => {
  const data = fs.readFileSync(filePath, "utf-8");

  return data.slice(0, 4000); // limit size
};