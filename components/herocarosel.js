"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { useState } from "react";
import { Search, ChevronRight, Sparkles, ArrowRight } from "lucide-react";

const HERO_SLIDES = [
  {
    title: "Winter",
    subtitle: "PREMIUM CARE",
    bgGradient: "from-[#030712] via-[#0f172a] to-[#030712]",
    services: [
      { title: "Insta help", image: "/images/vee4.jpg", label: "Fast" },
      { title: "Relaxing spa", image: "/images/m.jpeg" },
      { title: "Facials", image: "/images/mpm.jpg" },
      { title: "Geyser Service", image: "/images/wm.jpg" },
      { title: "Appliance", image: "/images/wc.jpg" },
      { title: "Cleaning", image: "/images/kc.jpg" },
    ],
  },
];

// Animation Variants for buttery smooth feel
const containerVariants = {
  hidden: { opacity: 0, scale: 0.98 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { staggerChildren: 0.1, delayChildren: 0.1, ease: [0.22, 1, 0.36, 1] },
  },
};

const itemVariants = {
  hidden: { y: 15, opacity: 0 },
  visible: { y: 0, opacity: 1, transition: { type: "spring", damping: 20, stiffness: 100 } },
};

export default function HeroCarousel() {
  const [index] = useState(0);
  const slide = HERO_SLIDES[index];

  return (
    <div className={`md:hidden w-full pt-6 px-4 pb-6 bg-[#030712] overflow-hidden relative flex flex-col min-h-[550px]`}>
      
      {/* 🌌 Ambient Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[250px] h-[250px] bg-blue-600/10 rounded-full blur-[80px] -z-10"></div>
      <div className="absolute bottom-[20%] right-[-10%] w-[200px] h-[200px] bg-indigo-600/10 rounded-full blur-[80px] -z-10"></div>

      {/* 🔍 Premium Glass Search Bar */}
      <motion.div 
        initial={{ y: -10, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-5 shrink-0"
      >
        <div className="flex items-center gap-3 bg-[#111827]/60 backdrop-blur-2xl rounded-2xl px-4 py-4 border border-white/5 shadow-[0_8px_32px_0_rgba(0,0,0,0.8)]">
          <Search className="text-blue-400/80" size={20} />
          <input
            type="text"
            placeholder="Search for services..."
            className="w-full text-[15px] bg-transparent text-white placeholder-gray-500 outline-none font-medium"
          />
        </div>
      </motion.div>

      {/* 🎴 Main Obsidian Card */}
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="flex-1 relative rounded-[32px] p-6 bg-gradient-to-br from-gray-900/40 to-transparent backdrop-blur-3xl border border-white/10 shadow-2xl flex flex-col"
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="mb-6 flex items-start justify-between relative z-10">
          <div>
            <span className="text-blue-400 text-[10px] font-black tracking-[0.2em] uppercase mb-1 block">
              {slide.subtitle}
            </span>
            <h1 className="text-4xl font-bold tracking-tight text-white">
              {slide.title}
            </h1>
          </div>
          <div className="p-3 rounded-2xl bg-white/5 border border-white/10">
            <Sparkles size={20} className="text-yellow-400" />
          </div>
        </motion.div>

        {/* Grid Services */}
        <motion.div variants={containerVariants} className="grid grid-cols-3 gap-x-4 gap-y-6 relative z-10">
          {slide.services.map((service, i) => (
            <motion.div
              key={i}
              variants={itemVariants}
              whileTap={{ scale: 0.95 }}
              className="flex flex-col items-center"
            >
              <div className="relative w-full aspect-square rounded-2xl overflow-hidden mb-2 shadow-lg group">
                {service.label && (
                  <div className="absolute top-2 left-2 z-10 px-2 py-0.5 bg-blue-500 rounded-lg text-[8px] font-black text-white uppercase tracking-tighter">
                    {service.label}
                  </div>
                )}
                <Image
                  src={service.image}
                  alt={service.title}
                  fill
                  className="object-cover transition-transform duration-700 group-hover:scale-110"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-[#030712]/80 via-transparent to-transparent"></div>
              </div>
              
              <p className="text-[11px] font-bold text-center text-gray-300 tracking-tight leading-tight uppercase">
                {service.title}
              </p>
            </motion.div>
          ))}
        </motion.div>

        {/* Action Section */}
        <motion.div variants={itemVariants} className="mt-auto pt-6 flex justify-center relative z-10">
          <button className="w-full py-4 rounded-2xl bg-white text-black font-bold text-sm flex items-center justify-center gap-2 hover:bg-blue-50 transition-all shadow-xl shadow-white/5 active:scale-95">
            Explore All Services
            <ArrowRight size={18} />
          </button>
        </motion.div>
      </motion.div>
    </div>
  );
}