"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Phone, Lock, ArrowRight, MessageSquare, ShieldCheck, ChevronLeft, Mail, AlertCircle } from "lucide-react";

export default function Login() {
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState("phone"); 
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [whatsappAttempts, setWhatsappAttempts] = useState(0);
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      window.scrollTo(0, 0);
    }
  }, [loading]);

  const formatPhoneNumber = (num) => {
    const digits = num.replace(/\D/g, "");
    return `+91${digits.slice(-10)}`;
  };

  const sendOtp = async (method = "whatsapp") => {
    const targetValue = method === "whatsapp" ? formatPhoneNumber(phone) : email;
    
    if (method === "whatsapp" && (!phone || phone.length < 10)) {
      setMessage("Please enter a valid 10-digit phone number");
      return;
    }
    if (method === "email" && !email.includes("@")) {
      setMessage("Please enter a valid email address");
      return;
    }

    try {
      setLoading(true);
      setMessage("");

      const endpoint = method === "whatsapp" ? "/api/send-otp" : "/api/send-email-otp";
      
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ [method === "whatsapp" ? "phone" : "email"]: targetValue }),
      });

      const data = await res.json();

      if (!res.ok) {
        if (method === "whatsapp") {
          const newAttempts = whatsappAttempts + 1;
          setWhatsappAttempts(newAttempts);
          if (newAttempts >= 2) {
            setStep("email");
            throw new Error("WhatsApp failed 2 times. Please use Email OTP.");
          }
        }
        throw new Error(data.error || "Failed to send OTP");
      }

      setStep("otp");
      setMessage(`OTP sent on ${method === "whatsapp" ? "WhatsApp" : "Email"} ✅`);
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  const verifyOtp = async () => {
    if (!otp) {
      setMessage("Enter OTP");
      return;
    }

    try {
      setLoading(true);
      setMessage("");
      const payload = email ? { email, otp } : { phone: formatPhoneNumber(phone), otp };
      const res = await fetch("/api/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Invalid OTP");

      setMessage("Login successful ");
      router.push("/");
    } catch (err) {
      setMessage(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] flex mt-2 justify-center px-4 relative overflow-hidden selection:bg-blue-500/30">
      <div className="absolute top-[-10%] left-[-10%] w-[400px] h-[400px] bg-blue-600/10 rounded-full blur-[120px] pointer-events-none"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[400px] h-[400px] bg-indigo-600/10 rounded-full blur-[120px] pointer-events-none"></div>

      <div className="w-full max-w-md relative z-10">
        <div className="flex mt-4 justify-end mb-3">
          <button onClick={() => router.push("/")} className="text-gray-500 hover:text-white text-xs font-black uppercase tracking-widest transition-colors flex items-center gap-2 group">
            Skip to Home <ArrowRight size={14} className="group-hover:translate-x-1 transition-transform" />
          </button>
        </div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-gradient-to-br from-white/5 to-transparent backdrop-blur-3xl rounded-[40px] border border-white/10 p-10 shadow-2xl shadow-black/50">
          <div className="text-center mb-10">
            <div className="w-16 h-16 bg-blue-600/20 rounded-2xl flex items-center justify-center mx-auto mb-6 border border-blue-500/20">
              {step === "email" ? <Mail className="text-blue-500" size={32} /> : <MessageSquare className="text-blue-500" size={32} />}
            </div>
            <h1 className="text-3xl font-bold text-white tracking-tight">
              {step === "email" ? "Email Login" : "Secure Login"}
            </h1>
            <p className="text-gray-500 text-sm mt-2 font-medium">Verify your account to continue</p>
          </div>

          <AnimatePresence mode="wait">
            {step === "phone" && (
              <motion.div key="phone-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                
                {/* 🔢 ATTEMPTS INDICATOR */}
                {whatsappAttempts > 0 && (
                  <div className="flex items-center justify-center gap-2 py-2 px-4 bg-orange-500/10 border border-orange-500/20 rounded-xl">
                    <AlertCircle size={14} className="text-orange-400" />
                    <span className="text-[10px] font-bold text-orange-400 uppercase tracking-widest">
                      WhatsApp Attempts: {whatsappAttempts} / 2
                    </span>
                  </div>
                )}

                <div className="space-y-2 group">
                  <label className="text-[11px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-2 group-focus-within:text-blue-400 transition-colors">
                    <Phone size={12} /> Phone Number
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-5 text-gray-400 font-medium border-r border-white/10 pr-3">+91</span>
                    <input type="tel" maxLength={10} placeholder="00000 00000" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))} className="w-full pl-16 pr-5 py-4 rounded-2xl border border-white/5 bg-[#111827]/60 text-white placeholder-gray-600 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-300 font-medium tracking-wider" />
                  </div>
                </div>
                <button onClick={() => sendOtp("whatsapp")} disabled={loading} className="w-full py-5 bg-white text-black rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl shadow-white/5 hover:bg-blue-50 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? "Processing..." : "Get OTP on WhatsApp"}
                </button>
                {whatsappAttempts > 0 && (
                  <button onClick={() => setStep("email")} className="w-full text-[10px] text-gray-500 font-bold uppercase tracking-widest hover:text-blue-400 transition-colors">
                    Try via Email instead?
                  </button>
                )}
              </motion.div>
            )}

            {step === "email" && (
              <motion.div key="email-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <button onClick={() => setStep("phone")} className="text-blue-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mb-2 hover:text-blue-300 transition-colors">
                  <ChevronLeft size={14} /> Back to Phone
                </button>
                <div className="space-y-2 group">
                  <label className="text-[11px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-2 group-focus-within:text-blue-400 transition-colors">
                    <Mail size={12} /> Email Address
                  </label>
                  <input type="email" placeholder="name@example.com" value={email} onChange={(e) => setEmail(e.target.value)} className="w-full px-5 py-4 rounded-2xl border border-white/5 bg-[#111827]/60 text-white placeholder-gray-600 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-300 font-medium" />
                </div>
                <button onClick={() => sendOtp("email")} disabled={loading} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-blue-500 transition-all active:scale-95 disabled:opacity-50 flex items-center justify-center gap-2">
                  {loading ? "Sending..." : "Send Email OTP"}
                </button>
              </motion.div>
            )}

            {step === "otp" && (
              <motion.div key="otp-step" initial={{ opacity: 0, x: 10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -10 }} className="space-y-6">
                <button onClick={() => setStep(email ? "email" : "phone")} className="text-blue-400 text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 mb-2 hover:text-blue-300 transition-colors">
                  <ChevronLeft size={14} /> Back
                </button>
                <div className="space-y-2 group">
                  <label className="text-[11px] text-gray-400 font-black uppercase tracking-widest ml-1 flex items-center gap-2 group-focus-within:text-blue-400 transition-colors">
                    <Lock size={12} /> Verification Code
                  </label>
                  <input type="number" placeholder="Enter 6-digit OTP" value={otp} onChange={(e) => setOtp(e.target.value)} className="w-full px-5 py-4 rounded-2xl border border-white/5 bg-[#111827]/60 text-white placeholder-gray-600 focus:border-blue-500/50 focus:ring-4 focus:ring-blue-500/10 outline-none transition-all duration-300 font-bold tracking-[0.5em] text-center" />
                </div>
                <button onClick={verifyOtp} disabled={loading} className="w-full py-5 bg-blue-600 text-white rounded-2xl font-black text-xs uppercase tracking-[0.2em] shadow-xl hover:bg-blue-500 transition-all active:scale-95 disabled:opacity-50">
                  {loading ? "Verifying..." : "Confirm & Login"}
                </button>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="h-4 mt-6">
            {message && (
              <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} className={`text-center text-[11px] font-bold uppercase tracking-tighter ${message.includes('✅') || message.includes('🎉') ? 'text-emerald-400' : 'text-red-400'}`}>
                {message}
              </motion.p>
            )}
          </div>
        </motion.div>

        <div className="mt-8 flex items-center justify-center gap-4 py-4 px-6 bg-white/[0.02] rounded-full border border-white/5">
          <ShieldCheck className="text-blue-500" size={16} />
          <span className="text-[10px] font-black text-gray-500 uppercase tracking-widest">Multi-Channel Secure Verification</span>
        </div>
      </div>
    </div>
  );
}