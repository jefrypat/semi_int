import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { LayoutDashboard, DollarSign, Users, Package, Monitor, Percent, FileText, Share2, Settings, UserCog, ChevronDown, LogOut, AlertTriangle, RefreshCw, Search, Eye, EyeOff, PenSquare, Trash2, PlusCircle, XCircle, Loader2, CheckCircle, Inbox, UploadCloud, Save } from 'lucide-react';

// --- Komponen Modal Edit Produk ---
function AdminProductEditModal({ isOpen, onClose, product, onSave, openMessageModal }) {
    const initialState = {
        name: "", category: "Makanan & Minuman", description: "", brand: "", expired: "",
        weight: "", volume: "", variants: [{ name: "", stock: "", price: "" }], hpp: "",
        price: "", stock: "", minPurchase: 1, preorder: "Tidak", insurance: "Tidak",
        condition: "Baru", sku: "", shipping: [], product_images: Array(1).fill(null),
        video_url: null,
    };
    const [productData, setProductData] = useState(initialState);
    const [isSaving, setIsSaving] = useState(false);

    useEffect(() => {
        if (isOpen && product) {
            const initialImages = Array.isArray(product.product_images) ? product.product_images : [];
            const displayImages = [...initialImages];
            if (displayImages.length === 0) {
                displayImages.push(null);
            }
            
            setProductData({
                ...initialState,
                ...product,
                product_images: displayImages,
                variants: product.variants && product.variants.length > 0 ? product.variants : [{ name: "", stock: "", price: "" }],
            });
        } else if (!isOpen) {
            setProductData(initialState);
        }
    }, [product, isOpen]);

    if (!isOpen) return null;

    const handleChange = e => {
        const { name, value, type, checked } = e.target;
        setProductData(prev => (
            type === 'checkbox'
            ? { ...prev, shipping: checked ? [...prev.shipping, name] : prev.shipping.filter(s => s !== name) }
            : { ...prev, [name]: value }
        ));
    };

    const handleVariantChange = (index, e) => {
        const newVariants = [...productData.variants];
        newVariants[index][e.target.name] = e.target.value;
        setProductData(prev => ({ ...prev, variants: newVariants }));
    };
    
    const addVariant = () => {
        if (productData.variants.length < 10) {
            setProductData(prev => ({ ...prev, variants: [...prev.variants, { name: "", stock: "", price: "" }] }));
        }
    };
    
    const removeVariant = index => {
        if (productData.variants.length > 1) {
            setProductData(prev => ({ ...prev, variants: productData.variants.filter((_, i) => i !== index) }));
        }
    };
    
    const handleFileUpload = async (file) => {
        if (!file || typeof file === 'string') return file;
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch("https://newdev.semi.biz.id/api/upload.php", { method: 'POST', body: formData });
            const result = await res.json();
            if (result.status === 'success') return result.url;
            throw new Error(result.message || 'Gagal mengunggah file.');
        } catch (error) {
            openMessageModal('Upload Gagal', error.message);
            throw error;
        }
    };
    
    const handleImageChange = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            const newImages = [...productData.product_images];
            newImages[index] = file;
            setProductData(prev => ({ ...prev, product_images: newImages }));
        }
    };

     const handleSubmit = async (e) => {
        e.preventDefault();
        setIsSaving(true);
        try {
            const uploadedImages = await Promise.all(
                productData.product_images.map(img => handleFileUpload(img))
            );
            
            const finalProductData = {
                ...productData,
                product_images: uploadedImages.filter(Boolean),
            };

            await onSave(finalProductData);
            onClose();
        } catch (error) {
            // Pesan error sudah ditampilkan di handleFileUpload
        } finally {
            setIsSaving(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
             <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
                    <h3 className="text-xl font-semibold">Edit Produk (Admin)</h3>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">×</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto">
                     <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {/* Kolom Kiri */}
                        <div className="space-y-4">
                             <div>
                                <label className="font-semibold text-sm">Nama Produk</label>
                                <input name="name" value={productData.name} onChange={handleChange} type="text" className="w-full p-2 border rounded-md mt-1" required />
                            </div>
                             <div>
                                <label className="font-semibold text-sm">Kategori</label>
                                <select name="category" value={productData.category} onChange={handleChange} className="w-full p-2 border rounded-md bg-white mt-1" required>
                                    <option>Makanan & Minuman</option>
                                    <option>Fashion Pria</option>
                                    <option>Fashion Wanita</option>
                                    <option>Elektronik</option>
                                    <option>Kesehatan & Kecantikan</option>
                                    <option>Rumah Tangga</option>
                                    <option>Hobi & Koleksi</option>
                                </select>
                            </div>
                             <div>
                                <label className="font-semibold text-sm">Deskripsi Produk</label>
                                <textarea name="description" value={productData.description} onChange={handleChange} rows="4" className="w-full p-2 border rounded-md mt-1"></textarea>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="font-semibold text-sm">Harga Jual</label>
                                    <input name="price" value={productData.price} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" required />
                                </div>
                                <div>
                                    <label className="font-semibold text-sm">Stok</label>
                                    <input name="stock" value={productData.stock} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" required />
                                </div>
                            </div>
                        </div>

                        {/* Kolom Kanan */}
                        <div className="space-y-4">
                             <div>
                                <label className="font-semibold text-sm">Varian</label>
                                {productData.variants.map((variant, index) => (
                                    <div key={index} className="flex items-center gap-2 mt-1">
                                        <input name="name" value={variant.name} onChange={e => handleVariantChange(index, e)} type="text" placeholder="Nama Varian" className="w-1/3 p-2 border rounded-md" />
                                        <input name="stock" value={variant.stock} onChange={e => handleVariantChange(index, e)} type="number" placeholder="Stok" className="w-1/3 p-2 border rounded-md" />
                                        <input name="price" value={variant.price} onChange={e => handleVariantChange(index, e)} type="number" placeholder="Harga" className="w-1/3 p-2 border rounded-md" />
                                        {productData.variants.length > 1 && <button type="button" onClick={() => removeVariant(index)}><XCircle size={18} className="text-red-500" /></button>}
                                    </div>
                                ))}
                                <button type="button" onClick={addVariant} className="text-sm text-teal-600 font-semibold mt-2 flex items-center gap-1"><PlusCircle size={16}/> Tambah Varian</button>
                            </div>
                             <div>
                                <label className="font-semibold text-sm">Foto Produk</label>
                                {productData.product_images.map((img, index) => (
                                    <div key={index} className="flex items-center gap-2 mt-1">
                                        <input type="file" accept="image/*" onChange={e => handleImageChange(index, e)} className="w-full text-sm file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-slate-100" />
                                        {typeof img === 'string' && <img src={img} alt={`preview ${index}`} className="w-8 h-8 rounded object-cover" />}
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 pt-6 mt-6 border-t sticky bottom-0 bg-white py-4 z-10">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold border border-slate-300 rounded-lg hover:bg-slate-100" disabled={isSaving}>Batal</button>
                        <button type="submit" className="px-6 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-2" disabled={isSaving}>
                            {isSaving && <Loader2 className="animate-spin" size={18} />}
                            {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}


// --- Komponen Halaman Fungsional ---
function WithdrawalVerificationPage({ openMessageModal }) {
    const [sellersData, setSellersData] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [expandedSellerId, setExpandedSellerId] = useState(null);
    const [processingId, setProcessingId] = useState(null);

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`https://newdev.semi.biz.id/api/get_seller_finance_summary_admin.php?t=${timestamp}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Gagal memuat data keuangan penjual.');
            setSellersData(Array.isArray(data) ? data : []);
        } catch (error) {
            openMessageModal('Error', error.message);
            setSellersData([]);
        } finally {
            setIsLoading(false);
        }
    }, [openMessageModal]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);
    
    const handleProcessRequest = async (requestId, action) => {
        let adminNotes = '';
        if (action === 'Ditolak') {
            adminNotes = prompt('Masukkan alasan penolakan (opsional):');
            if (adminNotes === null) return; // User cancelled
        }

        setProcessingId(requestId);
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/process_withdrawal.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ requestId, action, adminNotes })
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || `Gagal memproses permintaan #${requestId}.`);
            openMessageModal('Berhasil', result.message);
            fetchData();
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setProcessingId(null);
        }
    };
    
    const toggleSeller = (storeId) => {
        setExpandedSellerId(expandedSellerId === storeId ? null : storeId);
    };
    
    const summary = useMemo(() => {
        return sellersData.reduce((acc, seller) => {
            const pendingRequests = seller.riwayat_penarikan.filter(req => req.status === 'Pending');
            acc.pending_count += pendingRequests.length;
            acc.pending_amount += pendingRequests.reduce((sum, req) => sum + parseFloat(req.amount), 0);
            return acc;
        }, { pending_count: 0, pending_amount: 0 });
    }, [sellersData]);
    
    const StatusBadge = ({ status }) => {
        const styles = {
            'Selesai': 'bg-green-100 text-green-800',
            'Ditolak': 'bg-red-100 text-red-800',
            'Pending': 'bg-yellow-100 text-yellow-800',
        };
        return <span className={`text-xs font-semibold px-2 py-1 rounded-full ${styles[status] || 'bg-gray-100 text-gray-800'}`}>{status}</span>;
    };
    
    const WithdrawalRequestItem = ({ request, onProcess, processingId }) => (
        <div className="flex flex-wrap justify-between items-center p-3 border-b last:border-b-0">
            <div className="flex-1 min-w-[150px]">
                <p className="font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(request.amount)}</p>
                <p className="text-xs text-slate-500">Req ID: {request.id} | {new Date(request.request_date).toLocaleDateString('id-ID')}</p>
            </div>
            <div className="flex-1 min-w-[150px] text-center">
                <StatusBadge status={request.status} />
            </div>
            <div className="flex-1 min-w-[200px] flex justify-end gap-2 mt-2 md:mt-0">
                {request.status === 'Pending' && (
                    <>
                        <button onClick={() => onProcess(request.id, 'Ditolak')} disabled={processingId === request.id} className="px-2 py-1 text-xs font-semibold text-white bg-red-600 rounded-md hover:bg-red-700 disabled:bg-slate-400 flex items-center gap-1">
                            <XCircle size={14} /> Tolak
                        </button>
                        <button onClick={() => onProcess(request.id, 'Selesai')} disabled={processingId === request.id} className="px-2 py-1 text-xs font-semibold text-white bg-green-600 rounded-md hover:bg-green-700 disabled:bg-slate-400 flex items-center gap-1">
                            {processingId === request.id ? 'Memproses...' : <><CheckCircle size={14} /> Setujui</>}
                        </button>
                    </>
                )}
            </div>
        </div>
    );
    
    const StatCard = ({ title, value, icon, colorClass }) => (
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

    return (
        <div className="p-4 md:p-6">
            <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-bold">Laporan & Verifikasi Penarikan Seller</h2>
                <button onClick={fetchData} disabled={isLoading} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-50">
                    <RefreshCw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
                </button>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-8">
                <StatCard title="Total Permintaan Pending" value={summary.pending_count} icon={<AlertTriangle className="h-8 w-8 text-yellow-500" />} colorClass="border-yellow-500" />
                <StatCard title="Total Dana Pending" value={new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(summary.pending_amount)} icon={<DollarSign className="h-8 w-8 text-blue-500" />} colorClass="border-blue-500" />
            </div>

            {isLoading ? (
                <p>Memuat data penjual...</p>
            ) : sellersData.length === 0 ? (
                <div className="text-center py-10">
                    <Inbox className="h-12 w-12 mx-auto text-slate-400" />
                    <p className="mt-2 text-slate-500">Tidak ada data keuangan penjual yang ditemukan.</p>
                </div>
            ) : (
                <div className="space-y-4">
                    {sellersData.map(seller => (
                        <div key={seller.store_id} className="bg-white border rounded-lg shadow-sm">
                            <button onClick={() => toggleSeller(seller.store_id)} className="w-full flex justify-between items-center p-4 text-left">
                                <div>
                                    <p className="font-semibold text-lg">{seller.store_name}</p>
                                    <p className="text-sm text-slate-500">ID Toko: {seller.store_id}</p>
                                </div>
                                <ChevronDown className={`transition-transform ${expandedSellerId === seller.store_id ? "rotate-180" : ""}`} />
                            </button>
                            {expandedSellerId === seller.store_id && (
                                <div className="p-4 border-t">
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-center mb-4">
                                        <div className="bg-green-50 p-2 rounded-md"><p className="text-xs">Total Penjualan</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_penjualan)}</p></div>
                                        <div className="bg-blue-50 p-2 rounded-md"><p className="text-xs">Total Ditarik</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_penarikan)}</p></div>
                                        <div className="bg-teal-50 p-2 rounded-md"><p className="text-xs">Keuntungan Platform</p><p className="font-bold">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(seller.total_keuntungan)}</p></div>
                                    </div>
                                    <h4 className="font-semibold text-md mb-2">Riwayat Penarikan</h4>
                                    <div className="border rounded-md">
                                        {seller.riwayat_penarikan.length > 0 ? seller.riwayat_penarikan.map(req => (
                                            <WithdrawalRequestItem key={req.id} request={req} onProcess={handleProcessRequest} processingId={processingId} />
                                        )) : <p className="p-4 text-sm text-center text-slate-500">Belum ada riwayat penarikan.</p>}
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


function ManageUsersPage({ openMessageModal, userType }) {
    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');
    const title = `Manajemen Pengguna: ${userType.charAt(0).toUpperCase() + userType.slice(1)}`;

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`https://newdev.semi.biz.id/api/get_all_users.php?role=${userType}&t=${timestamp}`);
            const data = await response.json();
            if (!response.ok) throw new Error(data.message || 'Gagal memuat data pengguna.');
            setUsers(Array.isArray(data) ? data : []);
        } catch (error) {
            openMessageModal('Error', error.message);
            setUsers([]);
        } finally {
            setIsLoading(false);
        }
    }, [userType, openMessageModal]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAction = async (action, userId, newRole = null) => {
        const confirmMessage = action === 'delete_user'
            ? 'Apakah Anda yakin ingin MENGHAPUS pengguna ini secara permanen? Aksi ini akan menghapus semua data terkait (toko, produk, pesanan) dan tidak dapat dibatalkan.'
            : `Apakah Anda yakin ingin mengubah peran pengguna ini menjadi '${newRole}'?`;
            
        if (window.confirm(confirmMessage)) {
            try {
                const response = await fetch('https://newdev.semi.biz.id/api/manage_user.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, userId, newRole }),
                });
                const result = await response.json();
                if (!response.ok) throw new Error(result.message || 'Gagal melakukan aksi.');
                openMessageModal('Berhasil', result.message);
                fetchData();
            } catch (error) {
                openMessageModal('Error', error.message);
            }
        }
    };
    
    const handleChangeRole = (userId, currentRole) => {
        const newRole = prompt("Masukkan peran baru (customer/seller/reseller/affiliate):", currentRole);
        if (newRole && ['customer', 'seller', 'reseller', 'affiliate'].includes(newRole.toLowerCase())) {
            handleAction('change_role', userId, newRole.toLowerCase());
        } else if (newRole !== null) {
            openMessageModal('Tidak Valid', 'Peran yang dimasukkan tidak valid.');
        }
    };

    const filteredUsers = useMemo(() =>
        users.filter(user =>
            (user.nama || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (user.email || '').toLowerCase().includes(searchTerm.toLowerCase())
        ), [users, searchTerm]);

    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold">{title}</h2>
                <div className="flex items-center gap-2">
                     <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari nama atau email..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-9 pr-3 py-2 border rounded-md w-64 text-sm"
                        />
                    </div>
                    <button onClick={fetchData} disabled={isLoading} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-50">
                        <RefreshCw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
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
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full capitalize ${user.role === 'seller' ? 'bg-teal-100 text-teal-800' : user.role === 'admin' ? 'bg-red-100 text-red-800' : 'bg-slate-100 text-slate-800'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-3 text-slate-600">{new Date(user.created_at).toLocaleDateString('id-ID')}</td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleChangeRole(user.id, user.role)} title="Ubah Peran" className="p-1.5 hover:bg-slate-200 rounded-md">
                                                    <PenSquare size={14} className="text-blue-600" />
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


function ManageProductsPage({ openMessageModal, productType, onEditClick }) {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime();
            const response = await fetch(`https://newdev.semi.biz.id/api/get_all_products_admin.php?type=${encodeURIComponent(productType)}&t=${timestamp}`);
            const data = await response.json();
            if (!response.ok) {
                throw new Error(data.message || 'Gagal memuat data produk.');
            }
            setProducts(Array.isArray(data) ? data : []);
        } catch (error) {
            openMessageModal('Error', error.message);
            setProducts([]);
        } finally {
            setIsLoading(false);
        }
    }, [productType, openMessageModal]);

    useEffect(() => {
        fetchData();
    }, [fetchData]);

    const handleAction = async (action, productId, currentStatus = null) => {
        const confirmMessage = action === 'delete_product'
            ? 'Apakah Anda yakin ingin MENGHAPUS produk ini secara permanen? Aksi ini tidak dapat dibatalkan.'
            : `Apakah Anda yakin ingin mengubah status produk ini menjadi '${currentStatus === 'published' ? 'unpublished' : 'published'}'?`;

        if (window.confirm(confirmMessage)) {
            try {
                const response = await fetch('https://newdev.semi.biz.id/api/manage_product_admin.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({ action, productId }),
                });
                const result = await response.json();
                if (!response.ok) throw new Error(result.message || 'Gagal melakukan aksi.');
                openMessageModal('Berhasil', result.message);
                fetchData(); 
            } catch (error) {
                openMessageModal('Error', error.message);
            }
        }
    };

    const filteredProducts = useMemo(() =>
        products.filter(product =>
            (product.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (product.store_name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
            (product.category || '').toLowerCase().includes(searchTerm.toLowerCase())
        ), [products, searchTerm]);

    return (
        <div className="p-4 md:p-6">
            <div className="flex flex-wrap justify-between items-center gap-4 mb-6">
                <h2 className="text-2xl font-bold">Manajemen Produk: {productType}</h2>
                <div className="flex items-center gap-2">
                    <div className="relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
                        <input
                            type="text"
                            placeholder="Cari produk, toko, kategori..."
                            value={searchTerm}
                            onChange={e => setSearchTerm(e.target.value)}
                            className="pl-9 pr-3 py-2 border rounded-md w-64 text-sm"
                        />
                    </div>
                    <button onClick={fetchData} disabled={isLoading} className="p-2 rounded-full hover:bg-slate-100 disabled:opacity-50">
                        <RefreshCw className={`h-5 w-5 ${isLoading ? "animate-spin" : ""}`} />
                    </button>
                </div>
            </div>

            {isLoading ? (
                <p>Memuat data produk...</p>
            ) : (
                <div className="bg-white rounded-lg shadow-sm overflow-hidden">
                    <div className="overflow-x-auto">
                        <table className="w-full text-sm">
                            <thead className="bg-slate-50">
                                <tr>
                                    <th className="p-3 text-left font-semibold">Produk</th>
                                    <th className="p-3 text-left font-semibold">Toko</th>
                                    <th className="p-3 text-left font-semibold">Harga</th>
                                    <th className="p-3 text-left font-semibold">Status</th>
                                    <th className="p-3 text-left font-semibold">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {filteredProducts.map(product => (
                                    <tr key={product.id} className="border-t hover:bg-slate-50">
                                        <td className="p-3 flex items-center gap-3">
                                            <img 
                                                src={product.product_images && product.product_images.length > 0 ? product.product_images[0] : `https://placehold.co/40x40/e2e8f0/475569?text=${product.name.charAt(0)}`} 
                                                alt={product.name} 
                                                className="w-10 h-10 rounded-md object-cover"
                                                onError={(e) => { e.target.onerror = null; e.target.src=`https://placehold.co/40x40/e2e8f0/475569?text=Error`; }}
                                            />
                                            <div>
                                                <p className="font-medium text-slate-800">{product.name}</p>
                                                <p className="text-xs text-slate-500">Kategori: {product.category}</p>
                                            </div>
                                        </td>
                                        <td className="p-3 text-slate-600">{product.store_name}</td>
                                        <td className="p-3 font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(product.price)}</td>
                                        <td className="p-3">
                                            <span className={`px-2 py-1 text-xs font-semibold rounded-full ${product.status === 'published' ? 'bg-green-100 text-green-800' : 'bg-red-100 text-red-800'}`}>
                                                {product.status === 'published' ? 'Published' : 'Unpublished'}
                                            </span>
                                        </td>
                                        <td className="p-3">
                                            <div className="flex items-center gap-2">
                                                <button onClick={() => handleAction('toggle_status', product.id, product.status)} title={product.status === 'published' ? 'Unpublish' : 'Publish'} className="p-1.5 hover:bg-slate-200 rounded-md">
                                                    {product.status === 'published' ? <EyeOff size={14} className="text-gray-600" /> : <Eye size={14} className="text-green-600" />}
                                                </button>
                                                <button onClick={() => onEditClick(product.id)} title="Edit Produk" className="p-1.5 hover:bg-slate-200 rounded-md">
                                                    <PenSquare size={14} className="text-blue-600" />
                                                </button>
                                                <button onClick={() => handleAction('delete_product', product.id)} title="Hapus Produk" className="p-1.5 hover:bg-slate-200 rounded-md">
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

const KeuntunganSemiView = ({ openMessageModal }) => {
    const [stats, setStats] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    const fetchStats = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`https://newdev.semi.biz.id/api/get_platform_profit.php?t=${new Date().getTime()}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Gagal memuat data keuntungan.');
            setStats(data);
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setIsLoading(false);
        }
    }, [openMessageModal]);

    useEffect(() => {
        fetchStats();
    }, [fetchStats]);

    if (isLoading) {
        return <div className="p-6">Memuat data...</div>;
    }

    if (!stats) {
        return <div className="p-6">Gagal memuat data keuntungan.</div>;
    }
    
    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">Total Keuntungan Platform</h1>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                 <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <p className="text-sm text-slate-500">Total Penjualan Kotor (GTV)</p>
                    <p className="text-2xl font-bold text-teal-600">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(stats.total_gross_sales || 0)}</p>
                </div>
                <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <p className="text-sm text-slate-500">Total Biaya Admin Penarikan</p>
                    <p className="text-2xl font-bold text-green-600">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(stats.total_admin_fees || 0)}</p>
                </div>
                 <div className="bg-white p-4 rounded-lg shadow-sm border">
                    <p className="text-sm text-slate-500">Total Biaya Layanan</p>
                    <p className="text-2xl font-bold text-blue-600">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(stats.total_service_fees || 0)}</p>
                </div>
                <div className="bg-yellow-100 p-4 rounded-lg shadow-sm border border-yellow-300">
                    <p className="text-sm text-yellow-800">Estimasi Laba Kotor Platform</p>
                    <p className="text-2xl font-bold text-yellow-900">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(stats.total_profit || 0)}</p>
                </div>
            </div>
        </div>
    );
};


const TampilanWebView = ({ title, openMessageModal }) => {
    const [settings, setSettings] = useState({});
    const [isLoading, setIsLoading] = useState(true);
    const [isSaving, setIsSaving] = useState(false);
    const [logoFile, setLogoFile] = useState(null);
    const [logoPreview, setLogoPreview] = useState(null);

    const fetchSettings = useCallback(async () => {
        setIsLoading(true);
        try {
            const res = await fetch(`https://newdev.semi.biz.id/api/get_site_settings.php?t=${new Date().getTime()}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Gagal memuat pengaturan.');
            setSettings(data);
            setLogoPreview(data.header_logo_url);
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setIsLoading(false);
        }
    }, [openMessageModal]);

    useEffect(() => {
        fetchSettings();
    }, [fetchSettings]);

    const handleSettingChange = (e) => {
        const { name, value } = e.target;
        setSettings(prev => ({ ...prev, [name]: value }));
    };

    const handleLogoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setLogoFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setLogoPreview(reader.result);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleFileUpload = async (file) => {
        if (!file) return null;
        const formData = new FormData();
        formData.append('file', file);
        try {
            const res = await fetch("https://newdev.semi.biz.id/api/upload.php", { method: 'POST', body: formData });
            const result = await res.json();
            if (result.status === 'success') return result.url;
            throw new Error(result.message || 'Gagal mengunggah logo.');
        } catch (error) {
            openMessageModal('Upload Gagal', error.message);
            throw error;
        }
    };
    
    const handleSave = async () => {
        setIsSaving(true);
        try {
            let finalSettings = { ...settings };
            if (logoFile) {
                const newLogoUrl = await handleFileUpload(logoFile);
                if (newLogoUrl) {
                    finalSettings.header_logo_url = newLogoUrl;
                }
            }
            
            const response = await fetch('https://newdev.semi.biz.id/api/update_site_settings.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(finalSettings),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message);
            openMessageModal('Berhasil', result.message);
            fetchSettings();
        } catch (error) {
            openMessageModal('Error', error.message);
        } finally {
            setIsSaving(false);
            setLogoFile(null);
        }
    };

    return (
        <div className="p-6">
            <h1 className="text-2xl font-bold mb-4">{title}</h1>
            {isLoading ? <p>Memuat pengaturan...</p> : (
                <div className="bg-white p-6 rounded-lg shadow-sm border">
                    <div className="space-y-6">
                        <div>
                            <label className="font-semibold text-sm">Logo Header</label>
                            <div className="flex items-center gap-4 mt-1">
                                {logoPreview && <img src={logoPreview} alt="Logo preview" className="w-24 h-auto bg-slate-100 p-2 rounded border" />}
                                <input type="file" accept="image/*" onChange={handleLogoChange} className="w-full text-sm file:mr-2 file:py-1.5 file:px-3 file:rounded-full file:border-0 file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200" />
                            </div>
                        </div>
                         <div>
                            <label className="font-semibold text-sm">Teks "Tentang Kami" di Footer</label>
                            <textarea name="footer_about_us" value={settings.footer_about_us || ''} onChange={handleSettingChange} rows="4" className="w-full p-2 border rounded-md mt-1"></textarea>
                        </div>
                        <div>
                            <label className="font-semibold text-sm">Teks Copyright Footer</label>
                            <input name="footer_copyright" value={settings.footer_copyright || ''} onChange={handleSettingChange} type="text" className="w-full p-2 border rounded-md mt-1" />
                        </div>
                        <div className="flex justify-end border-t pt-4">
                            <button onClick={handleSave} className="px-6 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:bg-slate-400 flex items-center gap-2" disabled={isSaving}>
                                {isSaving ? <Loader2 className="animate-spin" size={16} /> : <Save size={16} />}
                                {isSaving ? "Menyimpan..." : "Simpan Perubahan"}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

const PromoPlaceholderView = ({ title }) => (
    <div className="p-6">
        <h1 className="text-2xl font-bold mb-4">{title}</h1>
        <div className="bg-white p-6 rounded-lg shadow-sm border">
            <div className="flex justify-between items-center mb-4">
                <h3 className="font-semibold">Daftar Produk di {title}</h3>
                <button className="px-4 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 disabled:bg-slate-400 flex items-center gap-2" disabled>
                    <PlusCircle size={16} /> Tambah Produk
                </button>
            </div>
            <div className="border rounded-lg p-8 text-center bg-slate-50">
                <p className="text-slate-500">Tidak ada produk yang dipilih untuk promosi ini.</p>
                <p className="text-center text-sm text-slate-400 mt-6">Fungsionalitas penuh akan segera diimplementasikan.</p>
            </div>
        </div>
    </div>
);


// --- Komponen Placeholder untuk Halaman Lain ---
const AdminHomeView = () => <div className="p-6"><h1 className="text-2xl font-bold">Dashboard Utama</h1><p>Grafik dan ringkasan aktivitas akan ditampilkan di sini.</p></div>;
const VerifikasiResellerView = () => <div className="p-6"><h1 className="text-2xl font-bold">Verifikasi Penarikan Reseller</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const VerifikasiAffiliateView = () => <div className="p-6"><h1 className="text-2xl font-bold">Verifikasi Penarikan Affiliate</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const TentangKamiView = () => <div className="p-6"><h1 className="text-2xl font-bold">T&C: Tentang Kami</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const BlogView = () => <div className="p-6"><h1 className="text-2xl font-bold">T&C: Blog</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const ArtikelView = () => <div className="p-6"><h1 className="text-2xl font-bold">T&C: Artikel</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const KarirView = () => <div className="p-6"><h1 className="text-2xl font-bold">T&C: Karir</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const MenuKeteranganView = () => <div className="p-6"><h1 className="text-2xl font-bold">T&C: Menu Keterangan</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const MediaSocialView = () => <div className="p-6"><h1 className="text-2xl font-bold">Pengaturan Media Sosial</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const LogistikView = () => <div className="p-6"><h1 className="text-2xl font-bold">Integrasi API: Logistik</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const PembayaranView = () => <div className="p-6"><h1 className="text-2xl font-bold">Integrasi API: Pembayaran</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const KeamananView = () => <div className="p-6"><h1 className="text-2xl font-bold">Integrasi API: Keamanan</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const LainnyaView = () => <div className="p-6"><h1 className="text-2xl font-bold">Integrasi API: Lainnya</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const UserAdminMenuView = () => <div className="p-6"><h1 className="text-2xl font-bold">Manajemen User Admin</h1><p>Halaman ini belum diimplementasikan.</p></div>;
const PanicButtonView = () => <div className="p-6"><h1 className="text-2xl font-bold text-red-600">Panic Button & Keamanan Darurat</h1><p>Halaman ini belum diimplementasikan.</p></div>;

// --- Komponen Utama Dashboard ---
const SuperAdminDashboard = ({ openMessageModal, onLogout }) => {
    const [activeMenu, setActiveMenu] = useState('tampilanWeb');
    const [activeSubMenu, setActiveSubMenu] = useState('tampilanHeader');
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [productToEdit, setProductToEdit] = useState(null);

    const handleEditClick = async (productId) => {
        try {
            const res = await fetch(`https://newdev.semi.biz.id/api/get_product_details_admin.php?id=${productId}`);
            const data = await res.json();
            if (!res.ok) throw new Error(data.message || 'Gagal mengambil detail produk.');
            setProductToEdit(data);
            setIsEditModalOpen(true);
        } catch (error) {
            openMessageModal('Error', error.message);
        }
    };
    
    const handleSaveProduct = async (productData) => {
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/manage_product_admin.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'edit_product', ...productData }),
            });
            const result = await response.json();
            if (!response.ok) throw new Error(result.message || 'Gagal menyimpan produk.');
            openMessageModal('Berhasil', result.message);
        } catch (error) {
             openMessageModal('Error', error.message);
        }
    };

    const menuItems = [
        { key: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard size={20} />, subMenus: [] },
        { key: 'keuangan', label: 'Keuangan', icon: <DollarSign size={20} />, subMenus: [
            { key: 'verifikasiSeller', label: 'Verifikasi Penarikan Seller' },
            { key: 'verifikasiReseller', label: 'Verifikasi Penarikan Reseller' },
            { key: 'verifikasiAffiliate', label: 'Verifikasi Penarikan Affiliate' },
            { key: 'keuntunganSemi', label: 'Total Keuntungan Semi' },
        ]},
        { key: 'manajemenPengguna', label: 'Manajemen Pengguna', icon: <Users size={20} />, subMenus: [
            { key: 'manageCustomer', label: 'Customer' },
            { key: 'manageSeller', label: 'Seller' },
            { key: 'manageReseller', label: 'Reseller' },
            { key: 'manageAffiliate', label: 'Affiliate' },
        ]},
        { key: 'manajemenProduk', label: 'Manajemen Produk', icon: <Package size={20} />, subMenus: [
            { key: 'produkNonDigital', label: 'Produk Non Digital' },
            { key: 'produkDigital', label: 'Produk Digital' },
            { key: 'produkJasa', label: 'Produk Jasa' },
        ]},
        { key: 'tampilanWeb', label: 'Tampilan Web', icon: <Monitor size={20} />, subMenus: [
            { key: 'tampilanHeader', label: 'Pengaturan Header & Footer' },
        ]},
        { key: 'kategoriPromo', label: 'Kategori Promo', icon: <Percent size={20} />, subMenus: [
            { key: 'flashSale', label: 'Flash Sale' },
            { key: 'highlight', label: 'Highlight' },
            { key: 'ads', label: 'Ads' },
            { key: 'banner', label: 'Banner' },
        ]},
        { key: 'tnc', label: 'T&C', icon: <FileText size={20} />, subMenus: [
            { key: 'tentangKami', label: 'Tentang Kami' },
            { key: 'blog', label: 'Blog' },
            { key: 'artikel', label: 'Artikel' },
            { key: 'karir', label: 'Karir' },
            { key: 'menuKeterangan', label: 'Menu Keterangan' },
        ]},
        { key: 'mediaSocial', label: 'Media Social', icon: <Share2 size={20} />, subMenus: [] },
        { key: 'integrasiApi', label: 'Integrasi API', icon: <Settings size={20} />, subMenus: [
            { key: 'logistik', label: 'Menu Logistik' },
            { key: 'pembayaran', label: 'Menu Pembayaran' },
            { key: 'keamanan', label: 'Menu Keamanan' },
            { key: 'lainnya', label: 'Lainnya' },
        ]},
        { key: 'userAdminMenu', label: 'User Admin Menu', icon: <UserCog size={20} />, subMenus: [] },
        { key: 'panicButton', label: 'Panic Button', icon: <AlertTriangle size={20} />, subMenus: [] },
    ];
    
    const handleMenuClick = (key, hasSubMenus) => {
        if (hasSubMenus) {
            setActiveMenu(activeMenu === key ? '' : key);
        } else {
            setActiveMenu(key);
            setActiveSubMenu(key);
        }
    };

    const handleSubMenuClick = (subKey) => {
        setActiveSubMenu(subKey);
    };

    const renderContent = () => {
        switch (activeSubMenu) {
            case 'dashboard': return <AdminHomeView />;
            case 'verifikasiSeller': return <WithdrawalVerificationPage openMessageModal={openMessageModal} />;
            case 'verifikasiReseller': return <VerifikasiResellerView />;
            case 'verifikasiAffiliate': return <VerifikasiAffiliateView />;
            case 'keuntunganSemi': return <KeuntunganSemiView openMessageModal={openMessageModal} />;
            case 'manageCustomer': return <ManageUsersPage openMessageModal={openMessageModal} userType="customer" />;
            case 'manageSeller': return <ManageUsersPage openMessageModal={openMessageModal} userType="seller" />;
            case 'manageReseller': return <ManageUsersPage openMessageModal={openMessageModal} userType="reseller" />;
            case 'manageAffiliate': return <ManageUsersPage openMessageModal={openMessageModal} userType="affiliate" />;
            case 'produkNonDigital': return <ManageProductsPage openMessageModal={openMessageModal} productType="Non Digital" onEditClick={handleEditClick} />;
            case 'produkDigital': return <ManageProductsPage openMessageModal={openMessageModal} productType="Digital" onEditClick={handleEditClick} />;
            case 'produkJasa': return <ManageProductsPage openMessageModal={openMessageModal} productType="Jasa" onEditClick={handleEditClick} />;
            
            case 'tampilanHeader': 
            case 'tampilanFooter': 
            case 'tampilanBottom': 
                return <TampilanWebView title="Pengaturan Tampilan Web" openMessageModal={openMessageModal} />;
                
            case 'flashSale': return <PromoPlaceholderView title="Kategori Promo: Flash Sale" />;
            case 'highlight': return <PromoPlaceholderView title="Kategori Promo: Highlight" />;
            case 'ads': return <PromoPlaceholderView title="Kategori Promo: Ads" />;
            case 'banner': return <PromoPlaceholderView title="Kategori Promo: Banner" />;
            
            case 'tentangKami': return <TentangKamiView />;
            case 'blog': return <BlogView />;
            case 'artikel': return <ArtikelView />;
            case 'karir': return <KarirView />;
            case 'menuKeterangan': return <MenuKeteranganView />;
            case 'mediaSocial': return <MediaSocialView />;
            case 'logistik': return <LogistikView />;
            case 'pembayaran': return <PembayaranView />;
            case 'keamanan': return <KeamananView />;
            case 'lainnya': return <LainnyaView />;
            case 'userAdminMenu': return <UserAdminMenuView />;
            case 'panicButton': return <PanicButtonView />;
            default: return <AdminHomeView />;
        }
    };

    return (
        <div className="flex min-h-screen bg-slate-100">
            <aside className="w-64 bg-slate-800 text-white flex flex-col">
                <div className="p-4 border-b border-slate-700">
                    <h1 className="text-2xl font-bold text-center">Admin SEMI</h1>
                </div>
                <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
                    {menuItems.map(item => (
                        <div key={item.key}>
                            <button 
                                onClick={() => handleMenuClick(item.key, item.subMenus.length > 0)}
                                className={`w-full flex items-center justify-between p-2 rounded-lg text-sm transition-colors ${activeMenu === item.key ? 'bg-slate-700' : 'hover:bg-slate-700'}`}
                            >
                                <div className="flex items-center gap-3">
                                    {item.icon}
                                    <span>{item.label}</span>
                                </div>
                                {item.subMenus.length > 0 && (
                                    <ChevronDown size={16} className={`transition-transform ${activeMenu === item.key ? 'rotate-180' : ''}`} />
                                )}
                            </button>
                            {item.subMenus.length > 0 && activeMenu === item.key && (
                                <div className="pl-6 mt-1 space-y-1">
                                    {item.subMenus.map(sub => (
                                        <button 
                                            key={sub.key}
                                            onClick={() => handleSubMenuClick(sub.key)}
                                            className={`w-full text-left p-2 rounded-lg text-xs transition-colors ${activeSubMenu === sub.key ? 'bg-slate-600' : 'hover:bg-slate-700'}`}
                                        >
                                            {sub.label}
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>
                    ))}
                </nav>
                <div className="p-4 border-t border-slate-700">
                    <button 
                        onClick={onLogout}
                        className="w-full flex items-center gap-3 p-2 rounded-lg text-sm text-red-400 hover:bg-red-500 hover:text-white transition-colors"
                    >
                        <LogOut size={20} />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
            <main className="flex-1">
                {renderContent()}
            </main>
            <AdminProductEditModal 
                isOpen={isEditModalOpen}
                onClose={() => setIsEditModalOpen(false)}
                product={productToEdit}
                onSave={handleSaveProduct}
                openMessageModal={openMessageModal}
            />
        </div>
    );
}

export default SuperAdminDashboard;

