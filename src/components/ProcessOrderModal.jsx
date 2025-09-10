import React, { useState, useEffect } from 'react';
import { Truck, PackageCheck, CheckCircle, ExternalLink, ShieldAlert } from 'lucide-react';

// ... (Komponen helper: OrderProductItem, DetailRow, FinancialRow tidak berubah)
const OrderProductItem = ({ item }) => (
    <div className="flex items-center gap-4 py-3 border-b last:border-b-0">
        <img 
            src={(item.product_images && item.product_images.length > 0) ? item.product_images[0] : `https://placehold.co/60x60/e2e8f0/475569?text=${item.name ? item.name.charAt(0) : 'P'}`} 
            alt={item.name}
            className="w-16 h-16 rounded-md object-cover"
        />
        <div className="flex-grow">
            <p className="text-sm font-semibold text-slate-800">{item.name || 'Nama Produk Tidak Ditemukan'}</p>
            {item.variant_name && <p className="text-xs text-slate-500">Varian: {item.variant_name}</p>}
            <p className="text-xs text-slate-500">{item.quantity || 0} x {new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(item.price || 0)}</p>
        </div>
    </div>
);

const DetailRow = ({ label, value }) => (
    <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="font-semibold text-slate-800">{value}</p>
    </div>
);

const FinancialRow = ({ label, value, isTotal = false }) => (
    <div className={`flex justify-between items-center text-sm ${isTotal ? 'font-bold text-base pt-2 border-t mt-2' : 'text-slate-600'}`}>
        <p>{label}</p>
        <p>{new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(value || 0)}</p>
    </div>
);


export default function ProcessOrderModal({ isOpen, onClose, onConfirm, order, openMessageModal }) {
    const [trackingNumber, setTrackingNumber] = useState('');
    const [logistic, setLogistic] = useState('');

    useEffect(() => {
        if (order) {
            setTrackingNumber(order.resi || order.tracking_number || '');
            setLogistic(order.logistic || '');
        }
    }, [order]);

    if (!isOpen || !order) return null;
    
    const formatOrderId = (order) => {
        if (!order || !order.order_date || !order.id) return `SME-XXXXXX-XXX`;
        const date = new Date(order.order_date);
        const year = date.getFullYear().toString().slice(-2);
        const month = (date.getMonth() + 1).toString().padStart(2, '0');
        const day = date.getDate().toString().padStart(3, '0');
        const trxId = order.id.toString().padStart(3, '0');
        return `SME-${year}${month}${day}-${trxId}`;
    };

    const handleConfirmShipment = () => {
        if (!logistic) return openMessageModal('Input Dibutuhkan', 'Silakan pilih nama logistik terlebih dahulu.');
        if (!trackingNumber) return openMessageModal('Input Dibutuhkan', 'Nomor resi tidak boleh kosong.');
        onConfirm(order.id, trackingNumber, 'Dikirim', logistic);
    };

    const renderOrderDetails = () => {
        const productsArray = order.products || order.items || order.order_details || [];
        const subtotal = Array.isArray(productsArray) ? productsArray.reduce((acc, item) => acc + ((item.price || 0) * (item.quantity || 0)), 0) : 0;
        
        return (
             <div className="space-y-4 text-sm">
                <DetailRow label="Nama Pelanggan" value={order.customerName || 'Tidak ada data'} />
                <DetailRow label="Tanggal Pesanan" value={order.order_date ? new Date(order.order_date).toLocaleDateString('id-ID', { day: '2-digit', month: 'long', year: 'numeric' }) : '-'} />
                <DetailRow label="Alamat Pengiriman" value={order.customerAddress ? `${order.customerAddress}, ${order.customerDistrict}, ${order.customerProvince}`: 'Alamat tidak tersedia'} />
                
                <div>
                    <p className="text-xs text-slate-500 mb-1">Pesanan</p>
                    <div className="border rounded-md max-h-48 overflow-y-auto bg-slate-50 p-2">
                        {Array.isArray(productsArray) && productsArray.length > 0 ? 
                            productsArray.map((item, index) => <OrderProductItem key={item.product_id || index} item={item} />) :
                            <p className='text-xs text-center text-slate-500 py-4'>Tidak ada data produk di pesanan ini.</p>
                        }
                    </div>
                </div>

                <div className="space-y-1 pt-2">
                    <FinancialRow label="Total Harga Barang" value={subtotal} />
                    <FinancialRow label="Biaya Ongkir" value={order.shipping_cost || 0} />
                    <FinancialRow label="Biaya Layanan" value={order.service_fee || 0} />
                    <FinancialRow label="Total Keseluruhan" value={order.total_amount} isTotal={true} />
                </div>
            </div>
        );
    };
    
    const renderActionSection = () => {
        const status = (order.status || 'Baru').toLowerCase();

        switch (status) {
            case 'baru':
                return (
                    <div className="p-4 bg-slate-50 border-t">
                        <button onClick={() => onConfirm(order.id, null, 'Diproses', null)} className="w-full bg-blue-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2">
                            <PackageCheck size={20} /> Terima Pesanan
                        </button>
                    </div>
                );

            case 'diproses':
                return (
                    <div className="p-6 bg-slate-100 border-t space-y-4">
                        <h4 className="font-semibold text-md text-slate-800">Input Pengiriman</h4>
                         <div>
                            <label className="font-semibold text-sm block mb-1">Layanan Pengiriman</label>
                            <select value={logistic} onChange={(e) => setLogistic(e.target.value)} className="w-full p-2 border rounded-md bg-white">
                                <option value="">-- Pilih Kurir --</option>
                                <option value="PAPAKET">PAPAKET</option><option value="JNE">JNE</option><option value="J&T Express">J&T Express</option><option value="J&T Cargo">J&T Cargo</option><option value="SiCepat">SiCepat</option><option value="Anteraja">Anteraja</option><option value="Wahana">Wahana</option><option value="Lion Parcel">Lion Parcel</option><option value="PAXEL">PAXEL</option><option value="SIPMEN">SIPMEN</option>
                            </select>
                        </div>
                        <div>
                            <label className="font-semibold text-sm block mb-1">No. Resi Pengiriman</label>
                            <input type="text" value={trackingNumber} onChange={(e) => setTrackingNumber(e.target.value)} placeholder="Masukkan nomor resi" className="w-full p-2 border rounded-md"/>
                        </div>
                        <button onClick={handleConfirmShipment} className="w-full bg-teal-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-teal-700 flex items-center justify-center gap-2">
                            <Truck size={20} /> Kirim Pesanan
                        </button>
                    </div>
                );

            case 'dikirim':
                return (
                     <div className="p-6 bg-slate-50 border-t space-y-4">
                        <h4 className="font-semibold text-md text-slate-800">Detail Pengiriman</h4>
                        <DetailRow label="Layanan Logistik" value={order.logistic || '-'} />
                        <DetailRow label="No. Resi" value={order.tracking_number || '-'} />
                        <a href={`https://cekresi.com/?noresi=${order.tracking_number}`} target="_blank" rel="noopener noreferrer" className="w-full block text-center bg-white border border-slate-300 text-slate-700 font-semibold py-2 px-4 rounded-lg hover:bg-slate-100 flex items-center justify-center gap-2 text-sm">
                           <ExternalLink size={16} /> Cek Resi
                        </a>
                        <button onClick={() => onConfirm(order.id, null, 'Selesai', null)} className="w-full bg-green-600 text-white font-bold py-3 px-4 rounded-lg hover:bg-green-700 flex items-center justify-center gap-2">
                           <CheckCircle size={20} /> Selesaikan Pesanan
                        </button>
                    </div>
                );

            case 'selesai':
            case 'dibatalkan':
            case 'komplain':
                 return (
                     <div className="p-4 bg-slate-50 border-t text-center">
                        <p className="text-sm text-slate-500">Tidak ada tindakan lebih lanjut untuk pesanan ini.</p>
                    </div>
                );
            default:
                return null;
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-2xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-5 border-b">
                    <div>
                        <h3 className="text-xl font-semibold">Detail Pesanan</h3>
                        <p className="text-sm text-teal-600 font-medium">{formatOrderId(order)}</p>
                    </div>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                
                <div className="p-6 overflow-y-auto">
                    {renderOrderDetails()}
                </div>

                {renderActionSection()}
            </div>
        </div>
    );
}

