import React, { useState } from 'react';

export default function RegisterModal({ isOpen, onClose, onSwitchToLogin, onRegisterSuccess, openMessageModal }) {
    const [error, setError] = useState("");
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleRegister = async (e) => {
        e.preventDefault();
        setError("");
        
        const { nama, wa, tempat_lahir, tanggal_lahir, jenis_kelamin, email, password, ulangi_password } = e.target.elements;

        // Validasi password harus sama
        if (password.value !== ulangi_password.value) {
            setError("Password dan Ulangi Password tidak cocok.");
            return;
        }

        setIsLoading(true);
        
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/register.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    nama: nama.value,
                    wa: wa.value,
                    tempat_lahir: tempat_lahir.value,
                    tanggal_lahir: tanggal_lahir.value,
                    jenis_kelamin: jenis_kelamin.value,
                    email: email.value,
                    password: password.value,
                }),
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                // Langsung gunakan objek 'user' dari respons API yang berisi ID asli dari database
                onRegisterSuccess(result.user);
            } else {
                setError(result.message || "Terjadi kesalahan saat pendaftaran.");
            }
        } catch (err) {
            setError("Tidak dapat terhubung ke server.");
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-5 border-b">
                    <h3 className="text-xl font-semibold">Daftar Akun Baru</h3>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                <div className="p-6">
                    <form onSubmit={handleRegister}>
                        <div className="space-y-4">
                            <input name="nama" type="text" placeholder="Nama Lengkap" className="w-full p-2.5 border rounded-md" required />
                            <input name="wa" type="tel" placeholder="No. Whatsapp Aktif" className="w-full p-2.5 border rounded-md" required />
                            <div className="grid grid-cols-2 gap-4">
                                <input name="tempat_lahir" type="text" placeholder="Tempat Lahir" className="w-full p-2.5 border rounded-md" required />
                                <input name="tanggal_lahir" type="date" placeholder="Tanggal Lahir" className="w-full p-2.5 border rounded-md" required />
                            </div>
                            <select name="jenis_kelamin" className="w-full p-2.5 border rounded-md" required>
                                <option value="" disabled selected>Pilih Jenis Kelamin</option>
                                <option value="Laki-Laki">Laki-Laki</option>
                                <option value="Perempuan">Perempuan</option>
                            </select>
                            <input name="email" type="email" placeholder="Email" className="w-full p-2.5 border rounded-md" required />
                            <input name="password" type="password" placeholder="Password (min. 6 karakter)" className="w-full p-2.5 border rounded-md" required />
                            <input name="ulangi_password" type="password" placeholder="Ulangi Password" className="w-full p-2.5 border rounded-md" required />
                        </div>
                        {error && <p className="text-red-500 text-sm mt-4">{error}</p>}
                        <button type="submit" disabled={isLoading} className="w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg mt-6 hover:bg-teal-700 disabled:bg-slate-400">
                            {isLoading ? 'Mendaftarkan...' : 'Daftar'}
                        </button>
                    </form>
                </div>
                <div className="p-5 border-t bg-slate-50 text-center">
                    <p className="text-sm">Sudah punya akun? <button type="button" onClick={onSwitchToLogin} className="font-semibold text-teal-600">Masuk</button></p>
                </div>
            </div>
        </div>
    );
}
