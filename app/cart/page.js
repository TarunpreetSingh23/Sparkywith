'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Trash2, ShoppingBag, ArrowRight, Tag, ShieldCheck, CreditCard } from 'lucide-react';
import toast from 'react-hot-toast';

export default function CartPage() {
  const [cartItems, setCartItems] = useState([]);
  const [coupon, setCoupon] = useState('');
  const [discount, setDiscount] = useState(0);

  // 🔐 JWT user
  const [user, setUser] = useState(null);

  const router = useRouter();

  const DELIVERY_CHARGE = 40;
  const TAX_RATE = 0.18;

  /* ================= AUTH CHECK (JWT) ================= */
  useEffect(() => {
    fetch('/api/me')
      .then(res => res.json())
      .then(data => {
        if (data?.user) setUser(data.user);
        else setUser(null);
      })
      .catch(() => setUser(null));
  }, []);

  /* ================= CART LOAD ================= */
  useEffect(() => {
    const saved = localStorage.getItem('cart');
    if (saved) setCartItems(JSON.parse(saved));

    const savedCoupon = localStorage.getItem('coupon');
    if (savedCoupon) {
      setCoupon(savedCoupon);
      setDiscount(0.1);
    }
  }, []);

  /* ================= CHECKOUT ================= */
  const handleCheckout = () => {
    if (!user) {
      toast.error("Please login to proceed", {
        style: {
          background: "#030712",
          color: "#fff",
          border: "1px solid #1e2937",
        },
      });
      router.push("/login");
      return;
    }

    router.push("/checkout");
  };

  /* ================= REMOVE ITEM ================= */
  const removeItem = (index) => {
    const newCart = [...cartItems];
    newCart.splice(index, 1);
    setCartItems(newCart);
    localStorage.setItem('cart', JSON.stringify(newCart));
    if (newCart.length === 0) localStorage.removeItem('coupon');
    toast.success("Item removed");
  };

  /* ================= COUPON ================= */
  const applyCoupon = () => {
    if (coupon.trim().toUpperCase() === 'SAVE10') {
      setDiscount(0.1);
      localStorage.setItem('coupon', 'SAVE10');
      toast.success("SAVE10 Applied! 10% Off", { icon: '🎉' });
    } else {
      setDiscount(0);
      localStorage.removeItem('coupon');
      toast.error("Invalid Coupon Code");
    }
  };

  /* ================= TOTALS ================= */
  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const tax = subtotal * TAX_RATE;
  const total = subtotal + tax + DELIVERY_CHARGE - (subtotal * discount);

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 selection:bg-blue-500/30 pt-[100px] pb-24 px-4 md:px-12 lg:px-24 relative overflow-hidden">
      {/* 🌌 Background Ambient Glow */}
      <div className="absolute top-0 right-0 w-[400px] h-[400px] bg-blue-600/5 rounded-full blur-[120px] pointer-events-none" />
      <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-indigo-600/5 rounded-full blur-[120px] pointer-events-none" />

      <div className="max-w-7xl mx-auto">
        <header className="mb-12">
          <h1 className="text-4xl md:text-5xl font-black tracking-tighter flex items-center gap-4">
            <ShoppingBag className="text-blue-500" size={40} />
            Your Selection
          </h1>
          <p className="text-gray-500 mt-2 font-medium">
            Review your services before we confirm the pro.
          </p>
        </header>

        {cartItems.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-24 bg-gray-900/20 border border-white/5 rounded-[40px] backdrop-blur-md"
          >
            <div className="w-20 h-20 bg-gray-800 rounded-full flex items-center justify-center mx-auto mb-6">
              <ShoppingBag className="text-gray-600" size={32} />
            </div>
            <h2 className="text-2xl font-bold mb-2">Cart is empty</h2>
            <p className="text-gray-500 mb-8">
              Looks like you haven't added any services yet.
            </p>
            <Link
              href="/"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-black font-black uppercase tracking-widest text-xs rounded-full hover:scale-105 transition-transform"
            >
              Start Booking <ArrowRight size={16} />
            </Link>
          </motion.div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
            {/* 🛒 Left: Cart Items */}
            <div className="lg:col-span-2 space-y-4">
              <AnimatePresence>
                {cartItems.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    className="flex flex-col sm:flex-row items-center bg-[#111827]/40 backdrop-blur-3xl border border-white/5 p-4 rounded-[32px] group transition-all hover:border-blue-500/20"
                  >
                    <div className="relative w-full sm:w-32 h-32 overflow-hidden rounded-2xl mb-4 sm:mb-0">
                      <img
                        src={item.image || '/placeholder.png'}
                        alt={item.name}
                        className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
                      />
                    </div>

                    <div className="flex-1 px-0 sm:px-6 text-center sm:text-left">
                      <span className="text-[10px] font-black uppercase tracking-[0.2em] text-blue-400">
                        Premium Service
                      </span>
                      <h3 className="text-xl font-bold text-white tracking-tight">
                        {item.name}
                      </h3>
                      <p className="text-gray-500 text-sm mt-1">
                        Expert handling guaranteed
                      </p>
                      <p className="text-xl font-black text-white mt-2 italic">
                        ₹{item.price.toFixed(0)}
                      </p>
                    </div>

                    <button
                      className="p-4 text-gray-500 hover:text-red-500"
                      onClick={() => removeItem(index)}
                    >
                      <Trash2 size={20} />
                    </button>
                  </motion.div>
                ))}
              </AnimatePresence>
            </div>

            {/* 🧾 Right: Summary */}
            <div className="lg:col-span-1">
              <motion.div
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-white rounded-[40px] p-8 text-black shadow-2xl sticky top-[100px]"
              >
                <h2 className="text-2xl font-black uppercase tracking-tighter mb-8 flex items-center gap-2">
                  <CreditCard size={24} /> Billing
                </h2>

                <div className="space-y-4 mb-8">
                  <div className="flex justify-between text-sm font-bold text-gray-500 uppercase tracking-widest">
                    <span>Subtotal</span>
                    <span>₹{subtotal.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-gray-500 uppercase tracking-widest">
                    <span>Taxes & Fee</span>
                    <span>₹{tax.toFixed(0)}</span>
                  </div>
                  <div className="flex justify-between text-sm font-bold text-gray-500 uppercase tracking-widest">
                    <span>Conv. Fee</span>
                    <span>₹{DELIVERY_CHARGE}</span>
                  </div>

                  {discount > 0 && (
                    <div className="flex justify-between text-sm font-black text-emerald-600 uppercase tracking-widest bg-emerald-50 p-2 rounded-lg">
                      <span>Promo Applied</span>
                      <span>− ₹{(subtotal * discount).toFixed(0)}</span>
                    </div>
                  )}

                  <div className="flex justify-between items-center pt-4 border-t">
                    <span className="text-xs font-black uppercase tracking-widest text-gray-400">
                      Grand Total
                    </span>
                    <span className="text-4xl font-black tracking-tighter italic">
                      ₹{total.toFixed(0)}
                    </span>
                  </div>
                </div>

                {/* Coupon */}
                <div className="flex gap-2 mb-8 p-2 bg-gray-50 rounded-2xl border">
                  <input
                    type="text"
                    placeholder="Coupon Code"
                    className="flex-1 bg-transparent px-3 py-2 text-sm font-bold uppercase tracking-widest outline-none"
                    value={coupon}
                    onChange={(e) => setCoupon(e.target.value)}
                  />
                  <button
                    onClick={applyCoupon}
                    className="bg-black text-white px-4 py-2 rounded-xl text-[10px] font-black uppercase tracking-widest hover:bg-blue-600"
                  >
                    Apply
                  </button>
                </div>

                <button
                  onClick={handleCheckout}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white py-5 rounded-[24px] font-black uppercase tracking-[0.2em] text-xs shadow-xl active:scale-95 transition-all"
                >
                  Confirm & Reserve <ArrowRight size={18} />
                </button>

                <div className="mt-6 flex items-center justify-center gap-3 py-3 border-t">
                  <ShieldCheck className="text-emerald-500" size={16} />
                  <span className="text-[10px] font-black text-gray-400 uppercase tracking-widest">
                    100% Safe Checkout
                  </span>
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
