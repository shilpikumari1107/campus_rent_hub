/**
 * One-time (or occasional) script: rewrite image_url using the name/category resolver.
 * Keeps Amazon and other non-Unsplash URLs when the title does not match a keyword rule.
 *
 * Usage: node syncItemImages.js
 */
const pool = require('./config/db');
const { resolveItemImageUrl } = require('./utils/itemImageResolver');

async function run() {
    try {
        const [rows] = await pool.execute(
            'SELECT id, name, category, image_url FROM items ORDER BY id'
        );
        for (const row of rows) {
            const next = resolveItemImageUrl(row.name, row.category, row.image_url);
            if (next !== row.image_url) {
                await pool.execute('UPDATE items SET image_url = ? WHERE id = ?', [next, row.id]);
                console.log(`Updated #${row.id} ${row.name}`);
            }
        }
        console.log('Done.');
        process.exit(0);
    } catch (e) {
        console.error(e);
        process.exit(1);
    }
}

run();
