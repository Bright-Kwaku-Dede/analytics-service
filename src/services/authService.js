const axios = require('axios');

const verifyToken = async (token) => {
  try {
    const response = await axios.get(`${process.env.AUTH_SERVICE_URL}/api/auth/profile`, {
      headers: { 'Authorization': `Bearer ${token}` }
    });
    return response.data.user;
  } catch (error) {
    return null;
  }
};

module.exports = { verifyToken };