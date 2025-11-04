const createError = require("http-errors");
const express = require("express");
const path = require("path");
const dotenv = require("dotenv");
dotenv.config();
const cookieParser = require("cookie-parser");
const logger = require("./middlewares/logger");
const authenticateToken = require("./middlewares/authenticateToken");
const indexRouter = require("./routes/index");
const usersRouter = require("./routes/tasks");
const authRouter = require("./routes/auth");

const app = express();

// Configuration des vues commentée car on utilise une API JSON
// app.set("views", path.join(__dirname, "views"));
// app.set("view engine", "pug");

app.use(logger);
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, "public")));

// Routes publiques (sans authentification)
app.use("/auth", authRouter);

// Routes protégées (avec authentification)
app.use("/", authenticateToken, indexRouter);
app.use("/tasks", authenticateToken, usersRouter);

app.use(function (req, res, next) {
  next(createError(404));
});

app.use(function (err, req, res, next) {
  res.status(err.status || 500);
  res.json({
    error: {
      message: err.message,
      status: err.status || 500,
      // Afficher la stack trace seulement en développement
      ...(req.app.get("env") === "development" && { stack: err.stack }),
    },
  });
});

module.exports = app;
