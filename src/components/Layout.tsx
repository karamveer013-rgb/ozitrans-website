import React, { useState } from 'react';
import { Outlet, Link, useNavigate } from 'react-router-dom';
import { LogOut } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { logout } from '../lib/firebase';
import Logo from './Logo';
import LoginModal from './LoginModal';

export default function Layout() {
  const { user, role } = useUserStore();
  const navigate = useNavigate();
  const [isLoginModalOpen, setIsLoginModalOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  return (
    <div className="h-screen w-full bg-slate-50 flex flex-col font-sans overflow-hidden text-slate-900">
      <header className="h-16 bg-white text-slate-900 flex items-center justify-between px-8 border-b border-slate-200 shrink-0">
        <Link to="/" className="flex items-center gap-3">
          <Logo className="h-8" />
        </Link>
        
        <nav className="hidden md:flex gap-8 text-sm font-bold uppercase tracking-widest text-slate-500">
          <Link to="/" className="hover:text-amber-500 transition-colors">Home</Link>
          <a href="#services" className="hover:text-amber-500 transition-colors">Services</a>
          {role === 'driver' && <Link to="/driver" className="hover:text-amber-500 transition-colors text-slate-900 border-b-2 border-amber-500">Driver App</Link>}
          {role === 'admin' && <Link to="/admin" className="hover:text-amber-500 transition-colors text-slate-900 border-b-2 border-amber-500">Admin Portal</Link>}
        </nav>

        <div className="flex items-center gap-6">
          {user ? (
            <div className="flex items-center gap-4">
              <div className="text-right hidden sm:block">
                <p className="text-[10px] text-slate-400 leading-none uppercase tracking-widest">{role} Portal</p>
                <p className="text-sm font-bold">{user.displayName || user.email}</p>
              </div>
              <div className="flex items-center gap-3">
                {user.photoURL ? (
                  <img src={user.photoURL} alt="Profile" className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200" />
                ) : (
                  <div className="w-10 h-10 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center font-bold text-slate-400">{user.email?.[0]?.toUpperCase()}</div>
                )}
                <button onClick={handleLogout} className="text-slate-400 hover:text-slate-800 transition-colors p-2" title="Sign Out">
                  <LogOut size={18} />
                </button>
              </div>
            </div>
          ) : (
            <button 
              id="navbar-login-button"
              onClick={() => setIsLoginModalOpen(true)}
              className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-6 py-2.5 rounded font-bold text-xs uppercase tracking-widest transition-colors shadow-sm"
            >
              Sign In
            </button>
          )}
        </div>
      </header>
      
      <main className="flex-1 flex overflow-y-auto">
        <div className="w-full h-full flex flex-col">
          <Outlet />
        </div>
      </main>

      <footer className="h-10 bg-white border-t border-slate-200 flex items-center justify-between px-8 text-[10px] font-bold text-slate-400 uppercase tracking-widest shrink-0">
        <div className="flex gap-6 hidden sm:flex">
          <span>DB Status: <span className="text-emerald-500">Operational</span></span>
          <span>Cloud Sync: <span className="text-emerald-500">Active</span></span>
          <span>Xero API: <span className="text-emerald-500">Connected</span></span>
        </div>
        <div>
          &copy; {new Date().getFullYear()} OZI TRANS LOGISTICS • SECURE DRIVER NETWORK
        </div>
      </footer>

      <LoginModal isOpen={isLoginModalOpen} onClose={() => setIsLoginModalOpen(false)} />
    </div>
  );
}
