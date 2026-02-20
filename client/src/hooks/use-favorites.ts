import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

export function useFavorites() {
  return useQuery<number[]>({
    queryKey: ['/api/favorites'],
  });
}

export function useToggleFavorite() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { classId: number; isAdd: boolean }) => {
      if (data.isAdd) {
        const response = await apiRequest('POST', '/api/favorites', { classId: data.classId });
        return response.json();
      } else {
        const response = await apiRequest('DELETE', `/api/favorites/${data.classId}`);
        return response.json();
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/favorites'] });
    },
  });
}
