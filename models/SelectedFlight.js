const mongoose = require('mongoose');

const SelectedFlightSchema = new mongoose.Schema({
  searchId: {
    type: String,
    required: true,
    index: true
  },
  flight: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Flight',
    required: true
  },
  travellers: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Traveller'
  }],
  selectedAt: {
    type: Date,
    default: Date.now
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('SelectedFlight', SelectedFlightSchema);