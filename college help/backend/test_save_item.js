async function testSaveItem() {
    try {
        console.log('Logging in...');
        const loginRes = await fetch('http://localhost:5000/api/auth/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                email: 'shilpi@jnv.edu',
                password: 'password123'
            })
        });
        
        if (!loginRes.ok) {
            throw new Error(`Login failed: ${await loginRes.text()}`);
        }
        
        const loginData = await loginRes.json();
        const token = loginData.token;
        console.log('Logged in, got token:', token.substring(0, 20) + '...');

        console.log('Adding new item...');
        const itemRes = await fetch('http://localhost:5000/api/items', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${token}`
            },
            body: JSON.stringify({
                name: 'Apple MacBook Pro M3',
                description: 'Brand new MacBook Pro M3 for intensive programming.',
                category: 'electronics',
                condition_level: 'new',
                daily_rate: 1500.00,
                deposit_amount: 5000.00,
                image_url: 'https://images.unsplash.com/photo-1517336714731-489689fd1ca8'
            })
        });

        if (!itemRes.ok) {
            throw new Error(`Item save failed: ${await itemRes.text()}`);
        }

        const itemData = await itemRes.json();
        console.log('Item creation response:', itemData);
        console.log('SUCCESS: Data is saving to database properly.');
    } catch (err) {
        console.error('FAILED to save data:', err.message);
    }
}

testSaveItem();
