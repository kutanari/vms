import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { Driver } from '@vms/shared-types';

export const DRIVER_KEYS = {
    all: ['drivers'] as const,
    list: () => [...DRIVER_KEYS.all, 'list'] as const,
    detail: (id: string) => [...DRIVER_KEYS.all, 'detail', id] as const,
};

export function useDrivers() {
    return useQuery({
        queryKey: DRIVER_KEYS.list(),
        queryFn: async () => {
            const { data } = await apiClient.get<Driver[]>('/drivers');
            return data;
        },
    });
}

export function useDriver(id: string) {
    return useQuery({
        queryKey: DRIVER_KEYS.detail(id),
        queryFn: async () => {
            const { data } = await apiClient.get<Driver>(`/drivers/${id}`);
            return data;
        },
        enabled: !!id,
    });
}

export function useCreateDriver() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newDriver: any) => {
            const { data } = await apiClient.post('/drivers', newDriver);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: DRIVER_KEYS.list() });
        }
    });
}

export function useUpdateDriver() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: any }) => {
            const { data: response } = await apiClient.patch(`/drivers/${id}`, data);
            return response;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: DRIVER_KEYS.list() });
            queryClient.invalidateQueries({ queryKey: DRIVER_KEYS.detail(variables.id) });
        },
    });
}

export function useDeleteDriver() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/drivers/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: DRIVER_KEYS.list() });
        },
    });
}
