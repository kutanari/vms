import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { Tire, TireStatus } from '@vms/shared-types';

export const TIRE_KEYS = {
    all: ['tires'] as const,
    byVehicle: (vehicleId: string) => [...TIRE_KEYS.all, 'vehicle', vehicleId] as const,
};

export function useTires() {
    return useQuery({
        queryKey: TIRE_KEYS.all,
        queryFn: async () => {
            const { data } = await apiClient.get<Tire[]>('/tires');
            return data;
        },
    });
}

export function useTiresByVehicle(vehicleId: string) {
    return useQuery({
        queryKey: TIRE_KEYS.byVehicle(vehicleId),
        queryFn: async () => {
            // We can filter on client for now or add query param on backend
            // Let's assume backend endpoint /tires supports filtering or we just filter client side for MVP
            // Ideally: GET /tires?vehicleId=...
            // But my controller findAll doesn't take params yet. 
            // I'll update the fetch to just get all and filter, OR better, update backend.
            // Let's filter client side for quick MVP since dataset is small for a tenant
            const { data } = await apiClient.get<Tire[]>('/tires');
            return data.filter(t => t.vehicleId === vehicleId);
        },
        enabled: !!vehicleId
    });
}

export function useCreateTire() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: {
            serialNumber: string;
            brand: string;
            model: string;
            size: string;
            currentDepth: number;
            vehicleId?: string;
        }) => {
            const { data } = await apiClient.post('/tires', payload);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TIRE_KEYS.all });
        },
    });
}
