import React, { useState, useEffect } from 'react';
import { Loader2 } from 'lucide-react';

// --- PENGATURAN BARU: Ambil biaya admin dari variabel, agar mudah diubah ---
const ADMIN_FEE = 2500;

export default function WithdrawalModal({ isOpen, onClose, onConfirm, financeData, user, openMessageModal }) {
    const [amount, setAmount] = useState('');
    const [otp, setOtp] = useState('');
    const [step, setStep] = useState(1);
    const [isLoading, setIsLoading] = useState(false);
    
    // State baru untuk menyimpan jumlah bersih yang dihitung
    const [netAmount, setNetAmount] = useState(0);

    // Efek untuk menghitung jumlah bersih secara real-time
    useEffect(() => {
        const grossAmount = parseFloat(amount);
        if (!isNaN(grossAmount) && grossAmount > ADMIN_FEE) {
            setNetAmount(grossAmount - ADMIN_FEE);
        } else {
            setNetAmount(0);
        }
    }, [amount]);


    const handleRequestOtp = async () => {
        const withdrawalAmount = parseFloat(amount);
        if (isNaN(withdrawalAmount) || withdrawalAmount <= 0) {
            openMessageModal('Gagal', 'Jumlah penarikan tidak valid.');
            return;
        }
        if (withdrawalAmount < 10000) {
            openMessageModal('Gagal', 'Jumlah penarikan minimal adalah Rp 10.000.');
            return;
        }
        if (withdrawalAmount > financeData.balance) {
            openMessageModal('Gagal', 'Saldo tidak mencukupi.');
            return;
        }
        if (netAmount <= 0) {
            openMessageModal('Gagal', `Jumlah penarikan harus lebih besar dari biaya admin (Rp ${ADMIN_FEE}).`);
            return;
        }

        setIsLoading(true);
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/generate_withdrawal_otp.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Gagal mengirim OTP.');
            
            openMessageModal('Berhasil', result.message);
            setStep(2);
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setIsLoading(false);
        }
    };

    const handleConfirmWithdrawal = () => {
        if (otp.length !== 6) {
            openMessageModal('Gagal', 'Kode OTP harus 6 digit.');
            return;
        }
        onConfirm(amount, otp);
    };

    const handleClose = () => {
        setAmount('');
        setOtp('');
        setStep(1);
        onClose();
    };

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-md">
                <div className="flex justify-between items-center p-4 border-b">
                    <h3 className="text-lg font-semibold">{step === 1 ? 'Ajukan Penarikan Dana' : 'Verifikasi Penarikan'}</h3>
                    <button onClick={handleClose} className="text-2xl">&times;</button>
                </div>

                {step === 1 && (
                    <div className="p-6 space-y-4">
                        <div className="text-center">
                            <p className="text-sm text-slate-500">Saldo Tersedia</p>
                            <p className="text-3xl font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(financeData.balance || 0)}</p>
                        </div>
                        <div>
                            <label className="font-medium text-sm">Jumlah Penarikan (Gross)</label>
                            <input
                                type="number"
                                value={amount}
                                onChange={(e) => setAmount(e.target.value)}
                                className="w-full p-2 border rounded-md mt-1"
                                placeholder="Min. Rp 10.000"
                            />
                        </div>

                        {/* --- BAGIAN BARU: Tampilan Rincian Biaya --- */}
                        {amount > 0 && (
                             <div className="bg-slate-50 p-3 rounded-md text-sm space-y-1">
                                <div className="flex justify-between">
                                    <span>Biaya Administrasi</span>
                                    <span>- {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(ADMIN_FEE)}</span>
                                </div>
                                <div className="flex justify-between font-bold border-t pt-1 mt-1">
                                    <span>Dana yang akan diterima (Net)</span>
                                    <span>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(netAmount)}</span>
                                </div>
                            </div>
                        )}

                        <div className="text-xs text-slate-500">
                            <p>Dana akan ditransfer ke rekening:</p>
                            <p className="font-semibold">{financeData.bank_name} - {financeData.account_number} a.n. {financeData.account_holder_name}</p>
                        </div>
                        <button onClick={handleRequestOtp} disabled={isLoading} className="w-full bg-blue-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-blue-700 disabled:bg-slate-400 flex items-center justify-center">
                            {isLoading && <Loader2 className="animate-spin mr-2" size={18} />}
                            {isLoading ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
                        </button>
                    </div>
                )}

                {step === 2 && (
                    <div className="p-6 space-y-4">
                        <p className="text-sm text-center">Kami telah mengirimkan kode 6 digit ke email Anda. Silakan masukkan kode di bawah ini untuk mengonfirmasi penarikan sebesar <strong>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(amount)}</strong>.</p>
                        <div>
                            <label className="font-medium text-sm">Kode OTP</label>
                            <input
                                type="text"
                                value={otp}
                                onChange={(e) => setOtp(e.target.value)}
                                maxLength={6}
                                className="w-full p-2 border rounded-md mt-1 text-center text-lg tracking-[8px]"
                                placeholder="------"
                            />
                        </div>
                         <div className="pt-2">
                             <button onClick={handleConfirmWithdrawal} disabled={isLoading} className="w-full bg-teal-600 text-white font-bold py-2 px-4 rounded-lg hover:bg-teal-700 disabled:bg-slate-400 flex items-center justify-center">
                                {isLoading && <Loader2 className="animate-spin mr-2" size={18} />}
                                {isLoading ? 'Memproses...' : 'Ajukan Penarikan'}
                            </button>
                             <button onClick={() => setStep(1)} className="w-full text-center text-sm text-slate-500 mt-2 hover:underline">
                                Kembali
                            </button>
                         </div>
                    </div>
                )}
            </div>
        </div>
    );
}

