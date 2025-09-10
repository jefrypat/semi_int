import React, { useState, useEffect } from 'react';
import StarRating from './StarRating';
import { ShoppingCart, ShoppingBag, Heart, PlayCircle, ArrowLeft } from 'lucide-react';

// Komponen ReviewForm tidak berubah
function ReviewForm({ productId, onAddReview, user, openMessageModal }) {
    const [rating, setRating] = useState(0);
    const [comment, setComment] = useState("");

    const handleSubmit = (e) => {
        e.preventDefault();
        if (rating === 0) {
            openMessageModal("Peringatan", "Mohon berikan rating bintang.");
            return;
        }
        onAddReview(productId, { rating, comment, user: user.name });
        setRating(0);
        setComment("");
    };

    return (
        <div className="border-t mt-6 pt-6">
            <h3 className="text-lg font-semibold mb-2">Tulis Ulasan Anda</h3>
            <form onSubmit={handleSubmit}>
                <div className="mb-2">
                    <label className="block text-sm font-medium text-slate-700">Rating Anda</label>
                    <StarRating rating={rating} setRating={setRating} interactive={true} />
                </div>
                <div className="mb-4">
                    <label htmlFor="comment" className="block text-sm font-medium text-slate-700">Komentar</label>
                    <textarea id="comment" value={comment} onChange={(e) => setComment(e.target.value)} rows="4" className="mt-1 block w-full rounded-md border-slate-300 shadow-sm" placeholder="Bagikan pengalaman Anda..." required></textarea>
                </div>
                <button type="submit" className="px-4 py-2 bg-teal-600 text-white font-semibold rounded-lg hover:bg-teal-700">Kirim Ulasan</button>
            </form>
        </div>
    );
}


export default function ProductDetailPage({ product, user, onNavigate, addToCart, handleBuyNow, onAddReview, wishlist, onToggleWishlist, openMessageModal }) {
    const [quantity, setQuantity] = useState(1);
    const [selectedImage, setSelectedImage] = useState('');
    const [selectedVariant, setSelectedVariant] = useState(null);

    const hasVariants = product.variants && product.variants.length > 0 && product.variants[0].name;

    useEffect(() => {
        if (product.product_images && product.product_images.length > 0) {
            setSelectedImage(product.product_images[0]);
        } else {
            setSelectedImage(`https://placehold.co/600x600/e2e8f0/475569?text=${product.name}`);
        }
        if (hasVariants) {
            setSelectedVariant(product.variants[0]);
        }
    }, [product, hasVariants]);

    const displayPrice = selectedVariant ? selectedVariant.price : product.price;
    const displayStock = selectedVariant ? selectedVariant.stock : product.stock;
    
    const formattedPrice = new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', minimumFractionDigits: 0 }).format(displayPrice);
    const isInWishlist = wishlist.includes(product.id);

    const handleAddToCartClick = () => {
        if (hasVariants && !selectedVariant) {
            openMessageModal("Pilih Varian", "Silakan pilih varian produk terlebih dahulu.");
            return;
        }
        addToCart(product, quantity, selectedVariant);
    };

    const handleBuyNowClick = () => {
        if (hasVariants && !selectedVariant) {
            openMessageModal("Pilih Varian", "Silakan pilih varian produk terlebih dahulu.");
            return;
        }
        handleBuyNow(product, quantity, selectedVariant);
    };

    return (
        <div className="container mx-auto px-4 py-8">
            {/* PERBAIKAN: Tombol kembali ditambahkan di sini */}
            <button onClick={() => onNavigate('home')} className="flex items-center gap-2 text-sm font-semibold text-slate-600 hover:text-teal-600 mb-6">
                <ArrowLeft size={16} />
                Kembali ke Halaman Utama
            </button>
            <div className="bg-white p-6 rounded-lg shadow-lg">
                <div className="grid md:grid-cols-2 gap-8">
                    {/* Kolom Media (Gambar & Video) */}
                    <div>
                        <div className="relative mb-4">
                            <img src={selectedImage} alt={product.name} className="w-full h-auto rounded-lg object-cover aspect-square"/>
                            <button onClick={() => onToggleWishlist(product.id)} className="absolute top-4 right-4 bg-white/80 p-2 rounded-full"><Heart size={20} fill={isInWishlist ? 'red' : 'none'} /></button>
                        </div>
                        <div className="flex gap-2 overflow-x-auto">
                            {product.product_images?.map((img, index) => (
                                <img key={index} src={img} onClick={() => setSelectedImage(img)} className={`w-20 h-20 rounded-md object-cover cursor-pointer border-2 ${selectedImage === img ? 'border-teal-500' : 'border-transparent'}`} />
                            ))}
                            {product.video_url && (
                                <div onClick={() => setSelectedImage(product.video_url)} className={`relative w-20 h-20 rounded-md flex-shrink-0 cursor-pointer border-2 ${selectedImage === product.video_url ? 'border-teal-500' : 'border-transparent'} flex items-center justify-center bg-slate-200`}>
                                    <PlayCircle size={32} className="text-slate-500" />
                                </div>
                            )}
                        </div>
                    </div>

                    {/* Kolom Info Produk */}
                    <div>
                        <h1 className="text-3xl font-bold mb-2">{product.name}</h1>
                        <p className="text-4xl font-extrabold text-teal-600 mb-6">{formattedPrice}</p>
                        
                        {hasVariants && (
                            <div className="mb-6">
                                <h3 className="font-semibold mb-2 text-sm">Pilih Varian:</h3>
                                <div className="flex flex-wrap gap-2">
                                    {product.variants.map(variant => (
                                        <button 
                                            key={variant.id} 
                                            onClick={() => setSelectedVariant(variant)}
                                            className={`px-4 py-2 border rounded-lg text-sm ${selectedVariant?.id === variant.id ? 'bg-teal-600 text-white border-teal-600' : 'bg-white text-slate-700 border-slate-300'}`}
                                        >
                                            {variant.name}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        )}

                        <div className="border-t pt-4 mt-4">
                            <h3 className="font-semibold mb-2">Deskripsi Produk</h3>
                            <p className="text-slate-600 leading-relaxed whitespace-pre-wrap">{product.description}</p>
                        </div>
                        <p className="text-sm text-slate-500 mt-4">Stok: {displayStock}</p>

                        <div className="flex items-center gap-4 mt-6">
                            <p>Jumlah:</p>
                            <div className="flex items-center border rounded-md">
                                <button onClick={() => setQuantity(q => Math.max(1, q - 1))} className="px-3 py-1 font-bold">-</button>
                                <span className="px-4">{quantity}</span>
                                <button onClick={() => setQuantity(q => Math.min(displayStock, q + 1))} className="px-3 py-1 font-bold">+</button>
                            </div>
                        </div>
                        <div className="grid grid-cols-2 gap-4 mt-8">
                             <button onClick={handleAddToCartClick} className="w-full py-3 bg-teal-50 border-2 border-teal-600 text-teal-600 font-bold rounded-lg hover:bg-teal-100 flex items-center justify-center gap-2">
                                <ShoppingCart size={20} /><span>Tambah Keranjang</span>
                             </button>
                             <button onClick={handleBuyNowClick} className="w-full py-3 bg-teal-600 text-white font-bold rounded-lg hover:bg-teal-700 flex items-center justify-center gap-2">
                                <ShoppingBag size={20} /><span>Beli Sekarang</span>
                             </button>
                        </div>
                    </div>
                </div>
            </div>

            {/* Bagian Ulasan */}
            <div className="bg-white p-6 rounded-lg shadow-lg mt-8">
                <h2 className="text-2xl font-bold mb-4">Ulasan Produk</h2>
                {user && <ReviewForm productId={product.id} onAddReview={onAddReview} user={user} openMessageModal={openMessageModal} />}
            </div>
        </div>
    );
}
