const sequelize = require("../core/orm.js");
const { DataTypes } = require("sequelize");

const Tasks = sequelize.define("Tasks", {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
  },
  title: {
    type: DataTypes.STRING,
    allowNull: false,
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true,
  },
  done: {
    type: DataTypes.BOOLEAN,
    defaultValue: false,
  },
  datetime: {
    type: DataTypes.DATE,
    allowNull: false,
  },
});

module.exports = Tasks;
