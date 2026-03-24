import axios from 'axios';

const API_URL = 'http://localhost:8000/api';

export interface IPQuery {
  id: number;
  ip: string;
  country: string;
  city: string;
  isp: string;
  latitude: number | null;
  longitude: number | null;
  threat_level: string;
  created_at?: string;
  is_saved?: boolean;
}

export interface IPResponse {
    data: IPQuery;
    message?: string;
    exists?: boolean;
    saved?: boolean;
}

export const fetchHistory = async (): Promise<IPQuery[]> => {
  const response = await axios.get<IPQuery[]>(`${API_URL}/ips/`);
  return response.data.map(item => ({ ...item, is_saved: true }));
};

export const consultIP = async (ip: string, save: boolean = false): Promise<IPResponse> => {
  const response = await axios.post<any>(`${API_URL}/ips/`, { ip, save });
  
  if ('exists' in response.data || 'saved' in response.data) {
      return response.data as IPResponse;
  }
  return { data: response.data as IPQuery, exists: false, saved: true };
};

export const deleteIP = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/ips/${id}/`);
};
