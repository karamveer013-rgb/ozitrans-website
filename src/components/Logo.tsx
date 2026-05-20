import React from 'react';

export default function Logo({ className = "h-8" }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 300 60" fill="none" xmlns="http://www.w3.org/2000/svg">
      {/* Modern Abstract Corporate Logistics Mark */}
      <g transform="translate(0, 10)">
        <path d="M0 40 L15 10 L30 10 L15 40 Z" fill="#0F172A" />
        <path d="M18 40 L33 10 L48 10 L33 40 Z" fill="#F59E0B" />
      </g>

      {/* Typography */}
      <text x="58" y="38" fontFamily="Inter, sans-serif" fontWeight="900" fontSize="28" fontStyle="italic" fill="#0F172A" letterSpacing="-1">
         OZI<tspan fill="#F59E0B">TRANS</tspan>
      </text>
      <text x="60" y="52" fontFamily="Inter, sans-serif" fontWeight="700" fontSize="10" fill="#64748B" letterSpacing="4.5">
         LOGISTICS
      </text>
    </svg>
  );
}
