import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { FuelLog } from '@vms/shared-types';

export const FUEL_KEYS = {
    all: ['fuel'] as const,
    byVehicle: (vehicleId: string) => [...FUEL_KEYS.all, 'vehicle', vehicleId] as const,
};

export function useFuelLogsByVehicle(vehicleId: string) {
    return useQuery({
        queryKey: FUEL_KEYS.byVehicle(vehicleId),
        queryFn: async () => {
            const { data } = await apiClient.get<FuelLog[]>('/fuel', {
                params: { vehicleId }
            });
            return data;
        },
        enabled: !!vehicleId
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
            queryClient.invalidateQueries({ queryKey: FUEL_KEYS.byVehicle(variables.vehicleId) });
        },
    });
}
