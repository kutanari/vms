import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { useCreateDriver, useUpdateDriver } from './api/driver.queries';
import { LicenseType, Driver } from '@vms/shared-types';

const driverSchema = z.object({
    fullName: z.string().min(2, 'Name too short'),
    licenseNumber: z.string().min(5, 'License number too short'),
    licenseType: z.nativeEnum(LicenseType),
    licenseExpiry: z.string().refine((val) => !isNaN(Date.parse(val)), {
        message: "Invalid date",
    }),
});

type DriverFormValues = z.infer<typeof driverSchema>;

type DriverFormProps = {
    onClose: () => void;
    initialData?: Driver | null;
};

export default function DriverForm({ onClose, initialData }: DriverFormProps) {
    const createMutation = useCreateDriver();
    const updateMutation = useUpdateDriver();

    const { register, handleSubmit, formState: { errors, isSubmitting } } = useForm<DriverFormValues>({
        resolver: zodResolver(driverSchema),
        defaultValues: initialData ? {
            fullName: initialData.fullName,
            licenseNumber: initialData.licenseNumber,
            licenseType: initialData.licenseType,
            licenseExpiry: new Date(initialData.licenseExpiry).toISOString().split('T')[0],
        } : {
            licenseType: LicenseType.SIM_A,
        }
    });

    const onSubmit = async (data: DriverFormValues) => {
        try {
            const payload = {
                ...data,
                licenseExpiry: new Date(data.licenseExpiry).toISOString()
            };

            if (initialData) {
                await updateMutation.mutateAsync({ id: initialData.id, data: payload });
            } else {
                await createMutation.mutateAsync(payload);
            }
            onClose();
        } catch (err) {
            console.error(err);
            alert('Failed to save driver');
        }
    };

    const isSaving = isSubmitting || createMutation.isPending || updateMutation.isPending;

    return (
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">Full Name</label>
                    <input
                        {...register('fullName')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="John Doe"
                    />
                    {errors.fullName && <p className="text-red-500 text-xs mt-1">{errors.fullName.message}</p>}
                </div>

                {/* License Number */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">License Number</label>
                    <input
                        {...register('licenseNumber')}
                        type="text"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                        placeholder="1234-5678-9012"
                    />
                    {errors.licenseNumber && <p className="text-red-500 text-xs mt-1">{errors.licenseNumber.message}</p>}
                </div>

                {/* License Type */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">License Type</label>
                    <select
                        {...register('licenseType')}
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                    >
                        {Object.values(LicenseType).map(type => (
                            <option key={type} value={type}>{type}</option>
                        ))}
                    </select>
                </div>

                {/* License Expiry */}
                <div>
                    <label className="block text-sm font-medium mb-1 dark:text-white">License Expiry</label>
                    <input
                        {...register('licenseExpiry')}
                        type="date"
                        className="py-3 px-4 block w-full border-gray-200 rounded-lg text-sm focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600"
                    />
                    {errors.licenseExpiry && <p className="text-red-500 text-xs mt-1">{errors.licenseExpiry.message}</p>}
                </div>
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
                    {isSaving ? 'Saving...' : (initialData ? 'Update Driver' : 'Save Driver')}
                </button>
            </div>
        </form>
    );
}
