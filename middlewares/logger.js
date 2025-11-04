const fs = require("fs").promises;
const path = require("path");

async function logger(req, res, next) {
  try {
    if (req.url === "/favicon.ico") {
      return next();
    }
    const logsDir = path.join(__dirname, "..", "logs");

    try {
      await fs.access(logsDir);
    } catch {
      await fs.mkdir(logsDir);
    }

    const today = new Date();
    const dateStr = today.toISOString().split("T")[0];
    const logFile = path.join(logsDir, `${dateStr}.log`);

    const timestamp = today.toISOString();

    // Intercepter la fin de la réponse pour logger le bon status code
    res.on("finish", async () => {
      try {
        const logMessage = `${timestamp} | ${req.ip} | ${req.method} | ${req.originalUrl} | ${res.statusCode}\n`;
        await fs.appendFile(logFile, logMessage);
      } catch (error) {
        console.error("Erreur lors de l'écriture du log:", error);
      }
    });

    next();
  } catch (error) {
    console.error("Erreur dans le logger:", error);
    next();
  }
}

module.exports = logger;
