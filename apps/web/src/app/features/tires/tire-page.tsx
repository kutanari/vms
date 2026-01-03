import { useState } from 'react';
import { useTires, useCreateTire } from './api/tire.queries';
import { Loader2, Plus, Disc } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { useVehicles } from '../vehicles/api/vehicle.queries';

export default function TirePage() {
    const { data: tires, isLoading } = useTires();
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (isLoading) return <div className="p-8"><Loader2 className="animate-spin" /></div>;

    return (
        <div className="flex flex-col gap-6">
            <div className="flex justify-between items-center">
                <div>
                    <h1 className="text-2xl font-bold dark:text-white">Tire Management</h1>
                    <p className="text-gray-500 dark:text-gray-400">Inventory and Tracking</p>
                </div>
                <button
                    onClick={() => setIsModalOpen(true)}
                    className="py-3 px-4 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700"
                >
                    <Plus size={16} /> Add Tire
                </button>
            </div>

            <div className="border rounded-lg overflow-hidden dark:border-gray-700 shadow-sm bg-white dark:bg-gray-800">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Serial Number</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Brand / Model</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Size</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Depth (mm)</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Status</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Vehicle/Pos</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {tires?.map((tire) => (
                            <tr key={tire.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800 dark:text-white">
                                    <div className="flex items-center gap-2">
                                        <Disc size={16} className="text-gray-400" />
                                        {tire.serialNumber}
                                    </div>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                    {tire.brand} {tire.model}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                    {tire.size}
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                    {tire.currentDepth} mm
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm">
                                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${tire.status === 'MOUNTED' ? 'bg-green-100 text-green-800' :
                                            tire.status === 'SPARE' ? 'bg-blue-100 text-blue-800' : 'bg-red-100 text-red-800'
                                        }`}>
                                        {tire.status}
                                    </span>
                                </td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                    {tire.vehicleId ? (
                                        <span className="text-blue-600 hover:underline cursor-pointer">
                                            {(tire as any).vehicle?.licensePlate || 'Unknown'}
                                            {tire.position && ` (${tire.position})`}
                                        </span>
                                    ) : '-'}
                                </td>
                            </tr>
                        ))}
                        {tires?.length === 0 && (
                            <tr>
                                <td colSpan={6} className="px-6 py-8 text-center text-gray-500">
                                    No tires found in inventory.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>

            {isModalOpen && <AddTireModal onClose={() => setIsModalOpen(false)} />}
        </div>
    );
}

function AddTireModal({ onClose }: { onClose: () => void }) {
    const createMutation = useCreateTire();
    const { data: vehicles } = useVehicles();
    const { register, handleSubmit, formState: { isSubmitting } } = useForm();

    const onSubmit = async (data: any) => {
        try {
            await createMutation.mutateAsync({
                ...data,
                currentDepth: Number(data.currentDepth)
            });
            onClose();
        } catch (e) {
            alert('Failed to create tire');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] overflow-x-hidden overflow-y-auto w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white border shadow-sm rounded-xl w-full max-w-lg dark:bg-gray-800 dark:border-gray-700 pointer-events-auto">
                <div className="flex justify-between items-center py-3 px-4 border-b dark:border-gray-700">
                    <h3 className="font-bold text-gray-800 dark:text-white">Add New Tire</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800">✕</button>
                </div>
                <div className="p-4">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-white">Serial Number</label>
                            <input {...register('serialNumber', { required: true })} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="e.g. SN12345678" />
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Brand</label>
                                <input {...register('brand', { required: true })} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="Bridgestone" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Model</label>
                                <input {...register('model', { required: true })} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="Ecopia" />
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Size</label>
                                <input {...register('size', { required: true })} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="205/55 R16" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Current Depth (mm)</label>
                                <input {...register('currentDepth', { required: true })} type="number" step="0.1" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="8.0" />
                            </div>
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-white">Assign to Vehicle (Optional)</label>
                            <select {...register('vehicleId')} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400">
                                <option value="">-- Spare Stock --</option>
                                {vehicles?.map(v => (
                                    <option key={v.id} value={v.id}>{v.licensePlate} ({v.model})</option>
                                ))}
                            </select>
                        </div>

                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={onClose} className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50">Cancel</button>
                            <button type="submit" disabled={isSubmitting} className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                                {isSubmitting ? 'Adding...' : 'Add Tire'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}
