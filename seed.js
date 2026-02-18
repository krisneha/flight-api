const connectDB = require('./db');
const Flight = require('./models/Flight');
const fs = require('fs');
const path = require('path');

// Connect to database
connectDB();

const seedFlights = async () => {
  try {
    // Clear existing flights
    await Flight.deleteMany();
    
    // Read sample flights data
    const filePath = path.join(__dirname, 'data', 'sampleFlights.json');
    const flightsData = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
    
    // Insert flights
    await Flight.insertMany(flightsData);
    
    console.log('Sample flights seeded successfully!');
    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
};

seedFlights();