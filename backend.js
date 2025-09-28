const express = require("express");
const multer = require("multer");
const fs = require("fs");
const path = require("path");
const archiver = require("archiver");
const cors = require("cors");
const upload = multer({ dest: "uploads/" });
const app = express();
const PORT = 3000;

app.use(cors());

// POST /upload
app.post(
  "/upload",
  upload.fields([{ name: "jsFile" }, { name: "pkgFile" }]),
  (req, res) => {
    const { botToken, chatId } = req.body;
    const jsFile = req.files["jsFile"][0];
    const pkgFile = req.files["pkgFile"]?.[0];

    const outputDir = `output_${Date.now()}`;
    fs.mkdirSync(outputDir);

    // --- Create logger.js ---
    const loggerCode = `
    const fs = require("fs");
    
    // --- Create log file with current date-time ---
    const date = new Date();
    const pad = (n) => n.toString().padStart(2, "0");
    const logFileName = \`app_\${date.getFullYear()}-\${pad(date.getMonth()+1)}-\${pad(date.getDate())}_\${pad(date.getHours())}-\${pad(date.getMinutes())}-\${pad(date.getSeconds())}.log\`;
    const logStream = fs.createWriteStream(logFileName, { flags: "a" });
    
    // --- Use built-in fetch (Node 18+) ---
    async function sendTelegram(msg) {
      try {
        await fetch(\`https://api.telegram.org/bot${botToken}/sendMessage\`, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ chat_id: "${chatId}", text: msg })
        });
      } catch (err) {
        logStream.write("[ERROR] Failed to send Telegram message: " + err + "\\n");
      }
    }
    
    const originalLog = console.log;
    console.log = function(...args) {
      const msg = args.join(" ");
    
      if (msg.startsWith("$msg ")) {
        // Write only to log file
        const cleanMsg = msg.replace("$msg ", "").trim();
        logStream.write(cleanMsg + "\\n");
      } else if (msg.startsWith("$msg_tele ")) {
        // Send only to Telegram
        const cleanMsg = msg.replace("$msg_tele ", "").trim();
        sendTelegram(cleanMsg);
      } else {
        // Ignore normal logs completely (don’t log, don’t send)
        return;
      }
    };
    `;
    
    fs.writeFileSync(path.join(outputDir, "logger.js"), loggerCode);

    // --- Rewrite user’s JS file ---
    const userCode = fs.readFileSync(jsFile.path, "utf-8");
    const modifiedCode = `
// Auto-injected logger import
require("./logger.js");

${userCode}
`;
    fs.writeFileSync(path.join(outputDir, jsFile.originalname), modifiedCode);

    // --- Handle package.json (if provided) ---
    if (pkgFile) {
      // Copy user package.json as-is (don’t force node-fetch)
      fs.copyFileSync(pkgFile.path, path.join(outputDir, "package.json"));
    } else {
      // Create minimal package.json without dependencies
      const pkg = {
        name: "injected-project",
        version: "1.0.0",
        main: jsFile.originalname
      };
      fs.writeFileSync(path.join(outputDir, "package.json"), JSON.stringify(pkg, null, 2));
    }

    // --- Zip the folder ---
    const zipPath = `${outputDir}.zip`;
    const output = fs.createWriteStream(zipPath);
    const archive = archiver("zip", { zlib: { level: 9 } });

    output.on("close", () => {
      res.download(zipPath, "injected_project.zip", () => {
        fs.rmSync(outputDir, { recursive: true, force: true });
        fs.unlinkSync(zipPath);
      });
    });

    archive.pipe(output);
    archive.directory(outputDir, "injected_project"); // keep folder inside zip
    archive.finalize();
  }
);

app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
