import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { Users, Search, Trash2, Edit, RefreshCw } from 'lucide-react';

// --- PERUBAHAN: Komponen sekarang menerima prop userType ---
export default function ManageUsersPage({ openMessageModal, userType }) {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const pageTitle = `Manajemen Pengguna: ${userType.charAt(0).toUpperCase() + userType.slice(1)}`;

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            // --- PERUBAHAN: URL API sekarang dinamis berdasarkan userType ---
            const response = await fetch(`https://newdev.semi.biz.id/api/get_all_users.php?role=${userType}`);
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Gagal memuat data pengguna.');
            }
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            openMessageModal('Error', error.message);
            setUsers([]);
        } finally {
            setIsLoading(false);
        }
    }, [openMessageModal, userType]); // userType ditambahkan sebagai dependency

    useEffect(() => {
        fetchData();
    }, [fetchData]); // fetchData akan berubah jika userType berubah, memicu re-fetch

    const handleAction = async (action, userId, newRole = null) => {
        const confirmMessage = action === 'delete_user'
            ? 'Apakah Anda yakin ingin MENGHAPUS pengguna ini secara permanen? Aksi ini akan menghapus semua data terkait (toko, produk, pesanan) dan tidak dapat dibatalkan.'
            : `Apakah Anda yakin ingin mengubah peran pengguna ini menjadi '${newRole}'?`;
        
        // Menggunakan window.confirm karena 'confirm' saja tidak terdefinisi di React
        if (!window.confirm(confirmMessage)) return;

        try {
            const response = await fetch('https://newdev.semi.biz.id/api/manage_user.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action, userId, newRole })
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || 'Gagal melakukan aksi.');
            }
            openMessageModal('Berhasil', result.message);
            fetchData(); // Muat ulang data setelah berhasil
        } catch (error) {
            openMessageModal('Error', error.message);
        }
    };
    
    const handleChangeRole = (userId, currentRole) => {
        // Menggunakan window.prompt
        const newRole = window.prompt("Masukkan peran baru (customer/seller/reseller/affiliate):", currentRole);
        if (newRole && ['customer', 'seller', 'reseller', 'affiliate'].includes(newRole.toLowerCase())) {
            handleAction('change_role', userId, newRole);
        } else if (newRole !== null) {
            openMessageModal('Tidak Valid', "Peran yang dimasukkan tidak valid.");
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter(user =>
            (user.nama || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
        );
    }, [users, searchTerm]);

    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold">{pageTitle}</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input 
                            type="text"
                            placeholder="Cari nama atau email..."
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                            className="pl-9 pr-3 py-2 border rounded-md w-64 text-sm"
                        />
                    </div>
                     <button onClick={fetchData} disabled={isLoading} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-50">
                        <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                </div>
            </div>

            {isLoading ? (
                <p>Memuat data pengguna...</p>
            ) : (
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="p-3 text-left font-semibold">Nama</th>
                                    <th className="p-3 text-left font-semibold">Email & Kontak</th>
                                    <th className="p-3 text-left font-semibold">Peran</th>
                                    <th className="p-3 text-left font-semibold">Tgl. Bergabung</th>
                                    <th className="p-3 text-left font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredUsers.map(user => (
                                    <tr key={user.id} className="border-t hover:bg-slate-50">
                                        <td className="p-3">
                                            <p className="font-medium text-slate-800">{user.nama}</p>
                                            <p className="text-xs text-slate-500">{user.store_name || `ID Pengguna: ${user.id}`}</p>
                                        </td>
                                        <td className="p-3">
                                            <p>{user.email}</p>
                                            <p className="text-xs text-slate-500">{user.no_whatsapp}</p>
                                        </td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${
                                                user.role === 'seller' ? 'bg-teal-100 text-teal-800' :
                                                user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'
                                            }`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-3 text-slate-600">{new Date(user.created_at).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleChangeRole(user.id, user.role)} title="Ubah Peran" className="p-1.5 hover:bg-slate-200 rounded-md">
                                                    <Edit size={14} className="text-blue-600" />
                                                </button>
                                                <button onClick={() => handleAction('delete_user', user.id)} title="Hapus Pengguna" className="p-1.5 hover:bg-slate-200 rounded-md">
                                                    <Trash2 size={14} className="text-red-600" />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </div>
    );
}
