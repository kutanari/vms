import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useVehicle } from './api/vehicle.queries';
import { useServiceLogs, useCreateServiceLog } from '../services/api/service-log.queries';
import { useTiresByVehicle } from '../tires/api/tire.queries';
import { useFuelLogsByVehicle, useCreateFuelLog } from '../fuel/api/fuel.queries';
import { useAuthStore } from '../../../lib/auth.store';
import { ArrowLeft, Plus, Wrench, Disc, Droplet } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Loader2 } from 'lucide-react';

export default function VehicleDetailPage() {
    const { id } = useParams<{ id: string }>();
    const { data: vehicle, isLoading: isLoadingVehicle } = useVehicle(id!);
    const { data: services, isLoading: isLoadingServices } = useServiceLogs(id!);
    const [isModalOpen, setIsModalOpen] = useState(false);

    if (isLoadingVehicle) return <div className="p-8"><Loader2 className="animate-spin" /></div>;
    if (!vehicle) return <div className="p-8">Vehicle not found</div>;

    return (
        <div className="flex flex-col gap-6">
            {/* Breadcrumb / Header */}
            <div className="flex flex-col gap-2">
                <Link to="/vehicles" className="text-sm text-blue-600 hover:underline inline-flex items-center gap-1">
                    <ArrowLeft size={14} /> Back to Vehicles
                </Link>
                <div className="flex justify-between items-start">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                            {vehicle.licensePlate}
                            <span className={`text-xs px-2 py-1 rounded-full ${vehicle.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-100'}`}>
                                {vehicle.status}
                            </span>
                        </h1>
                        <p className="text-gray-500 dark:text-gray-400">{vehicle.make} {vehicle.model} • {vehicle.year}</p>
                    </div>
                    <div className="text-right">
                        <p className="text-sm text-gray-500">Current Odometer</p>
                        <p className="text-xl font-mono font-semibold">{vehicle.odometer.toLocaleString()} km</p>
                    </div>
                </div>
            </div>

            {/* Tabs / Sections */}
            <div className="flex flex-col gap-4">
                <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-blue-100 text-blue-600 rounded-lg dark:bg-blue-900/30 dark:text-blue-400">
                            <Wrench size={20} />
                        </div>
                        <div>
                            <h3 className="font-semibold text-gray-800 dark:text-white">Service History</h3>
                            <p className="text-sm text-gray-500">Track maintenance and repairs.</p>
                        </div>
                    </div>
                    <button
                        onClick={() => setIsModalOpen(true)}
                        className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700"
                    >
                        <Plus size={16} /> Log Service
                    </button>
                </div>

                {/* Service Table */}
                <div className="border rounded-lg overflow-hidden dark:border-gray-700">
                    {isLoadingServices ? (
                        <div className="p-4 text-center">Loading history...</div>
                    ) : (
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Date</th>
                                    <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Description</th>
                                    <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Odometer</th>
                                    <th className="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase">Cost (IDR)</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {services?.map(log => (
                                    <tr key={log.id}>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                            {new Date(log.serviceDate).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 text-sm text-gray-800 dark:text-gray-200">
                                            {log.description}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">
                                            {log.odometerAtService.toLocaleString()} km
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-end text-sm font-medium text-gray-800 dark:text-gray-200">
                                            Rp {log.cost.toLocaleString()}
                                        </td>
                                    </tr>
                                ))}
                                {services?.length === 0 && (
                                    <tr><td colSpan={4} className="p-8 text-center text-gray-500">No service history records found.</td></tr>
                                )}
                            </tbody>
                        </table>
                    )}
                </div>
            </div>

            {/* Tires Section (Conditional) */}
            <TireSection vehicleId={id!} />

            {/* Fuel Section (Conditional) */}
            <FuelSection vehicleId={id!} />

            {/* Add Service Modal */}
            {isModalOpen && (
                <ServiceModal
                    vehicleId={id!}
                    currentOdometer={vehicle.odometer}
                    onClose={() => setIsModalOpen(false)}
                />
            )}
        </div>
    );
}

function ServiceModal({ vehicleId, currentOdometer, onClose }: { vehicleId: string; currentOdometer: number; onClose: () => void }) {
    const createMutation = useCreateServiceLog();
    const { register, handleSubmit, formState: { isSubmitting } } = useForm(); // Simplified types for speed

    const onSubmit = async (data: any) => {
        try {
            await createMutation.mutateAsync({
                vehicleId,
                serviceDate: data.serviceDate, // ensure ISO string or date
                description: data.description,
                cost: Number(data.cost),
                odometerAtService: Number(data.odometerAtService)
            });
            onClose();
        } catch (e) {
            alert('Failed to save service log');
        }
    };

    return (
        <div className="fixed inset-0 z-[60] overflow-x-hidden overflow-y-auto w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
            <div className="bg-white border shadow-sm rounded-xl w-full max-w-lg dark:bg-gray-800 dark:border-gray-700 pointer-events-auto">
                <div className="flex justify-between items-center py-3 px-4 border-b dark:border-gray-700">
                    <h3 className="font-bold text-gray-800 dark:text-white">Log Service</h3>
                    <button type="button" onClick={onClose} className="text-gray-500 hover:text-gray-800">
                        <span className="sr-only">Close</span>
                        ✕
                    </button>
                </div>
                <div className="p-4">
                    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-white">Service Date</label>
                            <input {...register('serviceDate', { required: true })} type="date" defaultValue={new Date().toISOString().split('T')[0]} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" />
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-white">Description</label>
                            <textarea {...register('description', { required: true })} rows={3} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" placeholder="e.g. Oil change, Tire rotation..."></textarea>
                        </div>
                        <div className="grid grid-cols-2 gap-4">
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Odometer (km)</label>
                                <input {...register('odometerAtService', { required: true })} type="number" defaultValue={currentOdometer} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" />
                            </div>
                            <div>
                                <label className="block text-sm font-medium mb-1 dark:text-white">Cost (IDR)</label>
                                <input {...register('cost', { required: true })} type="number" placeholder="0" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400" />
                            </div>
                        </div>
                        <div className="flex justify-end gap-2 pt-2">
                            <button type="button" onClick={onClose} className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50">Cancel</button>
                            <button type="submit" disabled={isSubmitting} className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50">
                                {isSubmitting ? 'Saving...' : 'Save Log'}
                            </button>
                        </div>
                    </form>
                </div>
            </div>
        </div>
    );
}

function TireSection({ vehicleId }: { vehicleId: string }) {
    const { user } = useAuthStore.getState();
    const hasTiresModule = user?.enabledModules?.includes('tires');

    const { data: tires } = useTiresByVehicle(vehicleId);

    if (!hasTiresModule) return null;

    return (
        <div className="flex flex-col gap-4 mb-8">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-purple-100 text-purple-600 rounded-lg dark:bg-purple-900/30 dark:text-purple-400">
                        <Disc size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">Mounted Tires</h3>
                        <p className="text-sm text-gray-500">Currently installed on this vehicle.</p>
                    </div>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                {tires?.filter(t => t.status === 'MOUNTED').map(tire => (
                    <div key={tire.id} className="p-4 border rounded-xl bg-white dark:bg-gray-800 dark:border-gray-700 shadow-sm flex flex-col gap-2">
                        <div className="flex justify-between items-start">
                            <span className="font-mono text-xs font-semibold bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded">{tire.position || '??'}</span>
                            <span className="text-xs text-gray-500">{tire.serialNumber}</span>
                        </div>
                        <div className="font-medium text-gray-800 dark:text-gray-200">{tire.brand} {tire.model}</div>
                        <div className="text-sm text-gray-500">{tire.size}</div>
                        <div className="mt-2 text-sm">
                            <span className="font-semibold">{tire.currentDepth}</span> <span className="text-gray-500">mm depth</span>
                        </div>
                    </div>
                ))}
                {tires?.filter(t => t.status === 'MOUNTED').length === 0 && (
                    <div className="col-span-full text-center py-8 text-gray-500 border border-dashed rounded-xl">
                        No tires mounted. (Go to Tire Management to mount)
                    </div>
                )}
            </div>
        </div>
    )
}

function FuelSection({ vehicleId }: { vehicleId: string }) {
    const { user } = useAuthStore.getState();
    const hasFuelModule = user?.enabledModules?.includes('fuel');
    const { data: fuelLogs } = useFuelLogsByVehicle(vehicleId);
    const createMutation = useCreateFuelLog();
    const [isAddOpen, setIsAddOpen] = useState(false);
    const { register, handleSubmit, reset } = useForm();

    if (!hasFuelModule) return null;

    const onSubmit = async (data: any) => {
        try {
            await createMutation.mutateAsync({
                vehicleId,
                fillDate: data.fillDate,
                liters: Number(data.liters),
                cost: Number(data.cost),
                odometer: Number(data.odometer),
            });
            setIsAddOpen(false);
            reset();
        } catch (e) {
            alert('Failed to log fuel');
        }
    };

    return (
        <div className="flex flex-col gap-4 mb-8">
            <div className="flex justify-between items-center bg-gray-50 dark:bg-gray-800 p-4 rounded-lg border dark:border-gray-700">
                <div className="flex items-center gap-3">
                    <div className="p-2 bg-orange-100 text-orange-600 rounded-lg dark:bg-orange-900/30 dark:text-orange-400">
                        <Droplet size={20} />
                    </div>
                    <div>
                        <h3 className="font-semibold text-gray-800 dark:text-white">Fuel History</h3>
                        <p className="text-sm text-gray-500">Log refuels and track efficiency.</p>
                    </div>
                </div>
                <button
                    onClick={() => setIsAddOpen(!isAddOpen)}
                    className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-orange-600 text-white hover:bg-orange-700"
                >
                    <Plus size={16} /> Log Fuel
                </button>
            </div>

            {isAddOpen && (
                <div className="p-4 border rounded-lg bg-gray-50 dark:bg-gray-900 dark:border-gray-700">
                    <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-5 gap-4 items-end">
                        <div>
                            <label className="block text-xs font-medium mb-1">Date</label>
                            <input {...register('fillDate')} type="date" defaultValue={new Date().toISOString().split('T')[0]} className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium mb-1">Liters</label>
                            <input {...register('liters')} type="number" step="0.01" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm" placeholder="0.00" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium mb-1">Cost (IDR)</label>
                            <input {...register('cost')} type="number" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm" placeholder="0" />
                        </div>
                        <div>
                            <label className="block text-xs font-medium mb-1">Odometer</label>
                            <input {...register('odometer')} type="number" className="py-2 px-3 block w-full border-gray-200 rounded-lg text-sm" placeholder="km" />
                        </div>
                        <button type="submit" className="py-2 px-3 bg-blue-600 text-white rounded-lg text-sm font-medium">Save</button>
                    </form>
                </div>
            )}

            <div className="border rounded-lg overflow-hidden dark:border-gray-700">
                <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                    <thead className="bg-gray-50 dark:bg-gray-700">
                        <tr>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Date</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Liters</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Cost</th>
                            <th className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase">Odometer</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                        {fuelLogs?.map(log => (
                            <tr key={log.id}>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{new Date(log.fillDate).toLocaleDateString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{log.liters} L</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">Rp {log.cost.toLocaleString()}</td>
                                <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{log.odometer.toLocaleString()} km</td>
                            </tr>
                        ))}
                        {fuelLogs?.length === 0 && (
                            <tr><td colSpan={4} className="p-8 text-center text-gray-500">No fuel records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
}
