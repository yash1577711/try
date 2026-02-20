import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import type { Class } from "@shared/schema";

export function useClasses(filters?: {
  category?: string;
  search?: string;
  location?: string;
}) {
  const queryParams = new URLSearchParams();
  if (filters?.category) queryParams.set('category', filters.category);
  if (filters?.search) queryParams.set('search', filters.search);
  if (filters?.location) queryParams.set('location', filters.location);
  
  const queryString = queryParams.toString();
  const url = `/api/classes${queryString ? `?${queryString}` : ''}`;

  return useQuery<Class[]>({
    queryKey: ['/api/classes', filters],
    enabled: true,
  });
}

export function useClass(id: number) {
  return useQuery<Class>({
    queryKey: ['/api/classes', id],
    enabled: !!id,
  });
}

export function useBookClass() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { classId: number; status: string }) => {
      const response = await apiRequest('POST', '/api/bookings', data);
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/bookings'] });
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
    },
  });
}

export function useUpdateAvailability() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (data: { classId: number; availableSpots: number }) => {
      const response = await apiRequest('PATCH', `/api/classes/${data.classId}/availability`, {
        availableSpots: data.availableSpots
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/classes'] });
    },
  });
}
