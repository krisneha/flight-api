const express = require('express');
const router = express.Router();
const SelectedFlight = require('../models/SelectedFlight');
const Traveller = require('../models/Traveller');

/**
 * @swagger
 * tags:
 *   name: Travellers
 *   description: Traveller management API
 */

/**
 * @swagger
 * /api/traveller:
 *   post:
 *     summary: Add a traveller
 *     tags: [Travellers]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - searchId
 *               - name
 *               - email
 *               - phone
 *             properties:
 *               searchId:
 *                 type: string
 *                 description: Unique identifier for the search
 *                 example: "DEL-BLR-20230615"
 *               name:
 *                 type: string
 *                 description: Traveller's full name
 *                 example: "John Doe"
 *               email:
 *                 type: string
 *                 description: Traveller's email address
 *                 example: "john.doe@example.com"
 *               phone:
 *                 type: string
 *                 description: Traveller's phone number
 *                 example: "1234567890"
 *     responses:
 *       200:
 *         description: Traveller successfully added
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Traveller'
 *       400:
 *         description: Missing required fields
 *       500:
 *         description: Server error
 */
router.post('/', async (req, res) => {
  const { searchId, name, email, phone } = req.body;

  try {
    // Validate required fields
    if (!searchId || !name || !email || !phone) {
      return res.status(400).json({ msg: 'Please provide searchId, name, email, and phone' });
    }

    // Create new traveller
    const newTraveller = new Traveller({
      name,
      email,
      phone
    });

    const traveller = await newTraveller.save();

    // Find the selected flight record and add the traveller
    let selectedFlight = await SelectedFlight.findOne({ searchId });
    
    if (!selectedFlight) {
      // Create selected flight record if it doesn't exist
      selectedFlight = new SelectedFlight({
        searchId,
        travellers: [traveller._id]
      });
    } else {
      // Add traveller to existing selected flight
      if (!selectedFlight.travellers) {
        selectedFlight.travellers = [];
      }
      selectedFlight.travellers.push(traveller._id);
    }
    
    await selectedFlight.save();

    res.json(traveller);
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
 *     Traveller:
 *       type: object
 *       required:
 *         - name
 *         - email
 *         - phone
 *       properties:
 *         id:
 *           type: string
 *           description: The auto-generated id of the traveller
 *         name:
 *           type: string
 *           description: Traveller's full name
 *         email:
 *           type: string
 *           description: Traveller's email address
 *         phone:
 *           type: string
 *           description: Traveller's phone number
 *         gender:
 *           type: string
 *           enum: [Male, Female, Other]
 *           description: Traveller's gender
 *         age:
 *           type: number
 *           description: Traveller's age
 *         passportNumber:
 *           type: string
 *           description: Passport number
 *         nationality:
 *           type: string
 *           description: Nationality
 *       example:
 *         name: "John Doe"
 *         email: "john.doe@example.com"
 *         phone: "1234567890"
 *         gender: "Male"
 *         age: 30
 *         passportNumber: "P12345678"
 *         nationality: "Indian"
 */