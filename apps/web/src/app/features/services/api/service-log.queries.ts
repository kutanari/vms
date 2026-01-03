import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { ServiceLog } from '@vms/shared-types';

export const SERVICE_KEYS = {
    all: ['services'] as const,
    byVehicle: (vehicleId: string) => [...SERVICE_KEYS.all, 'vehicle', vehicleId] as const,
};

export function useServiceLogs(vehicleId: string) {
    return useQuery({
        queryKey: SERVICE_KEYS.byVehicle(vehicleId),
        queryFn: async () => {
            const { data } = await apiClient.get<ServiceLog[]>(`/services?vehicleId=${vehicleId}`);
            return data;
        },
        enabled: !!vehicleId,
    });
}

export function useCreateServiceLog() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newService: {
            vehicleId: string;
            serviceDate: string;
            description: string;
            cost: number;
            odometerAtService: number;
        }) => {
            const { data } = await apiClient.post('/services', newService);
            return data;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: SERVICE_KEYS.byVehicle(variables.vehicleId) });
        }
    });
}
