import React, { useState, useEffect } from 'react';
import { Tag, Percent, Calendar, Loader2 } from 'lucide-react';

export default function CreateVoucherModal({ isOpen, onClose, onSave, openMessageModal }) {
    const initialState = {
        code: '',
        type: 'fixed',
        value: '',
        expiry_date: ''
    };
    
    const [voucherData, setVoucherData] = useState(initialState);
    const [isLoading, setIsLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            setVoucherData(initialState);
        }
    }, [isOpen]);

    const handleChange = (e) => {
        const { name, value } = e.target;
        setVoucherData(prev => ({ ...prev, [name]: value }));
    };
    
    const generateRandomCode = () => {
        const prefix = "DISKON";
        const randomChars = Math.random().toString(36).substring(2, 8).toUpperCase();
        setVoucherData(prev => ({...prev, code: prefix + randomChars}));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsLoading(true);

        try {
            await onSave(voucherData);
        } catch (error) {
            // Error sudah ditangani di onSave, di sini hanya set loading
        } finally {
            setIsLoading(false);
        }
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-lg">
                <div className="flex justify-between items-center p-5 border-b">
                    <h3 className="text-xl font-semibold">Buat Voucher Baru</h3>
                    <button onClick={onClose} disabled={isLoading} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                <form onSubmit={handleSubmit}>
                    <div className="p-6 space-y-4">
                        <div>
                            <label className="font-semibold text-sm block mb-1">Kode Voucher</label>
                            <div className="flex gap-2">
                                <input 
                                    name="code" 
                                    value={voucherData.code} 
                                    onChange={handleChange}
                                    type="text"
                                    placeholder="e.g., DISKONHEMAT"
                                    className="w-full p-2 border rounded-md uppercase"
                                    required 
                                    minLength="5"
                                />
                                <button type="button" onClick={generateRandomCode} className="px-3 py-2 text-sm font-semibold border border-slate-300 rounded-lg hover:bg-slate-100 whitespace-nowrap">
                                    Buat Kode
                                </button>
                            </div>
                        </div>
                        
                        <div>
                            <label className="font-semibold text-sm block mb-1">Jenis Diskon</label>
                            <div className="flex gap-4 mt-2">
                                <label className="flex items-center gap-2">
                                    <input type="radio" name="type" value="fixed" checked={voucherData.type === 'fixed'} onChange={handleChange} />
                                    <Tag size={16} /> Potongan Harga (Rp)
                                </label>
                                <label className="flex items-center gap-2">
                                    <input type="radio" name="type" value="percentage" checked={voucherData.type === 'percentage'} onChange={handleChange} />
                                    <Percent size={16} /> Persentase (%)
                                </label>
                            </div>
                        </div>

                        <div>
                            <label className="font-semibold text-sm block mb-1">Nilai Voucher</label>
                            <input 
                                name="value" 
                                value={voucherData.value}
                                onChange={handleChange}
                                type="number"
                                placeholder={voucherData.type === 'fixed' ? 'e.g., 10000' : 'e.g., 10'}
                                className="w-full p-2 border rounded-md"
                                required 
                                min="1"
                                max={voucherData.type === 'percentage' ? '100' : undefined}
                            />
                        </div>

                        <div>
                            <label className="font-semibold text-sm block mb-1">Tanggal Kedaluwarsa (Opsional)</label>
                            <input 
                                name="expiry_date" 
                                value={voucherData.expiry_date}
                                onChange={handleChange}
                                type="date"
                                className="w-full p-2 border rounded-md"
                                min={new Date().toISOString().split('T')[0]} // Tanggal hari ini
                            />
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 p-4 bg-slate-50 border-t">
                        <button type="button" onClick={onClose} disabled={isLoading} className="px-4 py-2 text-sm font-semibold border border-slate-300 rounded-lg hover:bg-slate-100">Batal</button>
                        <button type="submit" disabled={isLoading} className="px-6 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-2">
                            {isLoading && <Loader2 className="animate-spin" size={18} />}
                            {isLoading ? 'Menyimpan...' : 'Simpan Voucher'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
