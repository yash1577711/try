// Environment configuration for TressMe App
const getBackendUrl = () => {
  // Use production backend for all environments (testing + production)
  return 'https://tressme-backend-shwh.onrender.com';
};

// Export the configuration
export default {
  backendUrl: getBackendUrl()
};
