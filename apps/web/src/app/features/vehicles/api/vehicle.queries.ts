import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { CreateVehicleDto, UpdateVehicleDto, Vehicle } from '@vms/shared-types';

// We need to 'fake' import DTOs or define them in Shared Types if they are classes.
// For now, I will treat them as any or define types here if shared-types only has interfaces.
// The DTO classes in NestJS are NOT automatically shared to FE unless we use a solution for that.
// I will use Partial<Vehicle> for now or assume simple object structure.

export const VEHICLE_KEYS = {
    all: ['vehicles'] as const,
    list: () => [...VEHICLE_KEYS.all, 'list'] as const,
    detail: (id: string) => [...VEHICLE_KEYS.all, 'detail', id] as const,
};

export function useVehicles() {
    return useQuery({
        queryKey: VEHICLE_KEYS.list(),
        queryFn: async () => {
            const { data } = await apiClient.get<Vehicle[]>('/vehicles');
            return data;
        },
    });
}

export function useVehicle(id: string) {
    return useQuery({
        queryKey: VEHICLE_KEYS.detail(id),
        queryFn: async () => {
            const { data } = await apiClient.get<Vehicle>(`/vehicles/${id}`);
            return data;
        },
        enabled: !!id,
    });
}

export function useCreateVehicle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (newVehicle: any) => { // Type as any for speed, ideally proper DTO type
            const { data } = await apiClient.post('/vehicles', newVehicle);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: VEHICLE_KEYS.list() });
        }
    });
}

export function useUpdateVehicle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async ({ id, data }: { id: string; data: any }) => {
            const { data: response } = await apiClient.patch(`/vehicles/${id}`, data);
            return response;
        },
        onSuccess: (data, variables) => {
            queryClient.invalidateQueries({ queryKey: VEHICLE_KEYS.list() });
            queryClient.invalidateQueries({ queryKey: VEHICLE_KEYS.detail(variables.id) });
        },
    });
}

export function useDeleteVehicle() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/vehicles/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: VEHICLE_KEYS.list() });
        },
    });
}
