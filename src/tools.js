import "dotenv/config";
import { exec } from "child_process";
import { promises as fs } from "fs";
import path from "path";
import axios from "axios";

export async function writeFile(filePath, content) {
  const dir = path.dirname(filePath);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(filePath, content, "utf-8");
  return `✓ File written: ${filePath}`;
}

export async function readFile(filePath) {
  const content = await fs.readFile(filePath, "utf-8");
  return content;
}

export async function createDirectory(dirPath) {
  await fs.mkdir(dirPath, { recursive: true });
  return `✓ Directory created: ${dirPath}`;
}

export async function executeCommand(cmd) {
  return new Promise((resolve) => {
    exec(cmd, { maxBuffer: 1024 * 1024 * 10 }, (error, stdout, stderr) => {
      if (error) {
        resolve(`Error: ${error.message}\n${stderr}`.trim());
      } else {
        resolve((stdout || "Command executed successfully").trim());
      }
    });
  });
}

export async function fetchWebpage(url) {
  try {
    const { data } = await axios.get(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 Chrome/120.0.0.0 Safari/537.36",
        Accept: "text/html,application/xhtml+xml",
      },
      responseType: "text",
      timeout: 10000,
    });
    // Return first 3000 chars to stay within token limits
    return typeof data === "string" ? data.substring(0, 3000) : JSON.stringify(data).substring(0, 3000);
  } catch (err) {
    return `Could not fetch ${url}: ${err.message}`;
  }
}
