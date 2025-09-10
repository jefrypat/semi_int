import React, { useState } from 'react';

export default function LoginModal({ isOpen, onClose, onSwitchToRegister, onLoginSuccess, openMessageModal }) {
    const [isLoading, setIsLoading] = useState(false);

    if (!isOpen) return null;

    const handleLogin = async (e) => { 
        e.preventDefault(); 
        setIsLoading(true);
        const { email, password } = e.target.elements; 
        
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/login.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.value, password: password.value }),
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                // --- PERBAIKAN DI SINI ---
                // Kirim seluruh objek 'user' dari database saat login berhasil
                onLoginSuccess(result.user);
            } else {
                openMessageModal("Login Gagal", result.message || "Terjadi kesalahan.");
            }
        } catch (err) {
            openMessageModal("Error", "Tidak dapat terhubung ke server.");
        } finally {
            setIsLoading(false);
        }
    };
    
    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-5 border-b">
                    <h3 className="text-xl font-semibold">Masuk</h3>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                <div className="p-6">
                    <form onSubmit={handleLogin}>
                        <div className="space-y-4">
                            <input name="email" type="email" placeholder="Email" className="w-full p-2.5 border rounded-md" required />
                            <input name="password" type="password" placeholder="Password" className="w-full p-2.5 border rounded-md" required />
                        </div>
                        <button type="submit" disabled={isLoading} className="w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg mt-6 hover:bg-teal-700 disabled:bg-slate-400">
                            {isLoading ? 'Memproses...' : 'Masuk'}
                        </button>
                    </form>
                </div>
                <div className="p-5 border-t bg-slate-50 text-center">
                    <p className="text-sm">Belum punya akun? <button type="button" onClick={onSwitchToRegister} className="font-semibold text-teal-600">Daftar</button></p>
                </div>
            </div>
        </div>
    );
}
