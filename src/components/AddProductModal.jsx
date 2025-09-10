import React, { useState, useEffect } from 'react';
import { PlusCircle, X, Loader2 } from 'lucide-react';

export default function AddProductModal({ isOpen, onClose, onSave, productToEdit, openMessageModal }) {
    const initialProductState = {
        name: '',
        category: 'Makanan & Minuman',
        description: '',
        brand: '',
        expired: '',
        weight: '',
        volume: '',
        variants: [{ name: '', stock: '', price: '' }],
        hpp: '',
        price: '',
        stock: '',
        minPurchase: 1,
        preorder: 'Tidak',
        insurance: 'Tidak',
        condition: 'Baru',
        sku: '',
        shipping: [],
        // PERBAIKAN: State untuk menyimpan file mentah (File Object) atau URL yang sudah ada
        product_images: Array(1).fill(null), // Mulai dengan 1 slot
        video_url: null,
    };

    const [productData, setProductData] = useState(initialProductState);
    const [isUploading, setIsUploading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            if (productToEdit) {
                // Jika mengedit, pastikan format data sesuai dengan state
                const existingData = {
                    ...initialProductState,
                    ...productToEdit,
                    // Pastikan images adalah array, bahkan jika kosong
                    product_images: productToEdit.product_images && productToEdit.product_images.length > 0 ? productToEdit.product_images : [null],
                    // Pastikan varian minimal ada satu
                    variants: productToEdit.variants && productToEdit.variants.length > 0 ? productToEdit.variants : [{ name: '', stock: '', price: '' }],
                };
                setProductData(existingData);
            } else {
                setProductData(initialProductState);
            }
        }
    }, [productToEdit, isOpen]);

    if (!isOpen) return null;

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        if (type === 'checkbox') {
            setProductData(prev => ({
                ...prev,
                shipping: checked ? [...prev.shipping, name] : prev.shipping.filter(s => s !== name)
            }));
        } else {
            setProductData(prev => ({ ...prev, [name]: value }));
        }
    };
    
    // PERBAIKAN: Fungsi baru untuk menangani perubahan file
    const handleFileChange = (index, e) => {
        const file = e.target.files[0];
        if (file) {
            const newImages = [...productData.product_images];
            newImages[index] = file;
            setProductData(prev => ({ ...prev, product_images: newImages }));
        }
    };
    
    const handleVideoChange = (e) => {
        const file = e.target.files[0];
        if (file) {
            setProductData(prev => ({ ...prev, video_url: file }));
        }
    };

    // --- Fungsi untuk Varian dan Input Gambar (tidak berubah) ---
    const handleVariantChange = (index, e) => {
        const newVariants = [...productData.variants];
        newVariants[index][e.target.name] = e.target.value;
        setProductData(prev => ({ ...prev, variants: newVariants }));
    };
    const addVariant = () => {
        if (productData.variants.length < 10) setProductData(prev => ({ ...prev, variants: [...prev.variants, { name: '', stock: '', price: '' }] }));
    };
    const removeVariant = (index) => {
        if (productData.variants.length > 1) setProductData(prev => ({ ...prev, variants: productData.variants.filter((_, i) => i !== index) }));
    };
    const addImageInput = () => {
        if (productData.product_images.length < 8) setProductData(prev => ({ ...prev, product_images: [...prev.product_images, null] }));
    };
    const removeImageInput = (index) => {
        if (productData.product_images.length > 1) setProductData(prev => ({ ...prev, product_images: productData.product_images.filter((_, i) => i !== index) }));
    };

    // PERBAIKAN: Fungsi helper untuk upload satu file
    const uploadFile = async (file) => {
        if (!file || typeof file === 'string') {
            // Jika file adalah null, undefined, atau sudah berupa URL (string), kembalikan langsung
            return file;
        }
        const formData = new FormData();
        formData.append('file', file);

        try {
            const response = await fetch('https://newdev.semi.biz.id/api/upload.php', {
                method: 'POST',
                body: formData,
            });
            const result = await response.json();
            if (result.status === 'success') {
                return result.url;
            } else {
                throw new Error(result.message || 'Gagal mengunggah file.');
            }
        } catch (error) {
            console.error('Upload error:', error);
            throw error;
        }
    };

    // PERBAIKAN: handleSubmit sekarang menangani proses upload
    const handleSubmit = async (e) => {
        e.preventDefault();
        setIsUploading(true);

        try {
            // 1. Upload semua file gambar baru
            const uploadImagePromises = productData.product_images.map(fileOrUrl => uploadFile(fileOrUrl));
            const uploadedImageUrls = await Promise.all(uploadImagePromises);

            // 2. Upload file video baru (jika ada)
            let uploadedVideoUrl = await uploadFile(productData.video_url);

            // 3. Buat objek produk final dengan URL yang sudah diupload
            const finalProductData = {
                ...productData,
                product_images: uploadedImageUrls.filter(url => url), // Hapus entri null/kosong
                video_url: uploadedVideoUrl,
            };

            // 4. Panggil fungsi onSave dari parent (App.jsx)
            await onSave(finalProductData);
            
            onClose(); // Tutup modal setelah berhasil

        } catch (error) {
            openMessageModal('Upload Gagal', error.message || 'Terjadi kesalahan saat mengunggah media.');
        } finally {
            setIsUploading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex justify-center items-center p-4">
            <div className="bg-white rounded-lg shadow-xl w-full max-w-4xl max-h-[95vh] flex flex-col">
                <div className="flex justify-between items-center p-5 border-b sticky top-0 bg-white z-10">
                    <h3 className="text-xl font-semibold">{productToEdit ? 'Ubah Produk' : 'Tambah Produk Baru'}</h3>
                    <button onClick={onClose} className="text-2xl font-light leading-none p-1">&times;</button>
                </div>
                <form onSubmit={handleSubmit} className="p-6 overflow-y-auto">
                    {/* ... Isi form lainnya tidak berubah ... */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                        {/* Kolom Kiri */}
                        <div className="space-y-4">
                            <div>
                                <label className="font-semibold text-sm">1. Nama Produk</label>
                                <input name="name" value={productData.name} onChange={handleChange} type="text" className="w-full p-2 border rounded-md mt-1" required />
                            </div>
                            <div>
                                <label className="font-semibold text-sm">2. Kategori</label>
                                <select name="category" value={productData.category} onChange={handleChange} className="w-full p-2 border rounded-md bg-white mt-1" required>
                                    <option>Makanan & Minuman</option><option>Fashion Pria</option><option>Fashion Wanita</option><option>Elektronik</option><option>Kesehatan & Kecantikan</option><option>Rumah Tangga</option><option>Hobi & Koleksi</option><option>Otomotif</option><option>Ibu & Bayi</option><option>Olahraga</option><option>Buku & Alat Tulis</option><option>Lainnya</option>
                                </select>
                            </div>
                            <div>
                                <label className="font-semibold text-sm">3. Deskripsi Produk</label>
                                <textarea name="description" value={productData.description} onChange={handleChange} rows="4" className="w-full p-2 border rounded-md mt-1"></textarea>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="font-semibold text-sm">4. Merek</label><input name="brand" value={productData.brand} onChange={handleChange} type="text" className="w-full p-2 border rounded-md mt-1" /></div>
                                <div><label className="font-semibold text-sm">5. Expired</label><input name="expired" value={productData.expired || ''} onChange={handleChange} type="date" className="w-full p-2 border rounded-md mt-1" /></div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div><label className="font-semibold text-sm">6. Berat (gram)</label><input name="weight" value={productData.weight} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" /></div>
                                <div><label className="font-semibold text-sm">7. Volume (cm³)</label><input name="volume" value={productData.volume} onChange={handleChange} type="text" placeholder="P x L x T" className="w-full p-2 border rounded-md mt-1" /></div>
                            </div>
                            <div>
                                <label className="font-semibold text-sm">8. Varian</label>
                                {productData.variants.map((variant, index) => (
                                    <div key={index} className="flex items-center gap-2 mt-1">
                                        <input name="name" value={variant.name} onChange={(e) => handleVariantChange(index, e)} type="text" placeholder="Nama Varian" className="w-1/3 p-2 border rounded-md" />
                                        <input name="stock" value={variant.stock} onChange={(e) => handleVariantChange(index, e)} type="number" placeholder="Stok" className="w-1/3 p-2 border rounded-md" />
                                        <input name="price" value={variant.price} onChange={(e) => handleVariantChange(index, e)} type="number" placeholder="Harga" className="w-1/3 p-2 border rounded-md" />
                                        {productData.variants.length > 1 && <button type="button" onClick={() => removeVariant(index)}><X size={18} className="text-red-500" /></button>}
                                    </div>
                                ))}
                                <button type="button" onClick={addVariant} className="text-sm text-teal-600 font-semibold mt-2 flex items-center gap-1"><PlusCircle size={16} /> Tambah Varian</button>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div><label className="font-semibold text-sm">9. Harga HPP</label><input name="hpp" value={productData.hpp} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" /></div>
                                <div><label className="font-semibold text-sm">10. Harga Jual</label><input name="price" value={productData.price} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" required /></div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div><label className="font-semibold text-sm">11. Stok</label><input name="stock" value={productData.stock} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" required /></div>
                                <div><label className="font-semibold text-sm">12. Min. Pembelian</label><input name="minPurchase" value={productData.minPurchase} onChange={handleChange} type="number" className="w-full p-2 border rounded-md mt-1" required /></div>
                            </div>
                        </div>
                        {/* Kolom Kanan */}
                        <div className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="font-semibold text-sm">13. Preorder</label>
                                    <div className="flex gap-4 mt-1"><label><input type="radio" name="preorder" value="Ya" checked={productData.preorder === 'Ya'} onChange={handleChange} /> Ya</label><label><input type="radio" name="preorder" value="Tidak" checked={productData.preorder === 'Tidak'} onChange={handleChange} /> Tidak</label></div>
                                </div>
                                <div>
                                    <label className="font-semibold text-sm">14. Asuransi</label>
                                    <div className="flex gap-4 mt-1"><label><input type="radio" name="insurance" value="Ya" checked={productData.insurance === 'Ya'} onChange={handleChange} /> Aktifkan</label><label><input type="radio" name="insurance" value="Tidak" checked={productData.insurance === 'Tidak'} onChange={handleChange} /> Tidak</label></div>
                                </div>
                            </div>
                             <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="font-semibold text-sm">15. Kondisi</label>
                                    <div className="flex gap-4 mt-1"><label><input type="radio" name="condition" value="Baru" checked={productData.condition === 'Baru'} onChange={handleChange} /> Baru</label><label><input type="radio" name="condition" value="Bekas" checked={productData.condition === 'Bekas'} onChange={handleChange} /> Bekas</label></div>
                                </div>
                                <div><label className="font-semibold text-sm">16. SKU Induk</label><input name="sku" value={productData.sku} onChange={handleChange} type="text" className="w-full p-2 border rounded-md mt-1" /></div>
                            </div>
                            <div>
                                <label className="font-semibold text-sm">17. Aktifkan Ekspedisi</label>
                                <div className="grid grid-cols-3 gap-2 mt-1 text-sm">
                                    <label><input type="checkbox" name="Hemat" checked={productData.shipping.includes('Hemat')} onChange={handleChange} /> Hemat</label>
                                    <label><input type="checkbox" name="Regular" checked={productData.shipping.includes('Regular')} onChange={handleChange} /> Regular</label>
                                    <label><input type="checkbox" name="Kilat" checked={productData.shipping.includes('Kilat')} onChange={handleChange} /> Kilat</label>
                                    <label><input type="checkbox" name="Sameday" checked={productData.shipping.includes('Sameday')} onChange={handleChange} /> Sameday</label>
                                    <label><input type="checkbox" name="Instant" checked={productData.shipping.includes('Instant')} onChange={handleChange} /> Instant</label>
                                </div>
                            </div>
                            <div>
                                <label className="font-semibold text-sm">18. Upload Foto (Rasio 1:1, maks 2MB)</label>
                                {productData.product_images.map((img, index) => (
                                    <div key={index} className="flex items-center gap-2 mt-1">
                                        <input type="file" accept="image/*" onChange={(e) => handleFileChange(index, e)} className="w-full text-sm file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-slate-100" />
                                        {productData.product_images.length > 1 && <button type="button" onClick={() => removeImageInput(index)}><X size={18} className="text-red-500" /></button>}
                                    </div>
                                ))}
                                <button type="button" onClick={addImageInput} className="text-sm text-teal-600 font-semibold mt-2 flex items-center gap-1"><PlusCircle size={16} /> Tambah Foto</button>
                            </div>
                            <div>
                                <label className="font-semibold text-sm">19. Upload Video (Maks 30MB, MP4)</label>
                                <input name="video" type="file" accept="video/mp4" onChange={handleVideoChange} className="w-full text-sm file:mr-2 file:py-1 file:px-3 file:rounded-full file:border-0 file:bg-slate-100 mt-1"/>
                            </div>
                        </div>
                    </div>
                    <div className="flex justify-end gap-4 pt-6 mt-6 border-t sticky bottom-0 bg-white py-4 z-10">
                        <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold border border-slate-300 rounded-lg hover:bg-slate-100" disabled={isUploading}>Batal</button>
                        <button type="submit" className="px-6 py-2 text-sm font-semibold text-white bg-teal-600 rounded-lg hover:bg-teal-700 flex items-center gap-2" disabled={isUploading}>
                            {isUploading && <Loader2 className="animate-spin" size={18} />}
                            {isUploading ? 'Menyimpan...' : 'Simpan Produk'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
