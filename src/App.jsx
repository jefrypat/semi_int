import React, { useReducer, useEffect, useMemo } from 'react';

// Impor semua komponen yang dibutuhkan
import Header from './components/Header';
import MainContent from './components/MainContent';
import ProductDetailPage from './components/ProductDetailPage';
import StorePage from './components/StorePage';
import UserProfilePage from './components/UserProfilePage';
import SellerDashboard from './components/SellerDashboard';
import ResellerDashboard from './components/ResellerDashboard';
import AffiliateDashboard from './components/AffiliateDashboard';
import LoginModal from './components/LoginModal';
import RegisterModal from './components/RegisterModal';
import MulaiJualanModal from './components/MulaiJualanModal';
import StoreRegisterModal from './components/StoreRegisterModal';
import ResellerRegisterModal from './components/ResellerRegisterModal';
import AffiliateRegisterModal from './components/AffiliateRegisterModal';
import TrackOrderModal from './components/TrackOrderModal';
import CartModal from './components/CartModal';
import CheckoutModal from './components/CheckoutModal';
import PaymentModal from './components/PaymentModal';
import Footer from './components/Footer';
import LiveChatWidget from './components/LiveChatWidget';
import BantuanPage from './components/BantuanPage';
import BlogPage from './components/BlogPage';
import CaraBelanjaPage from './components/CaraBelanjaPage';
import TentangKamiPage from './components/TentangKamiPage';
import KarirPage from './components/KarirPage';
import PembayaranPage from './components/PembayaranPage';
import LacakPesananPage from './components/LacakPesananPage';
import MulaiBerjualanPage from './components/MulaiBerjualanPage';
import PusatEdukasiPage from './components/PusatEdukasiPage';
import TipsTrikPage from './components/TipsTrikPage';
import LoadingScreen from './components/LoadingScreen';
import LiveStreamPlayer from './components/LiveStreamPlayer';
import OtpModal from './components/OtpModal';
import CategoryPage from './components/CategoryPage';
import SuperAdminLogin from './components/SuperAdminLogin';
import SuperAdminDashboard from './components/SuperAdminDashboard';
import MessageModal from './components/MessageModal';
import ConfirmationModal from './components/ConfirmationModal';

import './index.css';

const SESSION_STORAGE_KEY = 'semi_marketplace_session';

// Fungsi untuk memuat state dari sessionStorage
const loadState = () => {
    try {
        const serializedSession = sessionStorage.getItem(SESSION_STORAGE_KEY);
        if (serializedSession === null) return undefined;
        const session = JSON.parse(serializedSession);
        const now = new Date().getTime();
        const twelveHours = 12 * 60 * 60 * 1000;

        if (now - session.lastActivity > twelveHours) {
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            return undefined;
        }
        return session;
    } catch (err) {
        return undefined;
    }
};

// Fungsi untuk menyimpan state ke sessionStorage
const saveState = (state) => {
    try {
        const sessionToSave = {
            user: state.user,
            cart: state.cart,
            wishlist: state.wishlist,
            lastActivity: new Date().getTime()
        };
        const serializedSession = JSON.stringify(sessionToSave);
        sessionStorage.setItem(SESSION_STORAGE_KEY, serializedSession);
    } catch (err) {
        // Abaikan error
    }
};

const appReducer = (state, action) => {
    switch (action.type) {
        case 'SET_INITIAL_DATA':
            return {
                ...state,
                products: action.payload.products || [],
                sellers: action.payload.sellers || [],
                users: action.payload.users || [],
                orders: action.payload.orders || state.orders,
                isLoading: false,
            };
        case 'SET_LOADING':
            return { ...state, isLoading: action.payload };
        case 'SET_USER':
            return { ...state, user: action.payload, isLoginModalOpen: false, isRegisterModalOpen: false, isSuperAdmin: action.payload?.role === 'superadmin' };
        case 'LOGOUT':
            sessionStorage.removeItem(SESSION_STORAGE_KEY);
            return { ...state, user: null, isSuperAdmin: false, cart: [], currentView: { page: 'home', data: null } };
        case 'NAVIGATE':
            return { ...state, currentView: action.payload };
        case 'UPDATE_ORDER_STATUS': {
            const { orderId, newStatus, resi, logistic } = action.payload;
            return {
                ...state,
                orders: state.orders.map(o => 
                    o.id.toString() === orderId.toString()
                    ? { ...o, status: newStatus, tracking_number: resi ?? o.tracking_number, logistic: logistic ?? o.logistic } 
                    : o
                ),
            };
        }
        case 'SET_SEARCH_QUERY':
            return { ...state, searchQuery: action.payload };
        case 'SET_FILTERS':
            return { ...state, filters: action.payload, visibleProductsCount: 12 };
        case 'RESET_FILTERS':
            return { ...state, filters: { minPrice: '', maxPrice: '', location: '', rating: 0, category: '', sortBy: 'terbaru' }, visibleProductsCount: 12 };
        case 'SET_VISIBLE_PRODUCTS_COUNT':
            return { ...state, visibleProductsCount: action.payload };
        case 'ADD_TO_CART': {
            const { product, quantity, variant } = action.payload;
            const cartItemId = variant ? `${product.id}-${variant.id}` : `${product.id}`;
            const existingItem = state.cart.find(item => item.cartItemId === cartItemId);
            if (existingItem) {
                return {
                    ...state,
                    cart: state.cart.map(item =>
                        item.cartItemId === cartItemId ? { ...item, quantity: item.quantity + quantity } : item
                    ),
                };
            }
            const newItem = {
                ...product,
                cartItemId: cartItemId,
                quantity: quantity,
                price: variant ? variant.price : product.price,
                name: variant ? `${product.name} - ${variant.name}` : product.name,
                stock: variant ? variant.stock : product.stock,
            };
            return { ...state, cart: [...state.cart, newItem] };
        }
        case 'REMOVE_FROM_CART':
            return { ...state, cart: state.cart.filter(item => item.cartItemId !== action.payload) };
        case 'OPEN_MODAL':
            return { ...state, [action.payload.name]: true };
        case 'CLOSE_MODAL':
            return { ...state, [action.payload.name]: false };
        case 'ADD_NOTIFICATION':
            return { ...state, notifications: [action.payload, ...state.notifications] };
        case 'MARK_NOTIF_AS_READ':
            return {
                ...state,
                notifications: state.notifications.map(n => n.id === action.payload ? { ...n, read: true } : n),
            };
        case 'SET_CHECKOUT_TOTAL':
            return { ...state, checkoutTotal: action.payload };
        case 'FINALIZE_ORDER': {
            return {
                ...state,
                cart: [],
                isPaymentModalOpen: false,
            };
        }
        case 'UPGRADE_TO_SELLER': {
            const { newSellerData } = action.payload;
            const updatedUser = { ...state.user, role: 'seller' };
            const newSellers = [...state.sellers, newSellerData];

            return {
                ...state,
                user: updatedUser,
                sellers: newSellers,
                isStoreRegisterModalOpen: false,
                currentView: { page: 'sellerDashboard', data: null },
            };
        }
        case 'ADD_REVIEW': {
            const { productId, review } = action.payload;
            return {
                ...state,
                products: state.products.map(p =>
                    p.id === productId ? { ...p, reviews: [...(p.reviews || []), { ...review, id: Date.now() }] } : p
                ),
            };
        }
        case 'TOGGLE_WISHLIST': {
            const productId = action.payload;
            const isInWishlist = state.wishlist.includes(productId);
            const newWishlist = isInWishlist
                ? state.wishlist.filter(id => id !== productId)
                : [...state.wishlist, productId];
            return { ...state, wishlist: newWishlist };
        }
        case 'SET_MESSAGE_MODAL':
            return { ...state, messageModal: action.payload };
        case 'SET_CONFIRM_MODAL':
            return { ...state, confirmModal: action.payload };
        case 'DELETE_USER':
            return { ...state, users: state.users.filter(u => u.id !== action.payload) };
        case 'SET_PENDING_EMAIL':
            return { ...state, pendingUserEmail: action.payload };
        case 'UPDATE_USER_PROFILE': {
            const updatedProfile = action.payload;
            const updatedUser = { ...state.user, ...updatedProfile };
            const updatedUsersList = state.users.map(u => u.id === updatedUser.id ? updatedUser : u);
            return {
                ...state,
                user: updatedUser,
                users: updatedUsersList
            };
        }
        case 'ADD_USER': {
            const newUser = action.payload;
            if (!state.users.some(u => u.email === newUser.email)) {
                return { ...state, users: [...state.users, newUser] };
            }
            return state;
        }
        default:
            return state;
    }
};

const storedState = loadState();

const initialState = {
    user: storedState?.user || null,
    cart: storedState?.cart || [],
    wishlist: storedState?.wishlist || [],
    isLoading: true,
    currentView: { page: 'home', data: null },
    searchQuery: '',
    products: [],
    sellers: [],
    orders: [],
    users: [],
    filters: { minPrice: '', maxPrice: '', location: '', rating: 0, category: '', sortBy: 'terbaru' },
    notifications: [],
    isSuperAdmin: false,
    visibleProductsCount: 12,
    checkoutTotal: 0,
    isLoginModalOpen: false,
    isRegisterModalOpen: false,
    isMulaiJualanModalOpen: false,
    isStoreRegisterModalOpen: false,
    isResellerRegisterModalOpen: false,
    isAffiliateRegisterModalOpen: false,
    isCartModalOpen: false,
    isTrackOrderModalOpen: false,
    isCheckoutModalOpen: false,
    isPaymentModalOpen: false,
    isOtpModalOpen: false,
    pendingUserEmail: null,
    messageModal: { isOpen: false, title: '', message: '' },
    confirmModal: { isOpen: false, title: '', message: '', onConfirm: () => {} },
};

export default function App() {
    const [state, dispatch] = useReducer(appReducer, initialState);

    const openMessageModal = (title, message) => {
        dispatch({ type: 'SET_MESSAGE_MODAL', payload: { isOpen: true, title, message } });
    };
    
    const closeMessageModal = () => {
        dispatch({ type: 'SET_MESSAGE_MODAL', payload: { isOpen: false, title: '', message: '' } });
    };

    const fetchAllData = async () => {
        try {
            const timestamp = new Date().getTime();
            const productsPromise = fetch(`https://newdev.semi.biz.id/api/get_products.php?t=${timestamp}`).then(res => res.json());
            const sellersPromise = fetch(`https://newdev.semi.biz.id/api/get_sellers.php?t=${timestamp}`).then(res => res.json());
            const [productsData, sellersData] = await Promise.all([productsPromise, sellersPromise]);
            
            dispatch({
                type: 'SET_INITIAL_DATA',
                payload: {
                    products: Array.isArray(productsData) ? productsData : [],
                    sellers: Array.isArray(sellersData) ? sellersData : [],
                }
            });
        } catch (error) {
            console.error("Gagal mengambil data dari server:", error);
            openMessageModal("Error Koneksi", "Gagal memuat data dari server. Silakan coba lagi nanti.");
        }
    };

    useEffect(() => {
        fetchAllData();
    }, []);
    
    useEffect(() => {
        if (state.user) saveState(state);
    }, [state.user, state.cart, state.wishlist]);
    
    const {
        isLoading, user, currentView, cart, searchQuery, products, sellers, orders, users, filters,
        notifications, isSuperAdmin, visibleProductsCount, checkoutTotal, wishlist,
        isLoginModalOpen, isRegisterModalOpen, isMulaiJualanModalOpen, isStoreRegisterModalOpen,
        isResellerRegisterModalOpen, isAffiliateRegisterModalOpen, isCartModalOpen, isTrackOrderModalOpen,
        isCheckoutModalOpen, isPaymentModalOpen, isOtpModalOpen, pendingUserEmail, messageModal, confirmModal
    } = state;

    useEffect(() => {
        window.scrollTo(0, 0);
    }, [currentView]);
    
    useEffect(() => {
        dispatch({ type: 'SET_VISIBLE_PRODUCTS_COUNT', payload: 12 });
    }, [filters, searchQuery]);

    const getSellerName = (sellerId) => sellers.find(s => s.id == sellerId)?.name || 'Penjual Tidak Dikenal';
    
    const getSellerLocation = (sellerId) => {
        const seller = sellers.find(s => s.id == sellerId);
        if (!seller) return 'Indonesia';
        return `${seller.province}, ${seller.district}`;
    };

    const processedProducts = useMemo(() => {
        return products.map(product => ({
            ...product,
            sellerName: getSellerName(product.user_id),
            sellerLocation: getSellerLocation(product.user_id)
        }));
    }, [products, sellers]);

    const filteredProducts = useMemo(() => {
        let prods = processedProducts;

        if (filters) {
            prods = prods.filter(product => {
                const searchMatch = product.name.toLowerCase().includes(searchQuery.toLowerCase()) || product.sellerName.toLowerCase().includes(searchQuery.toLowerCase());
                const minPriceMatch = filters.minPrice ? product.price >= parseFloat(filters.minPrice) : true;
                const maxPriceMatch = filters.maxPrice ? product.price <= parseFloat(filters.maxPrice) : true;
                const categoryMatch = filters.category ? product.category.toLowerCase().includes(filters.category.toLowerCase()) : true;
                return searchMatch && minPriceMatch && maxPriceMatch && categoryMatch;
            });

            switch (filters.sortBy) {
                case 'terlaris':
                    prods.sort((a, b) => (b.sold || 0) - (a.sold || 0));
                    break;
                case 'termurah':
                    prods.sort((a, b) => a.price - b.price);
                    break;
                case 'termahal':
                    prods.sort((a, b) => b.price - a.price);
                    break;
                case 'terbaru':
                default:
                    prods.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));
                    break;
            }
        }

        return prods;
    }, [processedProducts, searchQuery, filters]);

    const openConfirmModal = (title, message, onConfirm) => {
        dispatch({ type: 'SET_CONFIRM_MODAL', payload: { isOpen: true, title, message, onConfirm } });
    };
    
    const closeConfirmModal = () => {
        dispatch({ type: 'SET_CONFIRM_MODAL', payload: { isOpen: false, title: '', message: '', onConfirm: () => {} } });
    };

    const requireLogin = (action) => {
        if (!user) {
            dispatch({ type: 'OPEN_MODAL', payload: { name: 'isLoginModalOpen' } });
            return false;
        }
        action();
        return true;
    };

    const handleLoginSuccess = async (userFromDb) => {
        dispatch({ type: 'SET_LOADING', payload: true });
        dispatch({ type: 'SET_USER', payload: userFromDb });
        dispatch({ type: 'ADD_NOTIFICATION', payload: { id: Date.now(), text: `Selamat datang kembali, ${userFromDb.displayName}!`, read: false } });
        await fetchAllData();
        dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isLoginModalOpen' } });
        dispatch({ type: 'SET_LOADING', payload: false });
    };
    
    const handleRegisterSuccess = (newUser) => {
        dispatch({ type: 'SET_USER', payload: newUser });
        dispatch({ type: 'ADD_USER', payload: newUser });
        dispatch({ type: 'ADD_NOTIFICATION', payload: { id: Date.now(), text: `Selamat bergabung, ${newUser.displayName}! Akun Anda berhasil dibuat.`, read: false } });
        dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isRegisterModalOpen' } });
    };

    const handleLogout = () => {
        dispatch({ type: 'LOGOUT' });
    };

    const addToCart = (product, quantity = 1, variant = null) => {
        if (!requireLogin(() => {})) return;
        dispatch({ type: 'ADD_TO_CART', payload: { product, quantity, variant } });
        const itemName = variant ? `${product.name} - ${variant.name}` : product.name;
        openMessageModal('Berhasil', `${itemName} ditambahkan ke keranjang.`);
    };
    
    const removeFromCart = (cartItemId) => {
        dispatch({ type: 'REMOVE_FROM_CART', payload: cartItemId });
    };

    const handleBuyNow = (product, quantity = 1, variant = null) => {
        if (!requireLogin(() => {})) return;
        addToCart(product, quantity, variant);
        dispatch({ type: 'OPEN_MODAL', payload: { name: 'isCartModalOpen' } });
    };
    
    const handleAddReview = (productId, review) => {
        dispatch({ type: 'ADD_REVIEW', payload: { productId, review } });
        openMessageModal('Berhasil', 'Ulasan Anda berhasil ditambahkan!');
    };

    const handleCheckout = () => {
        dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isCartModalOpen' } });
        dispatch({ type: 'OPEN_MODAL', payload: { name: 'isCheckoutModalOpen' } });
    };
    
    const onProceedToPayment = (total) => {
        dispatch({ type: 'SET_CHECKOUT_TOTAL', payload: total });
        dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isCheckoutModalOpen' } });
        dispatch({ type: 'OPEN_MODAL', payload: { name: 'isPaymentModalOpen' } });
    };

    const onFinalizeOrder = async (total, method) => {
        if (!user || cart.length === 0) {
            openMessageModal('Error', 'Keranjang kosong atau Anda tidak login.');
            return;
        }

        try {
            const response = await fetch('https://newdev.semi.biz.id/api/create_order.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    userId: user.id,
                    cartItems: cart,
                    paymentMethod: method,
                    totalAmount: total
                })
            });

            const result = await response.json();

            if (response.ok && result.status === 'success') {
                openMessageModal('Pesanan Berhasil', 'Pesanan Anda telah berhasil dibuat!');
                dispatch({ type: 'FINALIZE_ORDER' });
                fetchAllData();
            } else {
                openMessageModal('Gagal', result.message || 'Gagal membuat pesanan.');
            }
        } catch (error) {
            openMessageModal('Error Koneksi', 'Gagal terhubung ke server untuk membuat pesanan.');
        }
    };

    const handleOpenStoreClick = () => {
        if (!requireLogin(() => {})) return;
        const userIsAlreadySeller = sellers.some(seller => seller.id == user.id);
        if (userIsAlreadySeller || (user?.role && user.role !== 'customer')) {
            dispatch({ type: 'NAVIGATE', payload: { page: 'sellerDashboard', data: null } });
        } else {
            dispatch({ type: 'OPEN_MODAL', payload: { name: 'isMulaiJualanModalOpen' } });
        }
    };
    
    const handleSelectRole = (role) => {
        dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isMulaiJualanModalOpen' } });
        if (role === 'seller') {
            if (user && user.role === 'seller') {
                dispatch({ type: 'NAVIGATE', payload: { page: 'sellerDashboard', data: null } });
            } else {
                dispatch({ type: 'OPEN_MODAL', payload: { name: 'isStoreRegisterModalOpen' } });
            }
        } 
        else if (role === 'reseller') {
            dispatch({ type: 'OPEN_MODAL', payload: { name: 'isResellerRegisterModalOpen' } });
        } 
        else if (role === 'affiliate') {
            dispatch({ type: 'OPEN_MODAL', payload: { name: 'isAffiliateRegisterModalOpen' } });
        }
    };
    
    const handleRoleRegistrationSuccess = async (role, data) => {
        if (!user) return;
        if (role === 'seller') {
            try {
                const locationString = `${data.provinsi || ''}, ${data.kabupaten || ''}, ${data.kecamatan || ''}, ${data.kelurahan || ''}`;
                const response = await fetch('https://newdev.semi.biz.id/api/register_store.php', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                        userId: user.id,
                        storeName: data.storeName,
                        location: locationString,
                        bannerUrl: `https://placehold.co/1200x300/a16207/ffffff?text=${data.storeName.replace(/\s/g, '+')}`
                    }),
                });
                const result = await response.json();
                if (response.ok) {
                    const newSellerData = {
                        id: user.id,
                        name: data.storeName,
                        location: locationString,
                    };
                    dispatch({ type: 'UPGRADE_TO_SELLER', payload: { newSellerData } });
                    openMessageModal('Berhasil', result.message);
                } else {
                    openMessageModal('Gagal', result.message);
                }
            } catch (error) {
                openMessageModal('Error', 'Tidak dapat mendaftarkan toko.');
            }
        }
    };
    
    const handleUpdateUserProfile = async (updatedData) => {
        if (!user) return;
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/update_profile.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ userId: user.id, ...updatedData }),
            });
            const result = await response.json();
            if (response.ok) {
                dispatch({ type: 'UPDATE_USER_PROFILE', payload: updatedData });
                openMessageModal('Berhasil', result.message);
            } else {
                openMessageModal('Gagal', result.message || 'Gagal memperbarui profil.');
            }
        } catch (error) {
            openMessageModal('Error', 'Tidak dapat terhubung ke server untuk memperbarui profil.');
        }
    };

    const handleSellerSaveProduct = async (productData) => {
        if (!user || !user.id) {
            openMessageModal('Error', 'Anda harus login untuk mengelola produk.');
            return;
        }
        const action = productData.id ? 'edit' : 'add';
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/manage_product.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ 
                    action: action,
                    userId: user.id, 
                    ...productData 
                }),
            });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                openMessageModal('Berhasil', result.message);
                fetchAllData(); 
            } else {
                openMessageModal('Gagal', result.message || 'Terjadi kesalahan saat menyimpan produk.');
            }
        } catch (error) {
            openMessageModal('Error Koneksi', 'Tidak dapat terhubung ke server untuk menyimpan produk.');
        }
    };

    const handleSellerDeleteProduct = async (productId) => {
        if (!user || !user.id) {
            openMessageModal('Error', 'Anda harus login untuk menghapus produk.');
            return;
        }
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/manage_product.php', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ action: 'delete', userId: user.id, productId: productId }),
            });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                openMessageModal('Berhasil', result.message);
                fetchAllData();
            } else {
                openMessageModal('Gagal', result.message || 'Gagal menghapus produk.');
            }
        } catch (error) {
            openMessageModal('Error Koneksi', 'Tidak dapat terhubung ke server untuk menghapus produk.');
        }
    };

    const handleSellerUpdateOrder = async (orderId, newStatus, trackingNumber, logistic) => {
        if (!user) return openMessageModal('Error', 'Sesi Anda telah berakhir, silakan login kembali.');
        try {
            const response = await fetch('https://newdev.semi.biz.id/api/update_order_status.php', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ userId: user.id, orderId: orderId, newStatus: newStatus, trackingNumber: trackingNumber || null, logistic: logistic || null }) });
            const result = await response.json();
            if (response.ok && result.status === 'success') {
                openMessageModal('Berhasil', result.message);
            } else {
                openMessageModal('Gagal', result.message || 'Gagal memperbarui status pesanan.');
            }
        } catch (error) {
            openMessageModal('Error Koneksi', 'Gagal terhubung ke server untuk memperbarui pesanan.');
        }
    };

    const handleAdminLogin = (email, password) => {
        if (email === 'admin@semi.com' && password === 'admin123') {
            const adminUser = { id: 0, name: 'Super Admin', email, role: 'superadmin', displayName: 'Super Admin' };
            dispatch({ type: 'SET_USER', payload: adminUser });
            dispatch({ type: 'NAVIGATE', payload: { page: 'superAdminDashboard', data: null } });
        } else {
            openMessageModal('Login Gagal', 'Email atau Password Admin Salah!');
        }
    };
    
    const handleAdminDeleteUser = (userId) => {
        dispatch({ type: 'DELETE_USER', payload: userId });
        openMessageModal('Berhasil', 'Pengguna berhasil dihapus.');
    };

    const handleFilterChange = (updater) => {
        const newFilters = typeof updater === 'function' ? updater(filters) : updater;
        dispatch({ type: 'SET_FILTERS', payload: newFilters });
    };

    const mainContentProps = {
        products: filteredProducts.slice(0, visibleProductsCount),
        allProducts: filteredProducts,
        sellers,
        onNavigate: (page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } }),
        searchQuery,
        filters,
        onFilterChange: handleFilterChange,
        onResetFilters: () => dispatch({ type: 'RESET_FILTERS' }),
        addToCart,
        handleBuyNow,
        onOpenStoreClick: handleOpenStoreClick,
        visibleProductsCount,
        setVisibleProductsCount: (count) => dispatch({ type: 'SET_VISIBLE_PRODUCTS_COUNT', payload: count }),
        wishlist,
        onToggleWishlist: (productId) => {
            if (!user) {
                openMessageModal('Login Dibutuhkan', 'Anda harus masuk untuk menambahkan produk ke wishlist.');
                return;
            }
            dispatch({ type: 'TOGGLE_WISHLIST', payload: productId });
        },
    };
    
    const renderPage = () => {
        switch (currentView.page) {
            case 'superAdminLogin': return <SuperAdminLogin onAdminLogin={handleAdminLogin} />;
            case 'superAdminDashboard': return <SuperAdminDashboard openMessageModal={openMessageModal} onLogout={handleLogout} />;
            case 'productDetail': return <ProductDetailPage product={currentView.data} onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} addToCart={addToCart} handleBuyNow={handleBuyNow} onAddReview={handleAddReview} user={user} sellers={sellers} openMessageModal={openMessageModal} wishlist={wishlist} onToggleWishlist={(id) => dispatch({ type: 'TOGGLE_WISHLIST', payload: id })} />;
            case 'storePage': return <StorePage seller={currentView.data} products={products.filter(p => p.user_id == currentView.data.id)} onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} sellers={sellers} addToCart={addToCart} handleBuyNow={handleBuyNow} />;
            case 'userProfile': return <UserProfilePage user={user} onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} onUpdateUserProfile={handleUpdateUserProfile} wishlist={wishlist} allProducts={products} onToggleWishlist={(id) => dispatch({ type: 'TOGGLE_WISHLIST', payload: id })} orders={orders} openMessageModal={openMessageModal} allSellers={sellers} />;
            case 'sellerDashboard': 
                if (!user) return <LoadingScreen />;
                return <SellerDashboard user={user} onSaveProduct={handleSellerSaveProduct} onDeleteProduct={(id) => openConfirmModal('Hapus Produk', 'Apakah Anda yakin?', () => handleSellerDeleteProduct(id))} onUpdateOrder={handleSellerUpdateOrder} openMessageModal={openMessageModal} />;
            case 'resellerDashboard': return <ResellerDashboard user={user} openMessageModal={openMessageModal} />;
            case 'affiliateDashboard': return <AffiliateDashboard user={user} openMessageModal={openMessageModal} />;
            case 'bantuan': return <BantuanPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'blog': return <BlogPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'cara-belanja': return <CaraBelanjaPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'tentang-kami': return <TentangKamiPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'karir': return <KarirPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'pembayaran': return <PembayaranPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'lacak-pesanan': return <LacakPesananPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'mulai-berjualan': return <MulaiBerjualanPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'pusat-edukasi': return <PusatEdukasiPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'tips-trik': return <TipsTrikPage onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'liveStream': return <LiveStreamPlayer onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />;
            case 'categoryPage': return <CategoryPage categoryName={currentView.data.categoryName} allProducts={processedProducts} sellers={sellers} onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} addToCart={addToCart} handleBuyNow={handleBuyNow} wishlist={wishlist} onToggleWishlist={(id) => dispatch({ type: 'TOGGLE_WISHLIST', payload: id })} />;
            default: return <MainContent {...mainContentProps} />;
        }
    };
    
    if (isLoading) return <LoadingScreen />;
    
    if (currentView.page === 'superAdminLogin' || currentView.page === 'superAdminDashboard') {
        return renderPage();
    }
    
    return (
        <div className="bg-slate-50 text-slate-800 flex flex-col min-h-screen">
            <Header 
                user={user} 
                onLoginClick={() => dispatch({ type: 'OPEN_MODAL', payload: { name: 'isLoginModalOpen' } })}
                onRegisterClick={() => dispatch({ type: 'OPEN_MODAL', payload: { name: 'isRegisterModalOpen' } })}
                onLogoutClick={handleLogout}
                onCartClick={() => requireLogin(() => dispatch({ type: 'OPEN_MODAL', payload: { name: 'isCartModalOpen' } }))}
                onTrackOrderClick={() => dispatch({ type: 'OPEN_MODAL', payload: { name: 'isTrackOrderModalOpen' } })}
                cartItemCount={cart.length}
                onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })}
                searchQuery={searchQuery}
                onSearch={(query) => dispatch({ type: 'SET_SEARCH_QUERY', payload: query })}
                onOpenStoreClick={handleOpenStoreClick}
                notifications={notifications}
                setNotifications={(newNotifs) => dispatch({ type: 'SET_NOTIFICATIONS', payload: newNotifs })}
                isSuperAdmin={isSuperAdmin}
            />
            <main className="flex-grow">
                {renderPage()}
            </main>
            
            <Footer onNavigate={(page, data) => dispatch({ type: 'NAVIGATE', payload: { page, data } })} />
            <LiveChatWidget />

            <LoginModal isOpen={isLoginModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isLoginModalOpen' } })} onLoginSuccess={handleLoginSuccess} onSwitchToRegister={() => { dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isLoginModalOpen' } }); dispatch({ type: 'OPEN_MODAL', payload: { name: 'isRegisterModalOpen' } }); }} openMessageModal={openMessageModal} />
            <RegisterModal isOpen={isRegisterModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isRegisterModalOpen' } })} onRegisterSuccess={handleRegisterSuccess} onSwitchToLogin={() => { dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isRegisterModalOpen' } }); dispatch({ type: 'OPEN_MODAL', payload: { name: 'isLoginModalOpen' } }); }} openMessageModal={openMessageModal} />
            <MulaiJualanModal isOpen={isMulaiJualanModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isMulaiJualanModalOpen' } })} onSelectRole={handleSelectRole} user={user} />
            <StoreRegisterModal isOpen={isStoreRegisterModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isStoreRegisterModalOpen' } })} onRegistrationSuccess={(data) => handleRoleRegistrationSuccess('seller', data)} openMessageModal={openMessageModal} />
            <ResellerRegisterModal isOpen={isResellerRegisterModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isResellerRegisterModalOpen' } })} onRegistrationSuccess={(data) => handleRoleRegistrationSuccess('reseller', data)} openMessageModal={openMessageModal} />
            <AffiliateRegisterModal isOpen={isAffiliateRegisterModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isAffiliateRegisterModalOpen' } })} onRegistrationSuccess={(data) => handleRoleRegistrationSuccess('affiliate', data)} openMessageModal={openMessageModal} />
            <TrackOrderModal isOpen={isTrackOrderModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isTrackOrderModalOpen' } })} orders={orders.filter(o => o.customer === (user && user.name))} openMessageModal={openMessageModal} />
            <CartModal isOpen={isCartModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isCartModalOpen' } })} cartItems={cart} onRemoveItem={removeFromCart} onCheckout={handleCheckout} />
            <CheckoutModal isOpen={isCheckoutModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isCheckoutModalOpen' } })} cartItems={cart} user={user} onProceedToPayment={onProceedToPayment} />
            <PaymentModal isOpen={isPaymentModalOpen} onClose={() => dispatch({ type: 'CLOSE_MODAL', payload: { name: 'isPaymentModalOpen' } })} totalAmount={checkoutTotal} onFinalizeOrder={onFinalizeOrder} openMessageModal={openMessageModal} cartItems={cart} user={user} />
            <MessageModal isOpen={messageModal.isOpen} onClose={closeMessageModal} title={messageModal.title} message={messageModal.message} />
            <ConfirmationModal isOpen={confirmModal.isOpen} onClose={closeConfirmModal} onConfirm={() => { confirmModal.onConfirm(); closeConfirmModal(); }} title={confirmModal.title} message={confirmModal.message} />
        </div>
    );
}

