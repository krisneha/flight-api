const mongoose = require('mongoose');

const TravellerSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  phone: {
    type: String,
    required: true
  },
  gender: {
    type: String,
    enum: ['Male', 'Female', 'Other']
  },
  age: {
    type: Number
  },
  passportNumber: {
    type: String
  },
  nationality: {
    type: String
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('Traveller', TravellerSchema);