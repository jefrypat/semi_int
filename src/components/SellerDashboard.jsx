import React, { useState, useEffect, useCallback } from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts';
import { Loader2 } from 'lucide-react'; // --- PERBAIKAN KUNCI: Baris ini ditambahkan ---
import AddProductModal from './AddProductModal'; 
import ProcessOrderModal from './ProcessOrderModal';
import CreateVoucherModal from './CreateVoucherModal';
import WithdrawalModal from './WithdrawalModal';

// --- Sub-Komponen Tampilan (Tidak ada perubahan di sini) ---

const formatOrderId = (order) => {
    if (!order || !order.order_date || !order.id) return `SME-XXXXXX-XXX`;
    const date = new Date(order.order_date);
    const year = date.getFullYear().toString().slice(-2);
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const day = date.getDate().toString().padStart(2, '0');
    const trxId = order.id.toString().padStart(3, '0');
    return `SME-${year}${month}${day}-${trxId}`;
};

const getStatusChip = (status) => {
    const lowerCaseStatus = (status || 'Baru').toLowerCase();
    switch (lowerCaseStatus) {
        case 'selesai': return 'bg-green-100 text-green-800';
        case 'dikirim': return 'bg-cyan-100 text-cyan-800';
        case 'diproses': return 'bg-yellow-100 text-yellow-800';
        case 'dibatalkan': return 'bg-red-100 text-red-800';
        case 'komplain': return 'bg-purple-100 text-purple-800';
        case 'baru':
        default: return 'bg-blue-100 text-blue-800';
    }
};

const DashboardView = ({ products, summary }) => {
    const chartData = products.slice(0, 5).map(p => ({ name: p.name.substring(0, 10) + '...', Terjual: p.sold || 0 }));
    return (
        <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="bg-green-100 p-4 rounded-lg"><p className="text-sm text-green-800">Total Penjualan</p><p className="text-2xl font-bold text-green-800">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(summary.totalSales || 0)}</p></div>
                <div className="bg-blue-100 p-4 rounded-lg"><p className="text-sm text-blue-800">Produk Aktif</p><p className="text-2xl font-bold text-blue-800">{summary.activeProducts || 0}</p></div>
                <div className="bg-orange-100 p-4 rounded-lg"><p className="text-sm text-orange-800">Pesanan Baru</p><p className="text-2xl font-bold text-orange-800">{summary.newOrders || 0}</p></div>
            </div>
            <div>
                <h3 className="text-xl font-bold mb-4">Analisis Produk Terlaris</h3>
                <div style={{ width: '100%', height: 300 }}>
                    <ResponsiveContainer><BarChart data={chartData}><CartesianGrid strokeDasharray="3 3" /><XAxis dataKey="name" /><YAxis /><Tooltip /><Legend /><Bar dataKey="Terjual" fill="#0d9488" /></BarChart></ResponsiveContainer>
                </div>
            </div>
        </div>
    );
};

const ProductListView = ({ products, onAddProduct, onEditProduct, onDeleteProduct }) => (
    <div>
        <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">Manajemen Produk</h3><button onClick={onAddProduct} className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700">Tambah Produk</button></div>
        <div className="overflow-x-auto bg-white rounded-lg shadow"><table className="w-full text-sm text-left"><thead className="bg-slate-100"><tr><th className="p-3">Produk</th><th className="p-3">Harga</th><th className="p-3">Stok</th><th className="p-3">Terjual</th><th className="p-3">Aksi</th></tr></thead><tbody>
            {products.map(p => (<tr key={p.id} className="border-b"><td className="p-3 flex items-center gap-3"><img src={(p.product_images && p.product_images.length > 0) ? p.product_images[0] : `https://placehold.co/40x40/e2e8f0/475569?text=${p.name.charAt(0)}`} alt={p.name} className="w-10 h-10 rounded-md object-cover" /><span>{p.name}</span></td><td className="p-3">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(p.price)}</td><td className="p-3">{p.stock}</td><td className="p-3">{p.sold || 0}</td><td className="p-3 space-x-2"><button onClick={() => onEditProduct(p)} className="font-semibold text-teal-600">Ubah</button><button onClick={() => onDeleteProduct(p.id)} className="font-semibold text-red-600">Hapus</button></td></tr>))}
        </tbody></table></div>
    </div>
);

const IncomingOrdersView = ({ orders, onProcessOrder }) => {
    const statusOrder = ['Baru', 'Diproses', 'Dikirim', 'Komplain', 'Selesai', 'Dibatalkan'];
    const sortedOrders = [...orders].sort((a, b) => {
        const statusA = a.status || 'Baru'; const statusB = b.status || 'Baru';
        return statusOrder.indexOf(statusA) - statusOrder.indexOf(statusB);
    });
    return (
        <div>
            <h3 className="text-xl font-bold mb-4">Pengelolaan Pesanan ({orders.length})</h3>
            {sortedOrders.length > 0 ? (<div className="space-y-4">
                {sortedOrders.map(order => (<div key={order.id} className="bg-white p-4 rounded-lg border shadow-sm"><div className="flex flex-wrap justify-between items-center gap-2 border-b pb-3 mb-3"><div className="font-semibold text-teal-600">{formatOrderId(order)}</div><div className={`text-xs font-semibold px-2 py-1 rounded-full ${getStatusChip(order.status)}`}>{order.status || 'Baru'}</div></div><div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm"><div><p className="text-xs text-slate-500">Pelanggan</p><p className="font-medium">{order.customerName}</p></div><div><p className="text-xs text-slate-500">Tanggal</p><p className="font-medium">{new Date(order.order_date).toLocaleDateString('id-ID', { day:'2-digit', month: 'long', year:'numeric' })}</p></div><div><p className="text-xs text-slate-500">Total Pesanan</p><p className="font-bold text-lg">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(order.total_amount)}</p></div></div><div className="text-right mt-4"><button onClick={() => onProcessOrder(order)} className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700">Lihat & Proses Detail</button></div></div>))}
            </div>) : (<p>Tidak ada pesanan masuk saat ini.</p>)}
        </div>
    );
};

const VoucherView = ({ vouchers, onAddVoucher, onDeleteVoucher }) => (
    <div>
        <div className="flex justify-between items-center mb-4"><h3 className="text-xl font-bold">Promosi & Voucher</h3><button onClick={onAddVoucher} className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700">Buat Voucher Baru</button></div>
        <div className="space-y-3">
            {vouchers.length > 0 ? vouchers.map((v) => (<div key={v.id} className="bg-slate-50 p-3 rounded-md border flex justify-between items-center"><div><p className="font-bold text-teal-600">{v.code}</p><p className="text-sm text-slate-600">{v.type === 'percentage' ? `${v.value}%` : new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(v.value)}</p></div><div className="flex items-center gap-4"><span className={`text-xs font-semibold px-2 py-1 rounded-full ${v.is_active ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>{v.is_active ? 'Aktif' : 'Nonaktif'}</span><button onClick={() => onDeleteVoucher(v.id)} className="font-semibold text-red-600 text-sm">Hapus</button></div></div>)) : <p>Belum ada voucher yang dibuat.</p>}
        </div>
    </div>
);

const FinanceView = ({ finances, transactions, onWithdraw, withdrawalHistory }) => {
    const getWithdrawalStatusChip = (status) => {
        switch (status) { case 'Selesai': return 'bg-green-100 text-green-800'; case 'Ditolak': return 'bg-red-100 text-red-800'; case 'Pending': default: return 'bg-yellow-100 text-yellow-800'; }
    };
    return (
        <div>
            <h3 className="text-xl font-bold mb-4">Pendapatan & Keuangan</h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8"><div className="bg-green-100 p-4 rounded-lg"><p className="text-sm text-green-800">Saldo Tersedia</p><p className="text-3xl font-bold text-green-800">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(finances.balance || 0)}</p></div><div className="bg-blue-100 p-4 rounded-lg flex flex-col justify-center items-center"><p className="text-sm text-blue-800 mb-2">Siap melakukan penarikan?</p><button onClick={onWithdraw} className="w-full px-4 py-2 font-bold text-white bg-blue-600 rounded-lg hover:bg-blue-700">Tarik Dana</button></div></div>
            <div className="mb-8">
                <h4 className="font-semibold text-md mb-2">Riwayat Penarikan Dana</h4>
                <div className="border rounded-md bg-white">{withdrawalHistory && withdrawalHistory.length > 0 ? withdrawalHistory.map((req) => (<div key={req.id} className="flex flex-wrap justify-between items-center p-3 text-sm border-b last:border-b-0"><div><p className="font-semibold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(req.amount)}</p><p className="text-xs text-slate-500">Diajukan: {new Date(req.request_date).toLocaleDateString('id-ID')}{req.processed_date && `, Diproses: ${new Date(req.processed_date).toLocaleDateString('id-ID')}`}</p></div><span className={`text-xs font-semibold px-2 py-1 rounded-full ${getWithdrawalStatusChip(req.status)}`}>{req.status}</span></div>)) : (<p className="p-4 text-sm text-slate-500 text-center">Belum ada riwayat penarikan dana.</p>)}</div>
            </div>
            <div>
                <h4 className="font-semibold text-md mb-2">Riwayat Transaksi (Mutasi Saldo)</h4>
                <div className="border rounded-md bg-white">{transactions && transactions.length > 0 ? transactions.map((t) => (<div key={t.id} className={`flex justify-between items-center p-3 text-sm border-b last:border-b-0`}><div><p className="font-semibold">{t.description}</p><p className="text-xs text-slate-500">{new Date(t.transaction_date).toLocaleString('id-ID')}</p></div><p className={`font-bold ${t.type === 'Penjualan' ? 'text-green-600' : 'text-red-600'}`}>{t.type === 'Penjualan' ? '+' : '-'} {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(t.amount)}</p></div>)) : (<p className="p-4 text-sm text-slate-500 text-center">Belum ada riwayat transaksi.</p>)}</div>
            </div>
        </div>
    );
};

const StoreSettingsView = ({ store, user, openMessageModal, onSettingsUpdated }) => {
    const [formData, setFormData] = useState({ storeName: '', description: '' });
    const [logoFile, setLogoFile] = useState(null);
    const [bannerFile, setBannerFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState('');
    const [bannerPreview, setBannerPreview] = useState('');
    const [isUploading, setIsUploading] = useState(false);
    useEffect(() => {
        if (store) {
            setFormData({ storeName: store.store_name || '', description: store.description || '' });
            setLogoPreview(store.store_logo || ''); setBannerPreview(store.banner_url || '');
        }
    }, [store]);
    const handleFileChange = (e, fileType) => {
        const file = e.target.files[0]; if (!file) return;
        const reader = new FileReader();
        reader.onloadend = () => {
            if (fileType === 'logo') { setLogoFile(file); setLogoPreview(reader.result); } 
            else { setBannerFile(file); setBannerPreview(reader.result); }
        };
        reader.readAsDataURL(file);
    };
    const handleFormChange = (e) => { const { name, value } = e.target; setFormData(prev => ({ ...prev, [name]: value })); };
    const uploadFile = async (file) => {
        if (!file) return null; if (typeof file === 'string') return file;
        const uploadFormData = new FormData(); uploadFormData.append('file', file);
        const response = await fetch('https://newdev.semi.biz.id/api/upload.php', { method: 'POST', body: uploadFormData });
        const result = await response.json();
        if (result.status !== 'success') throw new Error(result.message || 'Gagal mengunggah file.');
        return result.url;
    };
    const handleSubmit = async (e) => {
        e.preventDefault(); setIsUploading(true);
        try {
            const logoUrl = await uploadFile(logoFile); const bannerUrl = await uploadFile(bannerFile);
            const finalData = { userId: user.id, storeName: formData.storeName, description: formData.description, logoUrl, bannerUrl };
            const response = await fetch('https://newdev.semi.biz.id/api/update_store_settings.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(finalData) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Gagal menyimpan pengaturan.');
            openMessageModal('Berhasil', result.message); onSettingsUpdated();
        } catch (error) { openMessageModal('Gagal', error.message);
        } finally { setIsUploading(false); }
    };
    return (
        <div>
            <h3 className="text-xl font-bold mb-6">Pengaturan Toko</h3>
            <form onSubmit={handleSubmit} className="space-y-6 text-sm">
                <div><label className="font-semibold block mb-1">Nama Toko</label><input name="storeName" value={formData.storeName} onChange={handleFormChange} type="text" className="w-full p-2 border rounded-md" required /></div>
                <div><label className="font-semibold block mb-1">Deskripsi Toko</label><textarea name="description" value={formData.description} onChange={handleFormChange} rows="4" className="w-full p-2 border rounded-md"></textarea></div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div><label className="font-semibold block mb-1">Logo Toko (Rasio 1:1)</label><input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'logo')} className="w-full text-xs file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-slate-100" />{logoPreview && <img src={logoPreview} alt="Logo Preview" className="w-32 h-32 rounded-full object-cover mt-2 border" />}</div>
                    <div><label className="font-semibold block mb-1">Banner Toko (Rasio 4:1)</label><input type="file" accept="image/*" onChange={(e) => handleFileChange(e, 'banner')} className="w-full text-xs file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-slate-100" />{bannerPreview && <img src={bannerPreview} alt="Banner Preview" className="w-full h-32 object-cover mt-2 border rounded-md" />}</div>
                </div>
                <div className="pt-4 border-t mt-6"><button type="submit" disabled={isUploading} className="w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-700 disabled:bg-slate-400 flex items-center justify-center gap-2">{isUploading && <Loader2 className="animate-spin" size={20} />}{isUploading ? 'Menyimpan...' : 'Simpan Perubahan'}</button></div>
            </form>
        </div>
    );
};

const CourierRegistrationView = () => (<div>Daftar Mitra Kurir (Belum Diimplementasikan)</div>);

// --- Komponen Utama Dashboard ---
export default function SellerDashboard({ user, onSaveProduct, onDeleteProduct, onUpdateOrder, openMessageModal }) {
    const [activeView, setActiveView] = useState('dashboard');
    const [isLoading, setIsLoading] = useState(true);
    
    const [products, setProducts] = useState([]);
    const [orders, setOrders] = useState([]);
    const [summary, setSummary] = useState({});
    const [vouchers, setVouchers] = useState([]);
    const [finances, setFinances] = useState({});
    const [transactions, setTransactions] = useState([]);
    const [store, setStore] = useState({});
    const [withdrawalHistory, setWithdrawalHistory] = useState([]);

    const [isAddProductModalOpen, setAddProductModalOpen] = useState(false);
    const [isProcessOrderModalOpen, setIsProcessOrderModalOpen] = useState(false);
    const [isVoucherModalOpen, setIsVoucherModalOpen] = useState(false);
    const [isWithdrawalModalOpen, setIsWithdrawalModalOpen] = useState(false);

    const [processingOrder, setProcessingOrder] = useState(null);
    const [editingProduct, setEditingProduct] = useState(null);

    const fetchData = useCallback(async () => {
        if (!user || !user.id) return; setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`https://newdev.semi.biz.id/api/get_dashboard_data.php?userId=${user.id}&t=${timestamp}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Error');
            setProducts(data.products || []); setOrders(data.orders || []); setSummary(data.summary || {}); setVouchers(data.vouchers || []); setFinances(data.finances || {}); setTransactions(data.transactions || []); setStore(data.store || {}); setWithdrawalHistory(data.withdrawal_history || []);
        } catch (error) { openMessageModal('Error Memuat Data', error.message);
        } finally { setIsLoading(false); }
    }, [user, openMessageModal]);

    useEffect(() => { fetchData(); }, [fetchData]);
    
    const handleAddProduct = () => { setEditingProduct(null); setAddProductModalOpen(true); };
    const handleEditProduct = (product) => { setEditingProduct(product); setAddProductModalOpen(true); };
    const handleProcessOrderClick = (order) => { setProcessingOrder(order); setIsProcessOrderModalOpen(true); };

    const handleConfirmProcessOrder = async (orderId, resi, newStatus, logistic) => {
        await onUpdateOrder(orderId, newStatus, resi, logistic); setIsProcessOrderModalOpen(false); await fetchData();
    };
    const handleSaveProductCallback = async (productData) => { await onSaveProduct(productData); setAddProductModalOpen(false); await fetchData(); };
    const handleDeleteProductCallback = async (productId) => { await onDeleteProduct(productId); await fetchData(); };

    const handleSaveVoucher = async (voucherData) => {
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/create_voucher.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...voucherData, userId: user.id }) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            openMessageModal('Berhasil', result.message); setIsVoucherModalOpen(false); await fetchData();
        } catch (error) { openMessageModal('Gagal', error.message); }
    };

    const handleDeleteVoucher = (id) => openMessageModal('Info', `Hapus voucher ${id} belum diimplementasikan.`);

    const handleRequestWithdrawal = async (amount, otp) => {
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/request_withdrawal.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ amount, otp, userId: user.id }) });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            openMessageModal('Berhasil', result.message); setIsWithdrawalModalOpen(false); await fetchData();
        } catch (error) { openMessageModal('Gagal', error.message); }
    };

    const renderContent = () => {
        if (isLoading) return <div className="text-center p-8">Memuat data...</div>;
        switch(activeView) {
            case 'dashboard': return <DashboardView products={products} summary={summary} />;
            case 'products': return <ProductListView products={products} onAddProduct={handleAddProduct} onEditProduct={handleEditProduct} onDeleteProduct={handleDeleteProductCallback} />;
            case 'incomingOrders': return <IncomingOrdersView orders={orders} onProcessOrder={handleProcessOrderClick} />;
            case 'vouchers': return <VoucherView vouchers={vouchers} onAddVoucher={() => setIsVoucherModalOpen(true)} onDeleteVoucher={handleDeleteVoucher} />;
            case 'finance': return <FinanceView finances={finances} transactions={transactions} withdrawalHistory={withdrawalHistory} onWithdraw={() => setIsWithdrawalModalOpen(true)} />;
            case 'settings': return <StoreSettingsView store={store} user={user} openMessageModal={openMessageModal} onSettingsUpdated={fetchData} />;
            case 'courier': return <CourierRegistrationView />;
            default: return <div>Selamat Datang di Dashboard Anda</div>;
        }
    };

    return (
        <div className="container mx-auto px-4 py-8">
            <h1 className="text-3xl font-bold mb-6">Dashboard Toko</h1>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
                <div className="md:col-span-1">
                    <div className="bg-white p-4 rounded-lg shadow-lg">
                        <div className="flex items-center gap-4 mb-4">
                            <img src={store.store_logo || `https://placehold.co/80x80/e2e8f0/475569?text=${user?.displayName?.charAt(0)}`} alt="Logo Toko" className="w-20 h-20 rounded-full object-cover" />
                            <div><h2 className="font-bold text-lg">{store.store_name || user?.displayName}</h2><p className="text-sm text-slate-500">Penjual Aktif</p></div>
                        </div>
                        <nav className="space-y-2">
                             <button onClick={() => setActiveView('dashboard')} className={`w-full text-left p-2 rounded-lg ${activeView === 'dashboard' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Dashboard</button>
                            <button onClick={() => setActiveView('products')} className={`w-full text-left p-2 rounded-lg ${activeView === 'products' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Manajemen Produk</button>
                            <button onClick={() => setActiveView('incomingOrders')} className={`w-full text-left p-2 rounded-lg ${activeView === 'incomingOrders' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Pengelolaan Pesanan</button>
                            <button onClick={() => setActiveView('vouchers')} className={`w-full text-left p-2 rounded-lg ${activeView === 'vouchers' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Promosi & Voucher</button>
                            <button onClick={() => setActiveView('finance')} className={`w-full text-left p-2 rounded-lg ${activeView === 'finance' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Keuangan</button>
                            <button onClick={() => setActiveView('settings')} className={`w-full text-left p-2 rounded-lg ${activeView === 'settings' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Pengaturan Toko</button>
                            <button onClick={() => setActiveView('courier')} className={`w-full text-left p-2 rounded-lg ${activeView === 'courier' ? 'bg-teal-50 text-teal-700 font-semibold' : 'hover:bg-slate-100'}`}>Daftar Mitra Kurir</button>
                        </nav>
                    </div>
                </div>
                <div className="md:col-span-3"><div className="bg-white p-6 rounded-lg shadow-lg">{renderContent()}</div></div>
            </div>

            <AddProductModal isOpen={isAddProductModalOpen} onClose={() => setAddProductModalOpen(false)} onSave={handleSaveProductCallback} productToEdit={editingProduct} openMessageModal={openMessageModal} />
            <ProcessOrderModal isOpen={isProcessOrderModalOpen} onClose={() => setIsProcessOrderModalOpen(false)} onConfirm={handleConfirmProcessOrder} order={processingOrder} openMessageModal={openMessageModal} />
            <CreateVoucherModal isOpen={isVoucherModalOpen} onClose={() => setIsVoucherModalOpen(false)} onSave={handleSaveVoucher} />
            <WithdrawalModal 
                isOpen={isWithdrawalModalOpen} 
                onClose={() => setIsWithdrawalModalOpen(false)} 
                onConfirm={handleRequestWithdrawal} 
                financeData={finances} 
                user={user} 
                openMessageModal={openMessageModal}
            />
        </div>
    );
}

