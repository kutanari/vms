import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from '../../../../lib/api-client';
import { Tenant, User, Role } from '@vms/shared-types';

// --- Tenant Queries ---
export const TENANT_KEYS = {
    me: ['tenant', 'me'] as const,
};

export function useMyTenant() {
    return useQuery({
        queryKey: TENANT_KEYS.me,
        queryFn: async () => {
            const { data } = await apiClient.get<Tenant>('/tenants/me');
            return data;
        },
    });
}

export function useUpdateTenant() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: { name?: string; locale?: string }) => {
            const { data } = await apiClient.patch('/tenants/me', payload);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: TENANT_KEYS.me });
        },
    });
}

// --- User Queries ---
export const USER_KEYS = {
    list: ['users', 'list'] as const,
};

export function useUsers() {
    return useQuery({
        queryKey: USER_KEYS.list,
        queryFn: async () => {
            const { data } = await apiClient.get<User[]>('/users');
            return data;
        },
    });
}

export function useCreateUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (payload: { email: string; role: Role }) => {
            const { data } = await apiClient.post('/users', payload);
            return data;
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USER_KEYS.list });
        },
    });
}

// Simple delete for now
export function useDeleteUser() {
    const queryClient = useQueryClient();
    return useMutation({
        mutationFn: async (id: string) => {
            await apiClient.delete(`/users/${id}`);
        },
        onSuccess: () => {
            queryClient.invalidateQueries({ queryKey: USER_KEYS.list });
        }
    });
}
