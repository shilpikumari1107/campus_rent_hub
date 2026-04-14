const fs = require('fs');
const mysql = require('mysql2/promise');
const path = require('path');
require('dotenv').config();

async function initDB() {
    try {
        const connection = await mysql.createConnection({
            host: process.env.DB_HOST || 'localhost',
            user: process.env.DB_USER || 'root',
            password: process.env.DB_PASS !== undefined ? process.env.DB_PASS : 'Shilpi0708@jnv',
            multipleStatements: true
        });

        const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf-8');
        console.log('Executing schema.sql...');
        
        await connection.query(schema);
        console.log('Database and tables created successfully.');
        
        await connection.end();
    } catch (error) {
        console.error('Error initializing database:', error);
        process.exit(1);
    }
}

initDB();
