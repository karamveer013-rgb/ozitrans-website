import React from 'react';
import { motion } from 'motion/react';

export default function AnimatedTruck() {
  return (
    <div className="absolute bottom-0 left-0 right-0 h-16 pointer-events-none overflow-hidden z-20">
      <motion.div 
        className="absolute bottom-2 left-0 w-32 h-16 flex items-end"
        initial={{ x: "-100vw" }}
        animate={{ x: "100vw" }}
        transition={{ 
          duration: 15, 
          repeat: Infinity, 
          ease: "linear",
          delay: 1 
        }}
      >
        {/* Simple Road Train SVG */}
        <svg viewBox="0 0 400 100" className="w-[400px] h-auto drop-shadow-lg" fill="none" xmlns="http://www.w3.org/2000/svg">
          {/* Cabin */}
          <rect x="340" y="40" width="50" height="45" rx="5" fill="#F59E0B" />
          <path d="M390 60 L400 70 L400 85 L390 85 Z" fill="#F59E0B" />
          <rect x="360" y="45" width="25" height="15" fill="#0F172A" />
          {/* Wheels Cabin */}
          <circle cx="355" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <circle cx="385" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          
          {/* Trailer 1 */}
          <rect x="180" y="30" width="150" height="55" rx="2" fill="#E2E8F0" />
          <rect x="180" y="70" width="150" height="15" fill="#0F172A" />
          <text x="210" y="55" fontFamily="sans-serif" fontWeight="900" fontSize="16" fontStyle="italic" fill="#0F172A">OZI <tspan fill="#F59E0B">TRANS</tspan></text>
          {/* Trailer 1 Wheels */}
          <circle cx="195" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <circle cx="215" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <circle cx="310" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />

          {/* Hitch */}
          <rect x="330" y="75" width="10" height="5" fill="#475569" />
          <rect x="160" y="75" width="20" height="5" fill="#475569" />

          {/* Trailer 2 */}
          <rect x="10" y="30" width="150" height="55" rx="2" fill="#E2E8F0" />
          <rect x="10" y="70" width="150" height="15" fill="#0F172A" />
          <text x="40" y="55" fontFamily="sans-serif" fontWeight="900" fontSize="16" fontStyle="italic" fill="#0F172A">OZI <tspan fill="#F59E0B">TRANS</tspan></text>
          {/* Trailer 2 Wheels */}
          <circle cx="25" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <circle cx="45" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
          <circle cx="140" cy="85" r="8" fill="#1E293B" stroke="#64748B" strokeWidth="2" />
        </svg>
      </motion.div>
    </div>
  );
}
