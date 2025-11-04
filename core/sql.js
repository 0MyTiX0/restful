const mysql = require("mysql2/promise");

async function getConnection() {
  return mysql.createConnection({
    host: "127.0.0.1",
    user: "root",
    password: "",
    database: "restful",
  });
}

module.exports = {
  getConnection,
};
