// Test script to verify API functionality
const axios = require('axios');

// Base URL for the API
const BASE_URL = 'http://localhost:5000';

// Test data
const testData = {
  searchId: 'DEL-BLR-20230615',
  flightKey: 'DEL-BLR-6E-201-2023-06-15',
  traveller: {
    searchId: 'DEL-BLR-20230615',
    name: 'John Doe',
    email: 'john.doe@example.com',
    phone: '1234567890'
  }
};

async function testAPI() {
  console.log('Testing Flight Search & Booking API...\n');
  
  try {
    // Test 1: Get flights with filters
    console.log('1. Testing flight search with filters...');
    const response1 = await axios.get(`${BASE_URL}/api/flights`, {
      params: {
        origin: 'DEL',
        destination: 'BLR',
        minPrice: 5000,
        maxPrice: 15000,
        stops: '0,1',
        airline: 'AI,6E',
        departureFrom: '18:00',
        departureTo: '23:00'
      }
    });
    console.log(`   Found ${response1.data.length} flights`);
    console.log('   ✓ Flight search test passed\n');
    
    // Test 2: Select a flight
    console.log('2. Testing flight selection...');
    const response2 = await axios.post(`${BASE_URL}/api/flights/select`, {
      searchId: testData.searchId,
      flightKey: testData.flightKey
    });
    console.log('   Selected flight:', response2.data.flight);
    console.log('   ✓ Flight selection test passed\n');
    
    // Test 3: Get selected flight
    console.log('3. Testing get selected flight...');
    const response3 = await axios.get(`${BASE_URL}/api/flights/selected/${testData.searchId}`);
    console.log('   Retrieved selected flight:', response3.data.searchId);
    console.log('   ✓ Get selected flight test passed\n');
    
    // Test 4: Add traveller
    console.log('4. Testing add traveller...');
    const response4 = await axios.post(`${BASE_URL}/api/traveller`, testData.traveller);
    console.log('   Added traveller:', response4.data.name);
    console.log('   ✓ Add traveller test passed\n');
    
    // Test 5: Create booking
    console.log('5. Testing create booking...');
    const response5 = await axios.post(`${BASE_URL}/api/booking`);
    console.log('   Created booking:', response5.data.bookingId);
    console.log('   ✓ Create booking test passed\n');
    
    console.log('All API tests passed successfully!');
    
  } catch (error) {
    console.error('Test failed:', error.response?.data || error.message);
  }
}

// Run the test
testAPI();