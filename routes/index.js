var express = require("express");
var router = express.Router();

/* GET home page. */
router.get("/", function (req, res, next) {
  res.json({
    message: "Bienvenue sur l'API RESTful",
    endpoints: {
      tasks: "/tasks",
      tasksList: "/tasks/list/:page",
      tasksFilter: "/tasks/filter/:filter/:value",
    },
  });
});

module.exports = router;
