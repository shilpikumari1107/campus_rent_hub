const Item = require('../models/Item');
const { resolveItemImageUrl } = require('../utils/itemImageResolver');

function withResolvedImage(item) {
    if (!item) return item;
    return {
        ...item,
        image_url: resolveItemImageUrl(item.name, item.category, item.image_url),
    };
}

const getItems = async (req, res) => {
    try {
        const filters = {
            category: req.query.category,
            condition_level: req.query.condition_level,
            search: req.query.search
        };
        const items = await Item.findAll(filters);
        res.json(items.map(withResolvedImage));
    } catch (error) {
        console.error('Error fetching items:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const getItemById = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        res.json(withResolvedImage(item));
    } catch (error) {
        console.error('Error fetching item:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const createItem = async (req, res) => {
    try {
        const { name, description, category, condition_level, daily_rate, deposit_amount, image_url } = req.body;
        const owner_id = req.user.id; // from auth middleware

        if (!name || !category || !condition_level || daily_rate === undefined) {
            return res.status(400).json({ message: 'Please provide all required fields' });
        }

        const parsedDailyRate = parseFloat(daily_rate) || 0.00;
        const parsedDepositAmount = parseFloat(deposit_amount) || 0.00;

        const insertId = await Item.create({
            owner_id, name, description: description || '', category, condition_level, daily_rate: parsedDailyRate, deposit_amount: parsedDepositAmount, image_url
        });

        res.status(201).json({ message: 'Item created successfully', itemId: insertId });
    } catch (error) {
        console.error('Error creating item:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const updateItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (item.owner_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Item.update(req.params.id, req.body);
        res.json({ message: 'Item updated successfully' });
    } catch (error) {
        console.error('Error updating item:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const deleteItem = async (req, res) => {
    try {
        const item = await Item.findById(req.params.id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }

        if (item.owner_id !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }

        await Item.delete(req.params.id);
        res.json({ message: 'Item deleted successfully' });
    } catch (error) {
        console.error('Error deleting item:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { getItems, getItemById, createItem, updateItem, deleteItem };
