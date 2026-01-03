import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateVehicle, useUpdateVehicle } from './api/vehicle.queries';
import { VehicleStatus, Vehicle } from '@vms/shared-types';

const vehicleSchema = z.object({
    licensePlate: z.string().regex(/^[A-Z]{1,2} \d{1,4} [A-Z]{0,3}$/, "Must match 'B 1234 XX'"),
    vin: z.string().min(10, 'VIN too short'),
    make: z.string().min(2),
    model: z.string().min(2),
    year: z.coerce.number().min(1900).max(new Date().getFullYear() + 1),
    status: z.nativeEnum(VehicleStatus).optional(),
    odometer: z.coerce.number().min(0),
});

type VehicleFormValues = z.infer<typeof vehicleSchema>;

type VehicleFormProps = {
    onClose: () => void;
    initialData?: Vehicle | null;
};

export default function VehicleForm({ onClose, initialData }: VehicleFormProps) {
    const createMutation = useCreateVehicle();
    const updateMutation = useUpdateVehicle();

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<VehicleFormValues>({
        resolver: zodResolver(vehicleSchema),
        defaultValues: initialData ? {
            licensePlate: initialData.licensePlate,
            vin: initialData.vin,
            make: initialData.make,
            model: initialData.model,
            year: initialData.year,
            status: initialData.status,
            odometer: initialData.odometer,
        } : {
            status: VehicleStatus.ACTIVE,
            year: new Date().getFullYear(),
            odometer: 0,
        }
    });

    const onSubmit = async (data: VehicleFormValues) => {
        try {
            if (initialData) {
                await updateMutation.mutateAsync({ id: initialData.id, data });
            } else {
                await createMutation.mutateAsync(data);
            }
            onClose();
        } catch (err) {
            console.error(err);
            alert('Failed to save vehicle');
        }
    };

    const isSaving = isSubmitting || createMutation.isPending || updateMutation.isPending;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* License Plate */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">License Plate</label>
                    <input
                        {...register('licensePlate')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="B 1234 XX"
                    />
                    {errors.licensePlate && <p className="text-red-500 text-xs mt-1">{errors.licensePlate.message}</p>}
                </div>

                {/* VIN */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">VIN</label>
                    <input
                        {...register('vin')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="VIN..."
                    />
                    {errors.vin && <p className="text-red-500 text-xs mt-1">{errors.vin.message}</p>}
                </div>

                {/* Make */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Make</label>
                    <input
                        {...register('make')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="Toyota"
                    />
                    {errors.make && <p className="text-red-500 text-xs mt-1">{errors.make.message}</p>}
                </div>

                {/* Model */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Model</label>
                    <input
                        {...register('model')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="Avanza"
                    />
                    {errors.model && <p className="text-red-500 text-xs mt-1">{errors.model.message}</p>}
                </div>

                {/* Year */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Year</label>
                    <input
                        {...register('year')}
                        type="number"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="2022"
                    />
                    {errors.year && <p className="text-red-500 text-xs mt-1">{errors.year.message}</p>}
                </div>

                {/* Odometer */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Odometer (km)</label>
                    <input
                        {...register('odometer')}
                        type="number"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="0"
                    />
                    {errors.odometer && <p className="text-red-500 text-xs mt-1">{errors.odometer.message}</p>}
                </div>

                {/* Status - Only show in Edit Mode */}
                {initialData && (
                    <div>
                        <label className="block text-sm font-medium mb-1 dark:text-white">Status</label>
                        <select
                            {...register('status')}
                            className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        >
                            {Object.values(VehicleStatus).map(status => (
                                <option key={status} value={status}>{status}</option>
                            ))}
                        </select>
                    </div>
                )}

            </div>

            <div className="flex justify-end gap-x-2">
                <button
                    type="button"
                    onClick={onClose}
                    className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-medium rounded-lg border border-gray-200 bg-white text-gray-800 shadow-sm hover:bg-gray-50 focus:outline-none focus:bg-gray-50 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-white dark:hover:bg-gray-800 dark:focus:bg-gray-800"
                >
                    Cancel
                </button>
                <button
                    type="submit"
                    disabled={isSaving}
                    className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700 focus:outline-none focus:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                >
                    {isSaving ? 'Saving...' : (initialData ? 'Update Vehicle' : 'Save Vehicle')}
                </button>
            </div>
        </form>
    );
}
