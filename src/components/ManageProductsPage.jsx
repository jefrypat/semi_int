import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { RefreshCw, Search, Eye, EyeOff, PenSquare, Trash2 } from 'lucide-react';

export default function ManageProductsPage({ openMessageModal, productType }) {
    const [products, setProducts] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [searchTerm, setSearchTerm] = useState('');

    const fetchData = useCallback(async () => {
        setIsLoading(true);
        try {
            const timestamp = new Date().getTime(); // Mencegah caching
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
                fetchData(); // Refresh data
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
                                            />
                                            <div>
                                                <p className="font-medium text-slate-800">{product.name}</p>
                                                <p className="text-xs text-slate-500">Kategori: {product.category}</p>
                                            </div>
                                        </td>
                                        <td className="p-3 text-slate-600">{product.store_name}</td>
                                        <td className="p-3 font-medium">{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR' }).format(product.price)}</td>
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
                                                <button onClick={() => alert('Fitur edit belum diimplementasikan')} title="Edit Produk" className="p-1.5 hover:bg-slate-200 rounded-md">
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
