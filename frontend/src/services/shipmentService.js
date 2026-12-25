
import axios from 'axios';

export const getShipments = async () => {
  const response = await axios.get('/api/ndr?page=1&per_page=50');
  return response.data.data || [];
};

export const getShipmentDetails = async (awb) => {
  const response = await axios.get(`/api/shipments/${awb}`);
  return response.data.data;
};

export const scheduleReattempt = (awb, data) =>
  axios.post(`/api/reattempt/${awb}`, data);

export const updateShipmentAddress = (awb, data) =>
  axios.post(`/api/address/${awb}`, data);

export const convertToPrepaid = (awb) =>
  axios.post(`/api/payment/${awb}`, { mode: 'prepaid' });

export const initiateRTO = (awb, reason) =>
  axios.post(`/api/rto/${awb}`, { reason });
