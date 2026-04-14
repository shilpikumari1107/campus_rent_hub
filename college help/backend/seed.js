const bcrypt = require('bcryptjs');
const pool = require('./config/db');
const { resolveItemImageUrl } = require('./utils/itemImageResolver');

async function seedDB() {
    try {
        console.log('Seeding database with name-matched preview images...');

        await pool.execute('DELETE FROM users');
        await pool.execute('DELETE FROM items');
        await pool.execute('DELETE FROM bookings');

        const salt = await bcrypt.genSalt(10);
        const passHash = await bcrypt.hash('password123', salt);

        // CREATE USERS
        const userNames = ['Shilpi', 'Afifa', 'Aastha', 'Agrim', 'Thrishanth'];
        const userIds = [];
        
        for (let i = 0; i < userNames.length; i++) {
            const name = userNames[i];
            const email = `${name.toLowerCase()}@jnv.edu`;
            const role = i === 0 ? 'admin' : 'student';
            const [result] = await pool.execute(
                'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
                [name, email, passHash, role]
            );
            userIds.push(result.insertId);
        }

        const [shilpiId, afifaId, aasthaId, agrimId, thrishanthId] = userIds;

        // ITEMS LIST
        const items = [
            // Academic & Study
            { owner: shilpiId, name: 'Scientific Calculator', desc: 'Casio fx-991EX ClassWiz, fully functional.', cat: 'electronics', cond: 'good', rate: 20, dep: 200 },
            { owner: afifaId, name: 'Engineering Textbooks (DSA, Physics, Maths)', desc: 'Set of essential 1st and 2nd year engineering textbooks.', cat: 'book', cond: 'fair', rate: 10, dep: 100 },
            { owner: aasthaId, name: 'Lab Kits (Electronics, Mechanical)', desc: 'Basic electronic components and mini motors for practicals.', cat: 'lab_equipment', cond: 'good', rate: 30, dep: 300 },
            { owner: agrimId, name: 'Notes / Printed Study Material', desc: 'CS core subjects handwritten and printed notes. Strictly for copying.', cat: 'book', cond: 'fair', rate: 0, dep: 50 },

            // Electronics & Gadgets (optional `img` keeps non-Unsplash product shots)
            {
                owner: thrishanthId,
                name: 'Extension Board',
                desc: 'Ambrane 6-Socket Power Plate with USB/Type-C ports and surge protection.',
                cat: 'electronics',
                cond: 'good',
                rate: 15,
                dep: 100,
            },
            { owner: shilpiId, name: 'Electric Kettle', desc: 'Pigeon 1.5 Litre electric kettle for making instant noodles or coffee.', cat: 'electronics', cond: 'new', rate: 25, dep: 250 },
            { owner: afifaId, name: 'Table Lamp', desc: 'Rechargeable LED table study lamp with flexible neck.', cat: 'electronics', cond: 'good', rate: 10, dep: 150 },
            { owner: aasthaId, name: 'Power Bank', desc: 'Mi 10000mAh Power Bank with fast charging.', cat: 'electronics', cond: 'good', rate: 20, dep: 300 },
            { owner: agrimId, name: 'Bluetooth Speaker', desc: 'JBL Go 2 portable waterproof speaker.', cat: 'electronics', cond: 'new', rate: 50, dep: 500 },

            // Utility Items
            {
                owner: thrishanthId,
                name: 'Iron Box',
                desc: "Preethi Candy dry iron. Don't burn your clothes.",
                cat: 'other',
                cond: 'fair',
                rate: 20,
                dep: 200,
            },
            { owner: shilpiId, name: 'Tool Kit (Screwdriver Set)', desc: 'Multipurpose screwdriver and wrench kit for basic repairs.', cat: 'tool', cond: 'good', rate: 15, dep: 150 },
            { owner: afifaId, name: 'Measuring Instruments (Lab Tools)', desc: 'Vernier Caliper and Screw Gauge set.', cat: 'lab_equipment', cond: 'good', rate: 25, dep: 200 },
            { owner: aasthaId, name: 'Drying Stand', desc: 'Foldable cloth drying stand for balcony use.', cat: 'other', cond: 'fair', rate: 10, dep: 100 },

            // Travel & Temporary Use
            { owner: agrimId, name: 'Travel Backpack', desc: 'Wildcraft 45L rucksack for weekend treks.', cat: 'other', cond: 'good', rate: 40, dep: 400 },
            { owner: thrishanthId, name: 'Trolley Suitcase', desc: 'Medium size Skybags trolley. Perfect for semester breaks.', cat: 'other', cond: 'new', rate: 60, dep: 800 },
            { owner: shilpiId, name: 'Duffle Bag', desc: 'Nike gym/travel duffle bag.', cat: 'other', cond: 'good', rate: 30, dep: 250 },

            // Lifestyle & Activity
            { owner: afifaId, name: 'UNO Cards / Playing Cards', desc: 'Standard UNO deck. Perfect for late night hostal games.', cat: 'other', cond: 'poor', rate: 0, dep: 50 },
            { owner: aasthaId, name: 'Badminton Racket', desc: 'Yonex Carbonex combo with a shuttle box.', cat: 'other', cond: 'good', rate: 30, dep: 300 },
            { owner: agrimId, name: 'Yoga Mat', desc: 'Anti-slip Nivia yoga mat. Cleaned and sanitized.', cat: 'other', cond: 'new', rate: 10, dep: 100 },
        ];

        for (const item of items) {
            const imageUrl = resolveItemImageUrl(item.name, item.cat, item.img);
            await pool.execute(
                'INSERT INTO items (owner_id, name, description, category, condition_level, daily_rate, deposit_amount, is_available, image_url) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)',
                [item.owner, item.name, item.desc, item.cat, item.cond, item.rate, item.dep, true, imageUrl]
            );
        }

        console.log('Database seeded successfully.');
        
        console.log('\n--- Test accounts (Shilpi = admin, sees user-level analytics) ---');
        for (const name of userNames) {
            const role = name === userNames[0] ? 'admin' : 'student';
            console.log(`Login: ${name.toLowerCase()}@jnv.edu | Password: password123 | ${role}`);
        }

        process.exit(0);
    } catch (err) {
        console.error('Seeding Error:', err);
        process.exit(1);
    }
}

seedDB();
