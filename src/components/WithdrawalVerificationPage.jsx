import React, { useState, useEffect, useCallback } from 'react';
import { CheckCircle, XCircle, RefreshCw, AlertTriangle, Inbox, DollarSign, ChevronDown } from 'lucide-react';

// Komponen untuk kartu ringkasan di atas
const SummaryCard = ({ title, value, icon, colorClass }) => (
    <div className={`bg-white p-4 rounded-lg shadow-sm border-l-4 ${colorClass}`}>
        <div className="flex items-center">
            <div className="mr-4">{icon}</div>
            <div>
                <p className="text-sm text-slate-500">{title}</p>
                <p className="text-2xl font-bold">{value}</p>
            </div>
        </div>
    </div>
);

// Komponen untuk menampilkan setiap baris riwayat penarikan
const WithdrawalHistoryRow = ({ request, onProcess, processingId }) => {
    const getStatusChip = (status) => {
        switch (status) {
            case 'Selesai': return 'bg-green-100 text-green-800';
            case 'Ditolak': return 'bg-red-100 text-red-800';
            case 'Pending':
            default: return 'bg-yellow-100 text-yellow-800';
        }
    };

    return (
        <div className="flex flex-wrap justify-between items-center p-3 border-b last:border-b-0">
            <div className="flex-1 min-w-[150px]">
                <p className="font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(request.amount)}</p>
                <p className="text-xs text-slate-500">Req ID: {request.id} | {new Date(request.request_date).toLocaleDateString('id-ID')}</p>
            </div>
            <div className="flex-1 min-w-[150px] text-center">
                <span className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusChip(request.status)}`}>
                    {request.status}
                </span>
            </div>
            <div className="flex-1 min-w-[200px] flex justify-end gap-2 mt-2 md:mt-0">
                {request.status === 'Pending' && (
                    <>
                        <button 
                            onClick={() => onProcess(request.id, 'Ditolak')}
                            disabled={processingId === request.id}
                            className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 disabled:bg-slate-400 flex items-center gap-1"
                        >
                            <XCircle size={14} /> Tolak
                        </button>
                        <button 
                            onClick={() => onProcess(request.id, 'Selesai')}
                            disabled={processingId === request.id}
                            className="px-2 py-1 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-slate-400 flex items-center gap-1"
                        >
                             {processingId === request.id ? 'Memproses...' : <><CheckCircle size={14} /> Setujui</>}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
};


export default function WithdrawalVerificationPage({ openMessageModal }) {
    const [sellerData, setSellerData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const [expandedSeller, setExpandedSeller] = useState(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`https://newdev.semi.biz.id/api/get_seller_finance_summary_admin.php?t=${timestamp}`);
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Gagal memuat data keuangan penjual.');
            }
            setSellerData(Array.isArray(data) ? data : []);
        } catch (error) {
            openMessageModal('Error', error.message);
            setSellerData([]);
        } finally {
            setIsLoading(false);
        }
    }, [openMessageModal]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleProcess = async (requestId, action) => {
        let adminNotes = '';
        if (action === 'Ditolak') {
            adminNotes = prompt('Masukkan alasan penolakan (opsional):');
            if (adminNotes === null) return;
        }

        setProcessingId(requestId);
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/process_withdrawal.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId, action, adminNotes })
            });
            const result = await response.json();
            if (!response.ok) {
                throw new Error(result.message || `Gagal memproses permintaan #${requestId}.`);
            }
            openMessageModal('Berhasil', result.message);
            fetchData();
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setProcessingId(null);
        }
    };
    
    const toggleSellerDetails = (sellerId) => {
        setExpandedSeller(expandedSeller === sellerId ? null : sellerId);
    };

    const overallSummary = sellerData.reduce((acc, seller) => {
        const pending = seller.riwayat_penarikan.filter(r => r.status === 'Pending');
        acc.pending_count += pending.length;
        acc.pending_amount += pending.reduce((sum, r) => sum + parseFloat(r.amount), 0);
        return acc;
    }, { pending_count: 0, pending_amount: 0 });

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Laporan & Verifikasi Penarikan Seller</h2>
                <button onClick={fetchData} disabled={isLoading} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-50">
                    <RefreshCw className={`h-5 w-5 ${isLoading ? 'animate-spin' : ''}`} />
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <SummaryCard 
                    title="Total Permintaan Pending"
                    value={overallSummary.pending_count}
                    icon={<AlertTriangle className="h-8 w-8 text-yellow-500" />}
                    colorClass="border-yellow-500"
                />
                <SummaryCard 
                    title="Total Dana Pending"
                    value={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(overallSummary.pending_amount)}
                    icon={<DollarSign className="h-8 w-8 text-blue-500" />}
                    colorClass="border-blue-500"
                />
            </div>

            {isLoading ? (
                <p>Memuat data penjual...</p>
            ) : sellerData.length === 0 ? (
                 <div className="text-center py-10">
                    <Inbox className="h-12 w-12 mx-auto text-slate-400" />
                    <p className="mt-2 text-slate-500">Tidak ada data keuangan penjual yang ditemukan.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {sellerData.map(seller => (
                        <div key={seller.store_id} className="bg-white border rounded-lg shadow-sm">
                            <button onClick={() => toggleSellerDetails(seller.store_id)} className="w-full flex justify-between items-center p-4 text-left">
                                <div>
                                    <p className="font-semibold text-lg">{seller.store_name}</p>
                                    <p className="text-sm text-slate-500">ID Toko: {seller.store_id}</p>
                                </div>
                                <ChevronDown className={`transition-transform ${expandedSeller === seller.store_id ? 'rotate-180' : ''}`} />
                            </button>
                            
                            {expandedSeller === seller.store_id && (
                                <div className="p-4 border-t">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center mb-4">
                                        <div className="bg-green-50 p-2 rounded-md"><p className="text-xs">Total Penjualan</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_penjualan)}</p></div>
                                        <div className="bg-blue-50 p-2 rounded-md"><p className="text-xs">Total Ditarik</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_penarikan)}</p></div>
                                        <div className="bg-teal-50 p-2 rounded-md"><p className="text-xs">Keuntungan Platform</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_keuntungan)}</p></div>
                                    </div>
                                    
                                    <h4 className="font-semibold text-md mb-2">Riwayat Penarikan</h4>
                                    <div className="border rounded-md">
                                        {seller.riwayat_penarikan.length > 0 ? seller.riwayat_penarikan.map(req => (
                                            <WithdrawalHistoryRow 
                                                key={req.id}
                                                request={req}
                                                onProcess={handleProcess}
                                                processingId={processingId}
                                            />
                                        )) : (
                                            <p className="p-4 text-sm text-center text-slate-500">Belum ada riwayat penarikan.</p>
                                        )}
                                    </div>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}

