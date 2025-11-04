const { Sequelize } = require("sequelize");

const sequelize = new Sequelize("restful", "root", "", {
  host: "localhost",
  dialect: "mysql",
});

module.exports = sequelize;
