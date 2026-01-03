import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useDrivers, useDeleteDriver } from './api/driver.queries';
import { Plus, Search, Trash2, Edit2, AlertTriangle } from 'lucide-react';
import DriverForm from './driver-form';
import { Driver } from '@vms/shared-types';

export default function DriverList() {
    const { data: drivers, isLoading, error } = useDrivers();
    const deleteMutation = useDeleteDriver();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [editingDriver, setEditingDriver] = useState<Driver | null>(null);

    const handleCreate = () => {
        setEditingDriver(null);
        setIsModalOpen(true);
    };

    const handleEdit = (driver: Driver) => {
        setEditingDriver(driver);
        setIsModalOpen(true);
    };

    const handleDelete = async (id: string) => {
        if (window.confirm('Are you sure you want to delete this driver?')) {
            await deleteMutation.mutateAsync(id);
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingDriver(null);
    };

    const isExpiringSoon = (dateStr: string | Date) => {
        const expiry = new Date(dateStr);
        const now = new Date();
        const diffTime = expiry.getTime() - now.getTime();
        const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
        return diffDays < 30;
    };

    if (isLoading) return <div className="p-4">Loading drivers...</div>;
    if (error) return <div className="p-4 text-red-500">Error loading drivers</div>;

    return (
        <div className="flex flex-col">
            {/* Header Actions */}
            <div className="flex justify-between items-center mb-6">
                <div className="relative max-w-xs w-full">
                    <div className="absolute inset-y-0 start-0 flex items-center ps-3 pointer-events-none">
                        <Search className="size-4 text-gray-400" />
                    </div>
                    <input type="text" className="py-2 px-3 ps-10 block w-full border-gray-200 shadow-sm rounded-lg text-sm focus:z-10 focus:border-blue-500 focus:ring-blue-500 disabled:opacity-50 disabled:pointer-events-none dark:bg-slate-900 dark:border-gray-700 dark:text-gray-400 dark:focus:ring-gray-600" placeholder="Search drivers" />
                </div>
                <button
                    onClick={handleCreate}
                    className="py-2 px-3 inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-50 disabled:pointer-events-none"
                >
                    <Plus className="size-4" />
                    Add Driver
                </button>
            </div>

            {/* Table */}
            <div className="-m-1.5 overflow-x-auto">
                <div className="p-1.5 min-w-full inline-block align-middle">
                    <div className="border rounded-lg overflow-hidden dark:border-gray-700 shadow-sm">
                        <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700">
                            <thead className="bg-gray-50 dark:bg-gray-700">
                                <tr>
                                    <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Full Name</th>
                                    <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase dark:text-gray-400">License Number</th>
                                    <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Type</th>
                                    <th scope="col" className="px-6 py-3 text-start text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Expiry</th>
                                    <th scope="col" className="px-6 py-3 text-end text-xs font-medium text-gray-500 uppercase dark:text-gray-400">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                                {drivers?.map((d) => {
                                    const expiring = isExpiringSoon(d.licenseExpiry);
                                    return (
                                        <tr key={d.id} className="hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-800 dark:text-gray-200">
                                                {d.fullName}
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{d.licenseNumber}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-800 dark:text-gray-200">{d.licenseType}</td>
                                            <td className="px-6 py-4 whitespace-nowrap text-sm">
                                                <span className={`inline-flex items-center gap-x-1.5 ${expiring ? 'text-red-600 font-bold' : 'text-gray-800 dark:text-gray-200'}`}>
                                                    {new Date(d.licenseExpiry).toLocaleDateString()}
                                                    {expiring && <AlertTriangle className="size-4" />}
                                                </span>
                                            </td>
                                            <td className="px-6 py-4 whitespace-nowrap text-end text-sm font-medium">
                                                <div className="flex justify-end gap-x-2">
                                                    <button
                                                        onClick={() => handleEdit(d)}
                                                        className="inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent text-blue-600 hover:text-blue-800 disabled:opacity-50 disabled:pointer-events-none dark:text-blue-500 dark:hover:text-blue-400"
                                                    >
                                                        <Edit2 className="size-4" />
                                                    </button>
                                                    <button
                                                        onClick={() => handleDelete(d.id)}
                                                        className="inline-flex items-center gap-x-2 text-sm font-semibold rounded-lg border border-transparent text-red-600 hover:text-red-800 disabled:opacity-50 disabled:pointer-events-none dark:text-red-500 dark:hover:text-red-400"
                                                    >
                                                        <Trash2 className="size-4" />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })}
                                {drivers?.length === 0 && (
                                    <tr>
                                        <td colSpan={5} className="px-6 py-10 text-center text-sm text-gray-500">No drivers found. Add one to get started.</td>
                                    </tr>
                                )}
                            </tbody>
                        </table>
                    </div>
                </div>
            </div>

            {/* Modal Overlay */}
            {isModalOpen && (
                <div className="fixed inset-0 z-[60] overflow-x-hidden overflow-y-auto w-full h-full flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white border shadow-sm rounded-xl w-full max-w-lg dark:bg-gray-800 dark:border-gray-700 pointer-events-auto">
                        <div className="flex justify-between items-center py-3 px-4 border-b dark:border-gray-700">
                            <h3 className="font-bold text-gray-800 dark:text-white">
                                {editingDriver ? 'Edit Driver' : 'Add New Driver'}
                            </h3>
                            <button type="button" onClick={handleCloseModal} className="flex justify-center items-center size-7 text-sm font-semibold rounded-full border border-transparent text-gray-800 hover:bg-gray-100 disabled:opacity-50 disabled:pointer-events-none dark:text-white dark:hover:bg-gray-700 dark:focus:outline-none dark:focus:ring-1 dark:focus:ring-gray-600">
                                <span className="sr-only">Close</span>
                                <svg className="flex-shrink-0 size-4" xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18" /><path d="m6 6 18 18" /></svg>
                            </button>
                        </div>
                        <div className="p-4 overflow-y-auto">
                            <DriverForm
                                onClose={handleCloseModal}
                                initialData={editingDriver}
                            />
                        </div>
                    </div>
                </div>
            )}

        </div>
    );
}
