const pool = require("./config/db");

async function test() {
  try {
    const [rows] = await pool.query("SELECT 1");
    console.log("✅ DB Connected");
  } catch (err) {
    console.error("❌ DB Error:", err.message);
  }
}

test();
