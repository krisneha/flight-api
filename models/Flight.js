const mongoose = require('mongoose');

const FlightSchema = new mongoose.Schema({
  flightKey: {
    type: String,
    required: true,
    unique: true
  },
  origin: {
    type: String,
    required: true,
    uppercase: true
  },
  destination: {
    type: String,
    required: true,
    uppercase: true
  },
  airline: {
    type: String,
    required: true
  },
  flightNumber: {
    type: String,
    required: true
  },
  departureTime: {
    // Minutes from midnight
    type: Number,
    required: true
  },
  arrivalTime: {
    // Minutes from midnight
    type: Number,
    required: true
  },
  duration: {
    // Duration in minutes
    type: Number,
    required: true
  },
  stops: {
    type: Number,
    required: true
  },
  price: {
    type: Number,
    required: true
  },
  departureDate: {
    type: Date,
    required: true
  },
  arrivalDate: {
    type: Date,
    required: true
  },
  availableSeats: {
    type: Number,
    required: true
  },
  aircraftType: {
    type: String
  },
  baggageAllowance: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Flight', FlightSchema);