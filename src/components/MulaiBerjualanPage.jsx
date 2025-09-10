import React from 'react';

// Komponen untuk memilih tipe akun penjual
export default function MulaiJualanModal({ isOpen, onClose, onSelectRole, user }) {
    if (!isOpen) return null;

    const handleSelect = (role) => {
        // Fungsi ini akan memanggil handler di App.jsx
        // App.jsx akan memutuskan apakah akan membuka form registrasi atau langsung ke dashboard
        onSelectRole(role);
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-5 border-b">
                    <h3 className="text-xl font-semibold">Pilih Tipe Akun Penjual</h3>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                <div className="p-6 space-y-4">
                    {/* --- PERBAIKAN DI SINI --- */}
                    <div 
                        onClick={() => handleSelect('seller')}
                        className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer"
                    >
                        <h4 className="font-bold">
                            {/* Jika user adalah seller, tampilkan "Masuk Toko", jika bukan, tampilkan "Daftar Toko" */}
                            {user && user.role === 'seller' ? 'Masuk Toko' : 'Daftar Toko Online'}
                        </h4>
                        <p className="text-sm text-slate-600">
                            {user && user.role === 'seller' ? 'Lanjutkan ke dashboard toko Anda.' : 'Buka toko Anda sendiri dan jangkau lebih banyak pelanggan.'}
                        </p>
                    </div>
                    
                    <div 
                        onClick={() => handleSelect('reseller')}
                        className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer"
                    >
                        <h4 className="font-bold">Daftar Reseller</h4>
                        <p className="text-sm text-slate-600">Jual kembali produk dari penjual lain tanpa perlu stok barang.</p>
                    </div>
                    <div 
                        onClick={() => handleSelect('affiliate')}
                        className="p-4 border rounded-lg hover:bg-teal-50 cursor-pointer"
                    >
                        <h4 className="font-bold">Daftar Affiliate</h4>
                        <p className="text-sm text-slate-600">Dapatkan komisi dengan mempromosikan produk dari marketplace.</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
