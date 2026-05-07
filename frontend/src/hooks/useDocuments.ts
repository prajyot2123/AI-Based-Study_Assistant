import { useEffect, useState } from 'react';
import { apiClient } from '../services/api';

export const useDocuments = () => {
  const [documents, setDocuments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    apiClient.listDocuments().then((response) => {
      if (mounted) {
        setDocuments(response.data.data || []);
        setLoading(false);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  return { documents, loading, refresh: async () => setDocuments((await apiClient.listDocuments()).data.data || []) };
};
