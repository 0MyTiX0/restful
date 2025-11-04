const sequelize = require("../core/orm.js");

const Tasks = require("./tasks.js");
const User = require("./user.js");

Tasks.belongsTo(User);
User.hasMany(Tasks);

sequelize.sync({ alter: true });

module.exports = {
  Tasks,
  User,
  sequelize,
};
