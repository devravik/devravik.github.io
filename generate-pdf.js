const { spawn, execFileSync } = require("child_process");
const http = require("http");
const fs = require("fs");
const os = require("os");
const path = require("path");

function findChromeBinary() {
  const candidates = ["google-chrome", "chromium-browser", "chromium"];
  for (const bin of candidates) {
    try {
      execFileSync("which", [bin], { stdio: "ignore" });
      return bin;
    } catch (_) {}
  }
  throw new Error(`No Chrome/Chromium binary found (tried: ${candidates.join(", ")})`);
}

const profiles = [
  { slug: "backend", filename: "Ravi-K-Gupta-Resume.pdf", copyAs: "Ravi-K-Gupta-Resume-backend.pdf" },
  { slug: "php-laravel", filename: "Ravi-K-Gupta-Resume-php-laravel.pdf" },
  { slug: "fullstack", filename: "Ravi-K-Gupta-Resume-fullstack.pdf" },
  { slug: "laravel-vue", filename: "Ravi-K-Gupta-Resume-laravel-vue.pdf" },
  { slug: "golang-nextjs", filename: "Ravi-K-Gupta-Resume-golang-nextjs.pdf" },
  { slug: "laravel-react", filename: "Ravi-K-Gupta-Resume-laravel-react.pdf" },
  { slug: "golang", filename: "Ravi-K-Gupta-Resume-golang.pdf" },
  { slug: "lead-backend", filename: "Ravi-K-Gupta-Resume-lead-backend.pdf" },
  { slug: "python-fastapi", filename: "Ravi-K-Gupta-Resume-python-fastapi.pdf" },
  { slug: "nodejs-express-nextjs", filename: "Ravi-K-Gupta-Resume-nodejs-express-nextjs.pdf" },
];

const server = http.createServer((req, res) => {
  const urlPath = req.url.split("?")[0];
  let filePath = path.join(__dirname, urlPath === "/" ? "index.html" : urlPath);

  const ext = path.extname(filePath).toLowerCase();
  const mimeTypes = {
    ".html": "text/html",
    ".js": "text/javascript",
    ".mjs": "text/javascript",
    ".css": "text/css",
    ".json": "application/json",
    ".png": "image/png",
    ".jpg": "image/jpeg",
    ".webp": "image/webp",
    ".svg": "image/svg+xml",
    ".txt": "text/plain",
    ".yaml": "text/yaml",
    ".yml": "text/yaml",
  };

  fs.readFile(filePath, (err, content) => {
    if (err) {
      res.writeHead(404);
      res.end("File not found");
    } else {
      res.writeHead(200, { "Content-Type": mimeTypes[ext] || "text/plain" });
      res.end(content, "utf-8");
    }
  });
});

server.listen(0, "127.0.0.1", async () => {
  const port = server.address().port;
  const chromeBin = findChromeBinary();
  const snapCommonDir = path.join(os.homedir(), "snap", "chromium", "common");
  const stagingBase = fs.existsSync(snapCommonDir) ? snapCommonDir : os.tmpdir();
  const stagingDir = fs.mkdtempSync(path.join(stagingBase, "pdf-gen-"));
  console.log(`PDF Server running on port ${port} using ${chromeBin}...`);

  let failed = 0;
  for (const item of profiles) {
    const outputPath = path.join(__dirname, "assets", item.filename);
    const stagingPath = path.join(stagingDir, item.filename);
    const targetUrl = `http://127.0.0.1:${port}/?profile=${item.slug}`;

    console.log(`Generating PDF for profile [${item.slug}] -> assets/${item.filename}`);

    await new Promise((resolve) => {
      const chromeProc = spawn(
        chromeBin,
        [
          "--headless=new",
          "--disable-gpu",
          "--no-sandbox",
          "--disable-dev-shm-usage",
          "--no-pdf-header-footer",
          "--virtual-time-budget=5000",
          `--print-to-pdf=${stagingPath}`,
          targetUrl,
        ],
        { stdio: ["ignore", "ignore", "pipe"] }
      );

      let stderr = "";
      chromeProc.stderr.on("data", (chunk) => {
        stderr += chunk.toString();
      });

      const timer = setTimeout(() => {
        try {
          chromeProc.kill("SIGKILL");
        } catch (_) {}
        console.warn(`Timeout waiting for ${item.filename}`);
        resolve();
      }, 30000);

      chromeProc.on("close", (code) => {
        clearTimeout(timer);
        if (code !== 0) {
          console.warn(`Chrome exited with code ${code} for ${item.filename}`);
        }
        if (fs.existsSync(stagingPath) && fs.statSync(stagingPath).size > 10000) {
          fs.copyFileSync(stagingPath, outputPath);
          fs.unlinkSync(stagingPath);
          if (item.copyAs) {
            const copyPath = path.join(__dirname, "assets", item.copyAs);
            fs.copyFileSync(outputPath, copyPath);
            console.log(`Copied ${item.filename} -> assets/${item.copyAs}`);
          }
        } else {
          failed++;
          console.error(`Failed to generate ${item.filename} (missing or empty output)`);
          if (stderr.trim()) console.error(stderr.trim());
        }
        resolve();
      });

      chromeProc.on("error", (err) => {
        clearTimeout(timer);
        failed++;
        console.error(`Failed to launch ${chromeBin} for ${item.filename}:`, err.message);
        resolve();
      });
    });
  }

  fs.rmSync(stagingDir, { recursive: true, force: true });
  if (failed > 0) {
    console.error(`${failed} of ${profiles.length} PDF(s) failed to generate.`);
    process.exit(1);
  }
  console.log(`All ${profiles.length} targeted PDF resumes generated successfully!`);
  process.exit(0);
});
