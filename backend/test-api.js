const axios = require('axios');

const API_BASE = 'http://localhost:3000/api';

async function testAPI() {
  try {
    console.log('🧪 Testing MESMTF API Endpoints...\n');

    // Test health check
    console.log('1. Testing health check...');
    try {
      const healthResponse = await axios.get('http://localhost:3000/health');
      console.log('✅ Health check passed:', healthResponse.data);
    } catch (error) {
      console.log('❌ Health check failed:', error.message);
    }

    // Test authentication endpoints
    console.log('\n2. Testing authentication...');
    try {
      const loginResponse = await axios.post(`${API_BASE}/auth/login`, {
        email: 'admin@mesmtf.com',
        password: 'password123'
      });
      console.log('✅ Login successful:', loginResponse.data.message);
      
      const token = loginResponse.data.token;
      
      // Test dashboard stats
      console.log('\n3. Testing dashboard stats...');
      try {
        const statsResponse = await axios.get(`${API_BASE}/dashboard/stats`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Dashboard stats:', statsResponse.data.overview);
      } catch (error) {
        console.log('❌ Dashboard stats failed:', error.response?.data?.message || error.message);
      }

      // Test quick actions
      console.log('\n4. Testing quick actions...');
      try {
        const actionsResponse = await axios.get(`${API_BASE}/dashboard/quick-actions`, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Quick actions:', actionsResponse.data.availableDoctors?.length || 0, 'doctors available');
      } catch (error) {
        console.log('❌ Quick actions failed:', error.response?.data?.message || error.message);
      }

      // Test diagnosis endpoints
      console.log('\n5. Testing diagnosis endpoints...');
      try {
        const symptomsResponse = await axios.get(`${API_BASE}/diagnosis/symptoms`);
        console.log('✅ Symptoms endpoint:', symptomsResponse.data.symptoms?.length || 0, 'symptoms available');
      } catch (error) {
        console.log('❌ Symptoms endpoint failed:', error.response?.data?.message || error.message);
      }

      // Test expert system analysis
      console.log('\n6. Testing expert system analysis...');
      try {
        const analysisResponse = await axios.post(`${API_BASE}/diagnosis/analyze`, {
          symptoms: ['fever', 'headache', 'fatigue'],
          additionalInfo: 'Test analysis'
        }, {
          headers: { Authorization: `Bearer ${token}` }
        });
        console.log('✅ Expert system analysis:', analysisResponse.data.probableConditions?.length || 0, 'conditions found');
      } catch (error) {
        console.log('❌ Expert system analysis failed:', error.response?.data?.message || error.message);
      }

    } catch (error) {
      console.log('❌ Authentication failed:', error.response?.data?.message || error.message);
    }

    console.log('\n🎉 API testing completed!');

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
}

// Run the test
testAPI();
