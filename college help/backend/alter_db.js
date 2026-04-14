const pool = require('./config/db');

async function alterDB() {
    try {
        console.log('Altering Database...');
        
        // Check if column exists first or just alter table
        try {
            await pool.execute('ALTER TABLE items ADD COLUMN image_url VARCHAR(500) DEFAULT "https://images.unsplash.com/photo-1546410531-bb4caa6b424d?auto=format&fit=crop&q=80&w=600"');
            console.log('Added image_url to items table');
        } catch (err) {
            if (err.code === 'ER_DUP_FIELDNAME') {
                console.log('image_url column already exists');
            } else {
                throw err;
            }
        }
        
        process.exit(0);
    } catch (err) {
        console.error('Altering Error:', err);
        process.exit(1);
    }
}

alterDB();
