const express = require('express');
const router = express.Router();
const Flight = require('../models/Flight');
const SelectedFlight = require('../models/SelectedFlight');

/**
 * @swagger
 * tags:
 *   name: Flights
 *   description: Flight search and selection API
 */

/**
 * @swagger
 * /api/flights:
 *   get:
 *     summary: Get flights with filters
 *     tags: [Flights]
 *     parameters:
 *       - in: query
 *         name: origin
 *         schema:
 *           type: string
 *         description: Origin airport code (e.g., DEL)
 *       - in: query
 *         name: destination
 *         schema:
 *           type: string
 *         description: Destination airport code (e.g., BLR)
 *       - in: query
 *         name: minPrice
 *         schema:
 *           type: integer
 *         description: Minimum price filter
 *       - in: query
 *         name: maxPrice
 *         schema:
 *           type: integer
 *         description: Maximum price filter
 *       - in: query
 *         name: stops
 *         schema:
 *           type: string
 *         description: Comma-separated stops filter (e.g., "0,1")
 *       - in: query
 *         name: airline
 *         schema:
 *           type: string
 *         description: Comma-separated airline codes (e.g., "AI,6E")
 *       - in: query
 *         name: departureFrom
 *         schema:
 *           type: string
 *         description: Departure time from (format: HH:MM, e.g., "18:00")
 *       - in: query
 *         name: departureTo
 *         schema:
 *           type: string
 *         description: Departure time to (format: HH:MM, e.g., "23:00")
 *     responses:
 *       200:
 *         description: List of flights matching the criteria
 *         content:
 *           application/json:
 *             schema:
 *               type: array
 *               items:
 *                 $ref: '#/components/schemas/Flight'
 *       500:
 *         description: Server error
 */
router.get('/', async (req, res) => {
  try {
    const { origin, destination, minPrice, maxPrice, stops, airline, departureFrom, departureTo } = req.query;
    
    // Build filter object
    let filter = {};
    
    if (origin) filter.origin = origin.toUpperCase();
    if (destination) filter.destination = destination.toUpperCase();
    
    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice) filter.price.$gte = parseInt(minPrice);
      if (maxPrice) filter.price.$lte = parseInt(maxPrice);
    }
    
    if (stops) {
      const stopValues = stops.split(',').map(s => parseInt(s));
      filter.stops = { $in: stopValues };
    }
    
    if (airline) {
      const airlineCodes = airline.split(',');
      filter.airline = { $in: airlineCodes };
    }
    
    if (departureFrom || departureTo) {
      filter.departureTime = {};
      if (departureFrom) {
        // Convert HH:MM to minutes from midnight
        const [fromHours, fromMinutes] = departureFrom.split(':').map(Number);
        const fromMinutesFromMidnight = fromHours * 60 + fromMinutes;
        filter.departureTime.$gte = fromMinutesFromMidnight;
      }
      if (departureTo) {
        const [toHours, toMinutes] = departureTo.split(':').map(Number);
        const toMinutesFromMidnight = toHours * 60 + toMinutes;
        filter.departureTime.$lte = toMinutesFromMidnight;
      }
    }
    
    const flights = await Flight.find(filter);
    res.json(flights);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @swagger
 * /api/flights/select:
 *   post:
 *     summary: Select a flight
 *     tags: [Flights]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               searchId:
 *                 type: string
 *                 description: Unique identifier for the search
 *                 example: "DEL-BLR-20230615"
 *               flightKey:
 *                 type: string
 *                 description: Unique key identifying the flight
 *                 example: "DEL-BLR-6E-201-2023-06-15"
 *     responses:
 *       200:
 *         description: Flight successfully selected
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectedFlight'
 *       404:
 *         description: Flight not found
 *       500:
 *         description: Server error
 */
router.post('/select', async (req, res) => {
  const { searchId, flightKey } = req.body;

  try {
    // Find the flight by flightKey
    const flight = await Flight.findOne({ flightKey });
    
    if (!flight) {
      return res.status(404).json({ msg: 'Flight not found' });
    }

    // Create or update selected flight record
    let selectedFlight = await SelectedFlight.findOne({ searchId });
    
    if (selectedFlight) {
      // Update existing selected flight
      selectedFlight.flight = flight._id;
      selectedFlight.selectedAt = Date.now();
      await selectedFlight.save();
    } else {
      // Create new selected flight record
      selectedFlight = new SelectedFlight({
        searchId,
        flight: flight._id,
        selectedAt: Date.now()
      });
      await selectedFlight.save();
    }

    res.json(selectedFlight);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

/**
 * @swagger
 * /api/flights/selected/{searchId}:
 *   get:
 *     summary: Get selected flight by search ID
 *     tags: [Flights]
 *     parameters:
 *       - in: path
 *         name: searchId
 *         required: true
 *         schema:
 *           type: string
 *         description: Unique identifier for the search
 *     responses:
 *       200:
 *         description: Selected flight details
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SelectedFlight'
 *       404:
 *         description: No selected flight found for this search
 *       500:
 *         description: Server error
 */
router.get('/selected/:searchId', async (req, res) => {
  try {
    const { searchId } = req.params;

    const selectedFlight = await SelectedFlight.findOne({ searchId })
      .populate('flight')
      .populate('travellers');
      
    if (!selectedFlight) {
      return res.status(404).json({ msg: 'No selected flight found for this search' });
    }

    res.json(selectedFlight);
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
 *     Flight:
 *       type: object
 *       required:
 *         - flightKey
 *         - origin
 *         - destination
 *         - airline
 *         - flightNumber
 *         - departureTime
 *         - arrivalTime
 *         - duration
 *         - stops
 *         - price
 *         - departureDate
 *         - arrivalDate
 *         - availableSeats
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the flight
 *         flightKey:
 *           type: string
 *           description: Unique key identifying the flight
 *         origin:
 *           type: string
 *           description: Origin airport code
 *         destination:
 *           type: string
 *           description: Destination airport code
 *         airline:
 *           type: string
 *           description: Airline code
 *         flightNumber:
 *           type: string
 *           description: Flight number
 *         departureTime:
 *           type: number
 *           description: Departure time in minutes from midnight
 *         arrivalTime:
 *           type: number
 *           description: Arrival time in minutes from midnight
 *         duration:
 *           type: number
 *           description: Flight duration in minutes
 *         stops:
 *           type: number
 *           description: Number of stops
 *         price:
 *           type: number
 *           description: Ticket price
 *         departureDate:
 *           type: string
 *           format: date-time
 *           description: Departure date and time
 *         arrivalDate:
 *           type: string
 *           format: date-time
 *           description: Arrival date and time
 *         availableSeats:
 *           type: number
 *           description: Number of available seats
 *         aircraftType:
 *           type: string
 *           description: Type of aircraft
 *         baggageAllowance:
 *           type: string
 *           description: Baggage allowance policy
 *       example:
 *         flightKey: "DEL-BLR-6E-201-2023-06-15"
 *         origin: "DEL"
 *         destination: "BLR"
 *         airline: "6E"
 *         flightNumber: "6E-201"
 *         departureTime: 540
 *         arrivalTime: 780
 *         duration: 240
 *         stops: 0
 *         price: 7200
 *         departureDate: "2023-06-15T09:00:00Z"
 *         arrivalDate: "2023-06-15T13:00:00Z"
 *         availableSeats: 12
 *         aircraftType: "Airbus A320"
 *         baggageAllowance: "7kg"
 *
 *     SelectedFlight:
 *       type: object
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the selected flight
 *         searchId:
 *           type: string
 *           description: Unique identifier for the search
 *         flight:
 *           $ref: '#/components/schemas/Flight'
 *         travellers:
 *           type: array
 *           items:
 *             $ref: '#/components/schemas/Traveller'
 *         selectedAt:
 *           type: string
 *           format: date-time
 *           description: Timestamp when the flight was selected
 *       example:
 *         searchId: "DEL-BLR-20230615"
 *         flight: {}
 *         travellers: []
 *         selectedAt: "2023-06-15T10:30:00Z"
 */