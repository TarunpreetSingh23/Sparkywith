"use client";
import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import { FaStar } from "react-icons/fa";
import toast from "react-hot-toast";
import { CheckCircle, X, ShoppingCart, ArrowLeft, ShieldCheck, Sparkles, Clock, Star, Zap } from "lucide-react";

// --- Classy Page Loader ---
function PageLoader() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#030712] z-[100]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative flex flex-col items-center">
        <Image src="/images/LOGO (2).jpg" alt="Logo" width={180} height={60} className="mb-10 rounded-2xl shadow-2xl" />
        <div className="w-56 h-[2px] bg-gray-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "circIn" }}
            className="h-full w-full bg-gradient-to-r from-transparent via-blue-500 to-transparent"
          />
        </div>
      </motion.div>
    </div>
  );
}

export default function ServiceDetailPage() {
  const { serviceName } = useParams();
  const router = useRouter();
  const { scrollY } = useScroll();

  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);

  // Parallax effects for that "Real App" feel
  const headerOpacity = useTransform(scrollY, [0, 100], [0, 1]);
  const heroScale = useTransform(scrollY, [0, 300], [1, 1.1]);
  const heroY = useTransform(scrollY, [0, 300], [0, 50]);

  const normalize = (str) => str?.toLowerCase().replace(/[\s-]+/g, "") || "";

  const addToCart = (newItem) => {
    let existingCart = JSON.parse(localStorage.getItem("cart")) || [];
    existingCart.push(newItem);
    localStorage.setItem("cart", JSON.stringify(existingCart));
    
    toast.success("Successfully added to your session", {
      style: { background: "#030712", color: "#fff", borderRadius: '16px', border: '1px solid #1e2937', fontSize: '14px' },
    });
    router.push("/checkout");
  };

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services"); 
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.services || [];
        setServices(list);
        const decodedName = decodeURIComponent(serviceName || "").trim();
        const found = list.find((s) => normalize(s.title).includes(normalize(decodedName)));
        setSelected(found);
      } catch (err) { console.error(err); } 
      finally { setTimeout(() => setLoading(false), 800); }
    };
    fetchServices();
  }, [serviceName]);

  if (loading) return <PageLoader />;
  if (!selected) return <div className="bg-[#030712] h-screen" />;

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 selection:bg-blue-500/30">
      
      {/* Smart Sticky Header */}
      <motion.nav 
        style={{ opacity: headerOpacity }}
        className="fixed top-0 left-0 right-0 z-[60] px-6 py-4 bg-gray-950/80 backdrop-blur-2xl border-b border-white/5 flex justify-between items-center"
      >
        <button onClick={() => router.back()} className="p-2 hover:bg-white/10 rounded-full transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xs font-black uppercase tracking-[0.2em]">{selected.title}</h1>
        <div className="w-10" />
      </motion.nav>

      {/* Floating Back Button (Visible when header is hidden) */}
      <div className="fixed top-6 left-6 z-[60] md:hidden">
        <button onClick={() => router.back()} className="p-3 bg-black/40 backdrop-blur-xl rounded-full border border-white/10">
          <ArrowLeft size={20} />
        </button>
      </div>

      {/* Hero Parallax Section */}
      <div className="relative w-full h-[60vh] overflow-hidden">
        <motion.div style={{ scale: heroScale, y: heroY }} className="relative w-full h-full">
          <Image src={selected.image || "/images/default.jpg"} alt={selected.title} fill className="object-cover" priority />
          <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/20 to-transparent" />
        </motion.div>
      </div>

      {/* Main Content */}
      <div className="max-w-5xl mx-auto px-5 -mt-32 relative z-10 pb-40">
        
        {/* Information Glass Card */}
        <motion.div 
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: 1, y: 0 }}
          className="bg-[#111827]/40 backdrop-blur-3xl rounded-[40px] border border-white/10 p-8 md:p-12 shadow-[0_22px_70px_4px_rgba(0,0,0,0.56)] mb-10"
        >
          <div className="flex flex-col md:flex-row justify-between items-start gap-8 mb-12">
            <div className="space-y-4">
              <motion.div initial={{ x: -20 }} animate={{ x: 0 }} className="flex gap-2">
                <span className="bg-blue-600 px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck size={10} /> Pro Partner
                </span>
                <span className="bg-gray-800/80 backdrop-blur-md px-3 py-1 rounded-full text-[9px] font-black uppercase tracking-widest border border-white/5">
                  Instant Booking
                </span>
              </motion.div>
              <h1 className="text-4xl md:text-6xl font-bold tracking-tighter leading-none">{selected.title}</h1>
              <div className="flex items-center gap-4">
                <div className="flex gap-1 text-blue-500">
                  {[...Array(5)].map((_, i) => <Star key={i} size={14} fill="currentColor" />)}
                </div>
                <span className="text-gray-400 text-xs font-bold uppercase tracking-widest">
                  {selected.reviews?.length || "1.2k"} Reviews
                </span>
              </div>
            </div>
            <div className="bg-white/5 border border-white/10 p-6 rounded-[32px] text-center min-w-[140px]">
              <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Starting Price</p>
              <p className="text-4xl font-black text-blue-500">₹{selected.price}</p>
            </div>
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-12">
            {[
              { icon: <Clock />, label: "ETA", val: "45 Mins" },
              { icon: <ShieldCheck />, label: "Covered", val: "Warranty" },
              { icon: <Zap />, label: "Express", val: "Service" },
              { icon: <Sparkles />, label: "Quality", val: "Verified" }
            ].map((item, i) => (
              <div key={i} className="bg-white/5 p-4 rounded-3xl border border-white/5 hover:bg-white/10 transition-colors">
                <div className="text-blue-500 mb-2">{item.icon}</div>
                <p className="text-[10px] text-gray-500 font-bold uppercase tracking-tighter">{item.label}</p>
                <p className="text-xs font-black">{item.val}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4 pt-8 border-t border-white/5">
            <h2 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500">The Details</h2>
            <p className="text-gray-400 leading-relaxed font-medium md:text-lg">{selected.description}</p>
          </div>
        </motion.div>

        {/* User Reviews */}
        <section className="mb-16">
          <div className="flex items-center gap-4 mb-8">
            <h2 className="text-xl font-bold uppercase tracking-widest">Voices of Sparky</h2>
            <div className="h-px flex-1 bg-gradient-to-r from-white/10 to-transparent" />
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {[...Array(4)].map((_, i) => (
              <motion.div 
                key={i}
                whileHover={{ scale: 1.02 }}
                className="p-6 rounded-[32px] bg-gray-900/30 border border-white/5 backdrop-blur-md"
              >
                <div className="flex justify-between items-center mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-blue-600/20 border border-blue-500/20" />
                    <span className="text-sm font-bold">Sparky Member</span>
                  </div>
                  <div className="flex text-blue-500"><Star size={12} fill="currentColor" /></div>
                </div>
                <p className="text-gray-400 text-sm font-medium leading-relaxed italic">"Absolutely phenomenal service. The professional arrived on time and the results exceeded my expectations. Will book again!"</p>
              </motion.div>
            ))}
          </div>
        </section>
      </div>

      {/* High-End Booking Dock */}
      <motion.div 
        initial={{ y: 100 }}
        animate={{ y: 0 }}
        className="fixed bottom-0 left-0 right-0 z-50 p-6 md:p-8 bg-gray-950/90 backdrop-blur-3xl border-t border-white/5 shadow-[0_-20px_50px_rgba(0,0,0,0.5)]"
      >
        <div className="max-w-5xl mx-auto flex items-center justify-between gap-10">
          <div className="hidden md:block">
             <p className="text-[10px] text-gray-500 font-black uppercase tracking-widest mb-1">Current Selection</p>
             <p className="text-2xl font-bold">{selected.title}</p>
          </div>
          <motion.button 
            whileTap={{ scale: 0.96 }}
            onClick={() => setShowDrawer(true)}
            className="flex-1 md:max-w-md py-5 rounded-[24px] bg-blue-600 text-white font-black text-sm uppercase tracking-[0.2em] shadow-[0_15px_40px_rgba(37,99,235,0.3)] hover:bg-blue-500 transition-all flex items-center justify-center gap-4"
          >
            <ShoppingCart size={20} /> Reserve for ₹{selected.price}
          </motion.button>
        </div>
      </motion.div>

      {/* Elegant Bottom Drawer */}
      <AnimatePresence>
        {showDrawer && (
          <>
            <motion.div 
              initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
              onClick={() => setShowDrawer(false)}
              className="fixed inset-0 bg-black/90 backdrop-blur-md z-[70]" 
            />
            <motion.div 
              initial={{ y: "100%" }} animate={{ y: 0 }} exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 30, stiffness: 200 }}
              className="fixed bottom-0 left-0 right-0 z-[80] bg-gray-950 rounded-t-[50px] border-t border-white/10 p-10 pt-4 shadow-3xl max-h-[90vh] overflow-y-auto no-scrollbar"
            >
              <div className="w-16 h-1.5 bg-gray-800 rounded-full mx-auto mb-10 mt-2" />
              
              <div className="flex flex-col items-center text-center mb-10">
                <div className="relative w-24 h-24 rounded-[32px] overflow-hidden border border-white/10 mb-6 shadow-2xl">
                  <Image src={selected.image} alt={selected.title} fill className="object-cover" />
                </div>
                <h2 className="text-3xl font-bold tracking-tighter mb-2">Checkout Details</h2>
                <p className="text-gray-500 font-medium">Professional {selected.title} Session</p>
              </div>

              <div className="space-y-4 mb-12">
                {[
                  { label: "Expert Arrival", val: "45 Mins" },
                  { label: "Price Guarantee", val: "No hidden fees" },
                  { label: "Safety Audit", val: "Completed" }
                ].map((item, i) => (
                  <div key={i} className="flex justify-between items-center p-5 bg-white/5 rounded-3xl border border-white/5">
                    <span className="text-xs font-bold text-gray-400 uppercase tracking-widest">{item.label}</span>
                    <span className="text-sm font-black text-blue-500">{item.val}</span>
                  </div>
                ))}
              </div>

              <button 
                onClick={() => addToCart(selected)}
                className="w-full py-6 rounded-[30px] bg-white text-black font-black text-sm uppercase tracking-[0.3em] active:scale-95 transition-all shadow-2xl"
              >
                Confirm Booking • ₹{selected.price}
              </button>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
}