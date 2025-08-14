import { QueryClient } from '@tanstack/react-query';
import { apiRequest } from '../api/client';

export const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      queryFn: ({ queryKey }) => {
        const url = queryKey[0] as string;
        const params = queryKey[1] as any;
        
        if (params && typeof params === 'string') {
          return apiRequest('GET', `${url}?category=${params}`);
        } else if (params && typeof params === 'object') {
          const queryString = new URLSearchParams(params).toString();
          return apiRequest('GET', `${url}?${queryString}`);
        }
        
        return apiRequest('GET', url);
      },
      staleTime: 5 * 60 * 1000, // 5 minutes
      refetchOnWindowFocus: false,
    },
  },
});