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
  created_at: string;
}

export interface IPResponse {
    data: IPQuery;
    message?: string;
    exists?: boolean;
}

export const fetchHistory = async (): Promise<IPQuery[]> => {
  const response = await axios.get<IPQuery[]>(`${API_URL}/ips/`);
  return response.data;
};

export const consultIP = async (ip: string): Promise<IPResponse> => {
  const response = await axios.post<IPQuery | IPResponse>(`${API_URL}/ips/`, { ip });
  
  // El backend devuelve IPResponse si la IP existe, o simplemente el objeto IPQuery si es nuevo.
  if ('exists' in response.data) {
      return response.data as IPResponse;
  }
  return { data: response.data as IPQuery };
};

export const deleteIP = async (id: number): Promise<void> => {
  await axios.delete(`${API_URL}/ips/${id}/`);
};
