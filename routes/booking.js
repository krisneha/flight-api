const express = require('express');
const router = express.Router();
const SelectedFlight = require('../models/SelectedFlight');
const Booking = require('../models/Booking');
const Flight = require('../models/Flight');
const Traveller = require('../models/Traveller');

/**
 * @swagger
 * tags:
 *   name: Bookings
 *   description: Booking management API
 */

/**
 * @swagger
 * /api/booking:
 *   post:
 *     summary: Create a booking
 *     tags: [Bookings]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchId:
 *                 type: string
 *                 description: Unique identifier for the search (optional, will use first available)
 *                 example: "DEL-BLR-20230615"
 *     responses:
 *       200:
 *         description: Booking successfully created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Booking'
 *       400:
 *         description: No travellers found for this booking
 *       404:
 *         description: No selected flight found
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res) => {
  try {
    // Find the selected flight with populated flight and travellers
    const selectedFlight = await SelectedFlight.findOne()
      .populate('flight')
      .populate('travellers');
    
    if (!selectedFlight || !selectedFlight.flight) {
      return res.status(404).json({ msg: 'No selected flight found' });
    }

    // Check if we have travellers
    if (!selectedFlight.travellers || selectedFlight.travellers.length === 0) {
      return res.status(400).json({ msg: 'No travellers found for this booking' });
    }

    // Generate a unique booking ID
    const bookingId = `BK${Date.now()}${Math.floor(1000 + Math.random() * 9000)}`;

    // Create booking with locked price
    const newBooking = new Booking({
      bookingId,
      flight: selectedFlight.flight._id,
      travellers: selectedFlight.travellers.map(t => t._id),
      totalPrice: selectedFlight.flight.price, // Lock the price
      status: 'CONFIRMED'
    });

    const booking = await newBooking.save();

    // Return the booking details
    const bookingDetails = await Booking.findById(booking._id)
      .populate('flight')
      .populate('travellers');

    res.json(bookingDetails);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;

/**
 * @swagger
 * components:
 *   schemas:
 *     Booking:
 *       type: object
 *       required:
 *         - bookingId
 *         - flight
 *         - travellers
 *         - totalPrice
 *         - status
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the booking
 *         bookingId:
 *           type: string
 *           description: Unique booking identifier
 *         flight:
 *           $ref: '#/components/schemas/Flight'
 *         travellers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Traveller'
 *         totalPrice:
 *           type: number
 *           description: Total price of the booking (locked at time of booking)
 *         bookingDate:
 *           type: string
 *           format: date-time
 *           description: Date when the booking was made
 *         status:
 *           type: string
 *           enum: [PENDING, CONFIRMED, CANCELLED]
 *           description: Current status of the booking
 *         paymentStatus:
 *           type: string
 *           enum: [PENDING, PAID, FAILED]
 *           description: Payment status of the booking
 *       example:
 *         bookingId: "BK16869840001234"
 *         flight: {}
 *         travellers: []
 *         totalPrice: 7200
 *         bookingDate: "2023-06-15T10:30:00Z"
 *         status: "CONFIRMED"
 *         paymentStatus: "PENDING"
 */