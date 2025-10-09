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

app.post(
  "/upload",
  upload.fields([{ name: "jsFiles" }, { name: "pkgFile" }]),
  (req, res) => {
    const { botToken, chatId } = req.body;
    const jsFiles = req.files["jsFiles"];
    const pkgFile = req.files["pkgFile"]?.[0];

    if (!jsFiles || jsFiles.length === 0) {
      return res.status(400).send("No JS files received");
    }

    const outputDir = `output_${Date.now()}`;
    fs.mkdirSync(outputDir);

    // Create logger.js
    const loggerCode = `
    const fs = require("fs");

    const date = new Date();
    const pad = (n) => n.toString().padStart(2, "0");
    const logFileName = \`app_\${date.getFullYear()}-\${pad(date.getMonth()+1)}-\${pad(date.getDate())}_\${pad(date.getHours())}-\${pad(date.getMinutes())}-\${pad(date.getSeconds())}.log\`;
    const logStream = fs.createWriteStream(logFileName, { flags: "a" });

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
        logStream.write(msg.replace("$msg ", "").trim() + "\\n");
      } else if (msg.startsWith("$msg_tele ")) {
        sendTelegram(msg.replace("$msg_tele ", "").trim());
      } else {
        return;
      }
    };
    `;

    fs.writeFileSync(path.join(outputDir, "logger.js"), loggerCode);

    // Process all JS files
    jsFiles.forEach((file) => {
      const userCode = fs.readFileSync(file.path, "utf-8");
      const modifiedCode = `
// Auto-injected logger import
require("./logger.js");
${userCode}
      `;
      // Preserve original filename structure if needed
      fs.writeFileSync(path.join(outputDir, file.originalname), modifiedCode);
    });

    // Handle package.json
    if (pkgFile) {
      fs.copyFileSync(pkgFile.path, path.join(outputDir, "package.json"));
    } else {
      const pkg = {
        name: "injected-project",
        version: "1.0.0",
        main: jsFiles[0].originalname
      };
      fs.writeFileSync(
        path.join(outputDir, "package.json"),
        JSON.stringify(pkg, null, 2)
      );
    }

    // Zip the folder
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
    archive.directory(outputDir, "injected_project");
    archive.finalize();
  }
);

app.listen(PORT, () =>
  console.log(`🚀 Server running at http://localhost:${PORT}`)
);
