import React, { useState, useEffect } from 'react';

// Komponen untuk halaman profil pengguna
export default function UserProfilePage({ user, onUpdateUserProfile, openMessageModal }) {
    // State untuk menyimpan data form, diinisialisasi dengan data user
    const [formData, setFormData] = useState({
        nama: '',
        no_whatsapp: '',
        email: '',
        tempat_lahir: '',
        tanggal_lahir: '',
        jenis_kelamin: '',
    });

    // State untuk mengontrol mode edit
    const [isEditing, setIsEditing] = useState(false);

    // Mengisi form dengan data pengguna saat komponen dimuat atau saat data user berubah
    useEffect(() => {
        if (user) {
            setFormData({
                nama: user.name || '',
                no_whatsapp: user.no_whatsapp || '',
                email: user.email || '',
                tempat_lahir: user.tempat_lahir || '',
                tanggal_lahir: user.tanggal_lahir || '',
                jenis_kelamin: user.jenis_kelamin || '',
            });
        }
    }, [user]);

    // Handler untuk setiap perubahan pada input form
    const handleChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    // Handler saat form disubmit
    const handleSubmit = (e) => {
        e.preventDefault();
        onUpdateUserProfile(formData); // Panggil fungsi dari App.jsx untuk update
        setIsEditing(false); // Keluar dari mode edit setelah menyimpan
    };

    if (!user) {
        return <div className="container mx-auto p-8 text-center">Memuat data pengguna...</div>;
    }

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Profil Akun Saya</h1>
            <div className="bg-white p-8 rounded-lg shadow-md">
                <form onSubmit={handleSubmit}>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Nama Lengkap */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Nama Lengkap</label>
                            <input type="text" name="nama" value={formData.nama} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                        </div>
                        {/* No. WhatsApp */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">No. WhatsApp Aktif</label>
                            <input type="tel" name="no_whatsapp" value={formData.no_whatsapp} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                        </div>
                        {/* Email (tidak bisa diubah) */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Email</label>
                            <input type="email" name="email" value={formData.email} disabled className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm bg-gray-100" />
                        </div>
                        {/* Tempat Lahir */}
                         <div>
                            <label className="block text-sm font-medium text-gray-700">Tempat Lahir</label>
                            <input type="text" name="tempat_lahir" value={formData.tempat_lahir} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                        </div>
                        {/* Tanggal Lahir */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Tanggal Lahir</label>
                            <input type="date" name="tanggal_lahir" value={formData.tanggal_lahir} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100" />
                        </div>
                        {/* Jenis Kelamin */}
                        <div>
                            <label className="block text-sm font-medium text-gray-700">Jenis Kelamin</label>
                            <select name="jenis_kelamin" value={formData.jenis_kelamin} onChange={handleChange} disabled={!isEditing} className="mt-1 block w-full p-2 border border-gray-300 rounded-md shadow-sm disabled:bg-gray-100">
                                <option value="">Pilih...</option>
                                <option value="Laki-Laki">Laki-Laki</option>
                                <option value="Perempuan">Perempuan</option>
                            </select>
                        </div>
                    </div>
                    <div className="mt-6 flex justify-end gap-4">
                        {isEditing ? (
                            <>
                                <button type="button" onClick={() => setIsEditing(false)} className="px-4 py-2 bg-gray-200 text-gray-800 rounded-md hover:bg-gray-300">
                                    Batal
                                </button>
                                <button type="submit" className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
                                    Simpan Perubahan
                                </button>
                            </>
                        ) : (
                            <button type="button" onClick={() => setIsEditing(true)} className="px-4 py-2 bg-teal-600 text-white rounded-md hover:bg-teal-700">
                                Ubah Profil
                            </button>
                        )}
                    </div>
                </form>
            </div>
        </div>
    );
}
