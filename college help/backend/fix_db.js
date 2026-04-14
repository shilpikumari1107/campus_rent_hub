const pool = require('./config/db');

async function fixDB() {
    try {
        console.log('Fixing Database schema for image_url length...');
        
        // Change image_url size to TEXT to allow longer URLs
        await pool.execute('ALTER TABLE items MODIFY COLUMN image_url TEXT');
        console.log('Modified image_url column in items table to TEXT');
        
        await pool.execute('ALTER TABLE item_images MODIFY COLUMN image_url TEXT');
        console.log('Modified image_url column in item_images table to TEXT');
        
        process.exit(0);
    } catch (err) {
        console.error('Altering Error:', err);
        process.exit(1);
    }
}

fixDB();
