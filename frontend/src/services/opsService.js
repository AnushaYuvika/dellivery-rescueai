
import axios from 'axios';

export const getOpsMetrics = async () => {
  const response = await axios.get('/api/ops/metrics');
  return response.data.data || {};
};

export const getConversations = async () => {
  const response = await axios.get('/api/ops/conversations');
  return response.data.data || [];
};

export const getConversationMessages = async (id) => {
  const response = await axios.get(
    `/api/ops/conversations/${id}/messages`
  );

  return response.data.messages || [];
};

export const handoffConversation = async (id) => {
  return axios.post(
    `/api/ops/conversations/${id}/handoff`,
    { reason: 'MANUAL_AGENT_TAKEOVER' }
  );
};
