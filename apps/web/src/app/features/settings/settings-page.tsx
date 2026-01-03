import { useState } from 'react';
import { useMyTenant, useUpdateTenant, useUsers, useCreateUser, useDeleteUser } from './api/settings.queries';
import { Role } from '@vms/shared-types';
import { Loader2, Trash2, Plus, Building, Users } from 'lucide-react';
import { useForm } from 'react-hook-form';

export default function SettingsPage() {
    const [activeTab, setActiveTab] = useState<'company' | 'users'>('company');

    return (
        <div className="flex flex-col gap-6">
            <h1 className="text-2xl font-bold dark:text-white">Settings</h1>

            {/* Tabs */}
            <div className="border-b border-gray-200 dark:border-gray-700">
                <nav className="-mb-px flex gap-6" aria-label="Tabs">
                    <button
                        onClick={() => setActiveTab('company')}
                        className={`py-4 px-1 inline-flex items-center gap-2 border-b-2 text-sm font-medium whitespace-nowrap ${activeTab === 'company'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-blue-600 hover:border-blue-300 dark:text-gray-400 dark:hover:text-blue-300'
                            }`}
                    >
                        <Building size={16} />
                        Company Profile
                    </button>
                    <button
                        onClick={() => setActiveTab('users')}
                        className={`py-4 px-1 inline-flex items-center gap-2 border-b-2 text-sm font-medium whitespace-nowrap ${activeTab === 'users'
                                ? 'border-blue-500 text-blue-600'
                                : 'border-transparent text-gray-500 hover:text-blue-600 hover:border-blue-300 dark:text-gray-400 dark:hover:text-blue-300'
                            }`}
                    >
                        <Users size={16} />
                        User Management
                    </button>
                </nav>
            </div>

            {activeTab === 'company' ? <CompanySettings /> : <UserSettings />}
        </div>
    );
}

function CompanySettings() {
    const { data: tenant, isLoading } = useMyTenant();
    const updateMutation = useUpdateTenant();
    const [name, setName] = useState('');
    const [locale, setLocale] = useState('');

    // Hydrate form when data loads
    // Simplified for this demo
    if (isLoading) return <Loader2 className="animate-spin" />;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        await updateMutation.mutateAsync({
            name: name || tenant?.name,
            locale: locale || tenant?.locale
        });
        alert('Company settings updated!');
    };

    return (
        <div className="max-w-xl p-4 bg-white border border-gray-200 rounded-xl shadow-sm dark:bg-gray-800 dark:border-gray-700">
            <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Company Name</label>
                    <input
                        type="text"
                        defaultValue={tenant?.name}
                        onChange={(e) => setName(e.target.value)}
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400"
                    />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Locale</label>
                    <select
                        defaultValue={tenant?.locale}
                        onChange={(e) => setLocale(e.target.value)}
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400"
                    >
                        <option value="id-ID">Indonesia (id-ID)</option>
                        <option value="en-US">English (en-US)</option>
                    </select>
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Subscription</label>
                    <input
                        type="text"
                        value={tenant?.subscriptionTier}
                        disabled
                        className="py-3 px-4 block w-full bg-gray-100 border-gray-200 rounded-lg text-sm dark:bg-slate-800 dark:border-gray-700 dark:text-gray-400"
                    />
                </div>

                <div className="flex justify-end">
                    <button
                        type="submit"
                        disabled={updateMutation.isPending}
                        className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {updateMutation.isPending ? 'Saving...' : 'Save Changes'}
                    </button>
                </div>
            </form>
        </div>
    );
}

function UserSettings() {
    const { data: users, isLoading } = useUsers();
    const createMutation = useCreateUser();
    const deleteMutation = useDeleteUser();
    const { register, handleSubmit, reset } = useForm<{ email: string; role: Role }>();

    if (isLoading) return <Loader2 className="animate-spin" />;

    const onAddUser = async (data: { email: string; role: Role }) => {
        try {
            await createMutation.mutateAsync(data);
            reset();
        } catch (e) {
            alert('Error creating user');
        }
    }

    return (
        <div className="flex flex-col gap-6">
            {/* Add User Form */}
            <div className="bg-white border rounded-lg p-4 dark:bg-gray-800 dark:border-gray-700">
                <h3 className="font-semibold mb-3 dark:text-white">Invite User</h3>
                <form onSubmit={handleSubmit(onAddUser)} className="flex gap-2 items-end">
                    <div className="flex-1">
                        <label className="block text-xs font-medium mb-1 dark:text-gray-400">Email</label>
                        <input {...register('email', { required: true })} type="email" placeholder="colleague@company.com" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" />
                    </div>
                    <div>
                        <label className="block text-xs font-medium mb-1 dark:text-gray-400">Role</label>
                        <select {...register('role')} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400">
                            {Object.values(Role).map(r => <option key={r} value={r}>{r}</option>)}
                        </select>
                    </div>
                    <button type="submit" disabled={createMutation.isPending} className="py-2 px-3 h-[38px] inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700">
                        <Plus size={16} /> Invite
                    </button>
                </form>
            </div>

            {/* List */}
            <div className="border rounded-lg overflow-hidden dark:border-gray-700">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Email</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Role</th>
                            <th className="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase">Action</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {users?.map(u => (
                            <tr key={u.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{u.email}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{u.role}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-end text-sm font-medium">
                                    <button onClick={() => {
                                        if (confirm('Delete user?')) deleteMutation.mutate(u.id);
                                    }} className="text-red-600 hover:text-red-800">
                                        <Trash2 size={16} />
                                    </button>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
