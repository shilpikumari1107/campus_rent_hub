const Booking = require('../models/Booking');
const Item = require('../models/Item');

const createBooking = async (req, res) => {
    try {
        const { item_id, start_date, end_date } = req.body;
        const borrower_id = req.user.id;

        if (!item_id || !start_date || !end_date) {
            return res.status(400).json({ message: 'Missing required fields' });
        }

        const item = await Item.findById(item_id);
        if (!item) {
            return res.status(404).json({ message: 'Item not found' });
        }
        
        if (item.owner_id === borrower_id) {
            return res.status(400).json({ message: 'You cannot book your own item' });
        }

        const isAvailable = await Booking.checkAvailability(item_id, start_date, end_date);
        if (!isAvailable) {
            return res.status(409).json({ message: 'Item is not available for the selected dates' });
        }

        // Calculate total price based on dates
        const start = new Date(start_date);
        const end = new Date(end_date);
        const days = Math.ceil((end - start) / (1000 * 60 * 60 * 24)) + 1;
        const total_price = (days * Number(item.daily_rate)) + Number(item.deposit_amount);

        const bookingId = await Booking.create(item_id, borrower_id, start_date, end_date, total_price);

        res.status(201).json({ message: 'Booking created successfully', bookingId, total_price });
    } catch (error) {
        console.error('Error creating booking:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

const getUserBookings = async (req, res) => {
    try {
        const bookings = await Booking.findByBorrower(req.user.id);
        res.json(bookings);
    } catch (error) {
        console.error('Error fetching user bookings:', error);
        res.status(500).json({ message: 'Server Error' });
    }
};

module.exports = { createBooking, getUserBookings };
