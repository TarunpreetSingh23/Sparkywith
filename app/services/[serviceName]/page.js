"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Image from "next/image";
import toast from "react-hot-toast";

import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ShoppingCart,
  ShieldCheck,
  Sparkles,
  Clock,
  Star,
  Zap,
  X,
  ChevronRight,
  ShieldAlert,
} from "lucide-react";

function PageLoader() {
  return (
    <div className="fixed inset-0 flex flex-col items-center justify-center bg-[#030712] z-[100]">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="relative flex flex-col items-center">
        <Image src="/images/LOGO (2).jpg" alt="Logo" width={180} height={60} className="mb-10 rounded-2xl shadow-2xl" />
        <div className="w-56 h-[2px] bg-gray-800 rounded-full overflow-hidden">
          <motion.div 
            initial={{ x: "-100%" }}
            animate={{ x: "100%" }}
            transition={{ repeat: Infinity, duration: 1.2, ease: "linear" }}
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

  const [services, setServices] = useState([]);
  const [selected, setSelected] = useState(null);
  const [loading, setLoading] = useState(true);
  const [showDrawer, setShowDrawer] = useState(false);

  const normalize = (s) => s?.toLowerCase().replace(/[\s-]+/g, "") || "";

  /* 🛠️ FIX: Force Scroll to Top on Load */
  useEffect(() => {
    if (!loading) {
      window.scrollTo(0, 0);
    }
  }, [loading]);

  useEffect(() => {
    const fetchServices = async () => {
      try {
        const res = await fetch("/api/services", { cache: "no-store" });
        const data = await res.json();
        const list = Array.isArray(data) ? data : data.services || [];
        setServices(list);

        const decoded = decodeURIComponent(serviceName || "");
        const found = list.find((s) =>
          normalize(s.title).includes(normalize(decoded))
        );
        setSelected(found);
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchServices();
  }, [serviceName]);

  const addToCart = (item) => {
    const cart = JSON.parse(localStorage.getItem("cart")) || [];
    cart.push(item);
    localStorage.setItem("cart", JSON.stringify(cart));

    toast.success("Added to your schedule", {
      style: {
        background: "#111827",
        color: "#fff",
        border: "1px solid rgba(255,255,255,0.1)",
        borderRadius: "16px",
        fontSize: "14px",
        fontWeight: "600",
      },
      iconTheme: { primary: "#3b82f6", secondary: "#fff" },
    });

    router.push("/checkout");
  };

  if (loading) return <PageLoader />;
  if (!selected) return (
    <div className="h-screen bg-[#030712] flex flex-col items-center justify-center p-6 text-center">
      <ShieldAlert size={48} className="text-gray-600 mb-4" />
      <h1 className="text-xl font-bold">Service Not Found</h1>
      <button onClick={() => router.push('/')} className="mt-4 text-blue-500 font-bold">Return Home</button>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#030712] text-gray-100 pb-32 font-sans">
      
      {/* Header */}
      <nav className="sticky top-0 z-50 bg-[#030712]/80 backdrop-blur-xl border-b border-white/5 px-4 py-4">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <button 
            onClick={() => router.push("/")} 
            className="p-2 hover:bg-white/5 rounded-full transition-colors active:scale-90"
          >
            <ArrowLeft size={20} />
          </button>
          <p className="text-[10px] font-black uppercase tracking-[0.3em] text-gray-400 truncate px-4">
            {selected.title}
          </p>
          <div className="w-10" />
        </div>
      </nav>

      {/* Hero */}
      <div className="relative w-full h-[35vh] md:h-[45vh] overflow-hidden">
        <Image
          src={selected.image || "/images/default.jpg"}
          alt={selected.title}
          fill
          className="object-cover"
          priority
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[#030712] via-[#030712]/30 to-transparent" />
      </div>

      <main className="max-w-4xl mx-auto px-5 -mt-20 relative z-10">
        <div className="bg-[#111827]/70 backdrop-blur-3xl border border-white/10 rounded-[40px] p-8 shadow-[0_20px_50px_rgba(0,0,0,0.5)]">
          <div className="flex flex-col md:flex-row justify-between items-start gap-6 mb-10">
            <div className="flex-1">
              <div className="flex flex-wrap gap-2 mb-4">
                <span className="bg-blue-600/20 text-blue-400 border border-blue-600/30 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest flex items-center gap-1.5">
                  <ShieldCheck size={12} /> Pro Verified
                </span>
                <span className="bg-white/5 text-gray-300 border border-white/10 px-3 py-1 rounded-lg text-[9px] font-black uppercase tracking-widest">
                  Instant Access
                </span>
              </div>
              <h1 className="text-2xl md:text-3xl font-black tracking-tight leading-none mb-4">
                {selected.title}
              </h1>
              <div className="flex items-center gap-2 text-yellow-500">
                <Star size={14} fill="currentColor" />
                <span className="text-xs font-bold text-gray-400 ml-2">
                  (4.9 • {selected.reviews?.length || "1.2k"} Reviews)
                </span>
              </div>
            </div>

            <div className="w-full md:w-auto bg-blue-600/10 border border-blue-500/20 px-6 py-3 rounded-3xl text-center">
              <p className="text-2xl font-black text-white">₹{selected.price}</p>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-10">
            {[
              { icon: <Clock size={18} />, label: "Timing", val: "45 mins" },
              { icon: <ShieldCheck size={18} />, label: "Security", val: "Covered" },
              { icon: <Zap size={18} />, label: "Speed", val: "Express" },
              { icon: <Sparkles size={18} />, label: "Rank", val: "Elite" },
            ].map((f, i) => (
              <div key={i} className="bg-white/[0.03] border border-white/5 rounded-2xl p-4">
                <div className="text-blue-500 mb-2">{f.icon}</div>
                <p className="text-[9px] text-gray-500 font-bold uppercase tracking-widest mb-1">{f.label}</p>
                <p className="text-xs font-bold text-gray-100">{f.val}</p>
              </div>
            ))}
          </div>

          <div className="space-y-4">
            <h3 className="text-xs font-black uppercase tracking-[0.3em] text-blue-500">Overview</h3>
            <p className="text-gray-400 leading-relaxed text-[15px] md:text-lg font-medium">
              {selected.description}
            </p>
          </div>
        </div>

        {/* Recommendations */}
        <section className="mt-16">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-lg font-black uppercase tracking-widest">Recommended</h2>
            <ChevronRight className="text-gray-600" />
          </div>
          <div className="flex gap-4 overflow-x-auto no-scrollbar pb-4">
            {services.filter(s => s.title !== selected.title).slice(0, 5).map((s, idx) => (
              <div 
                key={idx} 
                onClick={() => router.push(`/services/${encodeURIComponent(s.title)}`)}
                className="min-w-[160px] bg-white/[0.02] border border-white/5 rounded-2xl p-3 cursor-pointer"
              >
                <div className="relative aspect-square rounded-xl overflow-hidden mb-3">
                  <Image src={s.image} alt={s.title} fill className="object-cover" />
                </div>
                <h4 className="text-[11px] font-bold uppercase line-clamp-1 mb-1">{s.title}</h4>
                <p className="text-blue-400 font-black text-sm">₹{s.price}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      {/* Action Bar */}
      <div className="fixed bottom-0 left-0 right-0 z-40 bg-[#030712]/90 backdrop-blur-2xl border-t border-white/5 p-6 shadow-[0_-10px_40px_rgba(0,0,0,0.5)]">
        <div className="max-w-4xl mx-auto flex items-center justify-between gap-6">
          <div className="hidden sm:block">
            <p className="text-[10px] font-black uppercase tracking-widest text-gray-500 mb-1">Total Estimate</p>
            <p className="text-2xl font-black">₹{selected.price}</p>
          </div>
          <button
            onClick={() => setShowDrawer(true)}
            className="flex-1 py-5 bg-blue-600 text-white rounded-2xl font-black uppercase tracking-[0.2em] text-[12px] flex items-center justify-center gap-3"
          >
            <ShoppingCart size={18} /> Instant Reserve
          </button>
        </div>
      </div>

      {/* Modern Bottom Sheet */}
      <AnimatePresence>
        {showDrawer && (
          <div className="fixed inset-0 z-[60] flex items-end">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/90 backdrop-blur-sm" 
              onClick={() => setShowDrawer(false)} 
            />
            <motion.div 
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 200 }}
              className="relative w-full bg-[#0f172a] rounded-t-[48px] p-8 border-t border-white/10 shadow-3xl"
            >
              <div className="w-12 h-1.5 bg-gray-800 rounded-full mx-auto mb-10" />

              <div className="flex items-center gap-6 mb-10 text-left">
                <div className="relative w-24 h-24 rounded-[2rem] overflow-hidden border border-white/10 shadow-2xl">
                  <Image src={selected.image} alt={selected.title} fill className="object-cover" />
                </div>
                <div>
                  <span className="text-[10px] font-black uppercase tracking-widest text-blue-500">Confirmation</span>
                  <h2 className="text-3xl font-black tracking-tight">{selected.title}</h2>
                  <p className="text-gray-500 font-bold uppercase text-[10px] tracking-widest mt-1 italic">
                    Arrival in 45 mins
                  </p>
                </div>
              </div>

              <div className="space-y-4 mb-10 text-sm">
                <div className="flex justify-between items-center py-4 border-b border-white/5">
                  <span className="text-gray-400 font-bold uppercase tracking-widest">Base Rate</span>
                  <span className="text-lg font-black">₹{selected.price}</span>
                </div>
                <div className="flex justify-between items-center py-4 border-b border-white/5">
                  <span className="text-gray-400 font-bold uppercase tracking-widest">Technician Fee</span>
                  <span className="text-sm font-bold text-emerald-500 uppercase tracking-widest">Waived</span>
                </div>
              </div>

              <button
                onClick={() => addToCart(selected)}
                className="w-full py-6 bg-white text-black rounded-[2rem] font-black uppercase tracking-[0.3em] text-[13px]"
              >
                Book This Session
              </button>
              
              <p className="text-center text-[9px] font-bold text-gray-600 uppercase tracking-[0.2em] mt-6">
                SECURED BY SWIFT-PAY ENCRYPTION
              </p>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}