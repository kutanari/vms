import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { FuelLog } from '@vms/shared-types';

export const FUEL_KEYS = {
    all: ['fuel'] as const,
    list: () => [...FUEL_KEYS.all, 'list'] as const,
    byVehicle: (vehicleId: string) => [...FUEL_KEYS.all, 'vehicle', vehicleId] as const,
};

export function useFuelLogs(vehicleId?: string) {
    return useQuery({
        queryKey: vehicleId ? FUEL_KEYS.byVehicle(vehicleId) : FUEL_KEYS.list(),
        queryFn: async () => {
            const { data } = await apiClient.get<FuelLog[]>('/fuel', {
                params: vehicleId ? { vehicleId } : {}
            });
            return data;
        },
    });
}

export function useCreateFuelLog() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: {
            vehicleId: string;
            fillDate: string;
            liters: number;
            cost: number;
            odometer: number;
        }) => {
            const { data } = await apiClient.post('/fuel', payload);
            return data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: FUEL_KEYS.all });
        },
    });
}

export function useUpdateFuelLog() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: any }) => {
            const { data: response } = await apiClient.patch(`/fuel/${id}`, data);
            return response;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: FUEL_KEYS.all });
        },
    });
}

export function useDeleteFuelLog() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/fuel/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: FUEL_KEYS.all });
        },
    });
}
