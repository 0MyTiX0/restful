const sequelize = require("../core/orm.js");
const { DataTypes } = require("sequelize");
const bcrypt = require("bcrypt");
require("dotenv").config();

const User = sequelize.define(
  "User",
  {
    id: {
      type: DataTypes.INTEGER,
      primaryKey: true,
      autoIncrement: true,
    },
    username: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    email: {
      type: DataTypes.STRING,
      allowNull: false,
      unique: true,
    },
    password: {
      type: DataTypes.STRING,
      allowNull: false,
    },
  },
  {
    hooks: {
      async beforeCreate(user) {
        const salt = 12;
        user.password = await bcrypt.hash(user.password, salt);
      },
    },
  }
);

module.exports = User;
