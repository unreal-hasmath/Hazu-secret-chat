// src/app/page.tsx
"use client";

import { signIn } from "next-auth/react";
import Image from "next/image";

export default function Home() {
  return (
    <main className="relative min-h-screen bg-gray-950 flex flex-col items-center justify-center text-white overflow-hidden">
      
      {/* Background Blur Elements */}
      <div className="absolute top-[-10%] left-[-10%] w-[500px] h-[500px] bg-blue-600 rounded-full mix-blend-screen filter blur-[128px] opacity-20 animate-pulse"></div>
      <div className="absolute bottom-[-10%] right-[-10%] w-[500px] h-[500px] bg-purple-600 rounded-full mix-blend-screen filter blur-[128px] opacity-20 animate-pulse"></div>

      {/* Main Content */}
      <div className="relative z-10 w-full max-w-sm p-8 bg-white/5 backdrop-blur-xl border border-white/10 rounded-3xl shadow-2xl">
        
        {/* Logo */}
        <div className="flex justify-center mb-6">
          <Image 
            src="/logo.png" 
            alt="HAZU X Logo" 
            width={100} 
            height={100} 
            className="opacity-90"
          />
        </div>
        
        <h1 className="text-4xl font-bold text-center mb-2 tracking-widest text-white">HAZU X</h1>
        <p className="text-center text-gray-400 mb-10 text-sm tracking-widest uppercase">Secure. Private. Instant.</p>

        {/* Login Button - callbackUrl updated */}
        <button 
          onClick={() => signIn("google", { callbackUrl: "/dashboard" })}
          className="w-full py-4 bg-white text-black font-bold rounded-full hover:scale-105 transition-transform duration-300 shadow-xl flex items-center justify-center gap-2"
        >
          Continue with Google
        </button>
        
        <p className="text-center text-gray-500 text-[10px] mt-6 uppercase tracking-widest">
          Powered by HAZU X Security Labs
        </p>
      </div>
    </main>
  );
}