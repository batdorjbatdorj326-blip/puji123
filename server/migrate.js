const fs = require("fs");
const path = require("path");
const mysql = require("mysql2/promise");

(async () => {
  const conn = await mysql.createConnection({
    host: "127.0.0.1",
    port: 3306,
    user: "root",
    password: "",
    multipleStatements: true,
  });
  const sql = fs.readFileSync(path.join(__dirname, "schema.sql"), "utf8");
  await conn.query(sql);
  console.log("Migration амжилттай: atlas database, users, tasks хүснэгтүүд үүслээ");
  await conn.end();
})().catch((err) => {
  console.error("Migration алдаа:", err.code, err.message);
  process.exit(1);
});