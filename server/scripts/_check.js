const pool = require('../config/db');
require('dotenv').config({ path: require('path').join(__dirname, '..', '.env') });

async function clean() {
  console.log('🧹 Cleaning all tables...');
  await pool.query('SET FOREIGN_KEY_CHECKS = 0');
  const tables = ['payments','deliveries','order_items','orders','customers','drivers','menu_items','restaurants'];
  for (const t of tables) {
    await pool.query(`DELETE FROM ${t}`);
    console.log(`  ✅ Cleared ${t}`);
  }
  await pool.query('SET FOREIGN_KEY_CHECKS = 1');
  console.log('🧹 Done! All tables empty.');
  process.exit();
}
clean().catch(e => { console.error(e.message); process.exit(1); });
