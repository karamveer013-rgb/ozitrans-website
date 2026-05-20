import React from 'react';
import { ArrowRight, Box, Globe, Map, Truck, Phone, Mail } from 'lucide-react';
import { useUserStore } from '../store/userStore';
import { Link } from 'react-router-dom';
import { loginWithGoogle } from '../lib/firebase';
import AnimatedTruck from '../components/AnimatedTruck';

export default function Landing() {
  const { user, role } = useUserStore();

  const handleLogin = () => {
    document.getElementById('navbar-login-button')?.click();
  };

  return (
    <div className="flex flex-col flex-1 bg-white">
      {/* Hero Section */}
      <section className="relative bg-slate-900 justify-center text-white overflow-hidden flex-1 flex items-center min-h-[750px] border-b-[8px] border-amber-500">
        <div className="absolute inset-0 z-0 opacity-40 bg-[url('https://images.unsplash.com/photo-1501700493788-fa1a4fc9fe62?q=80&w=2670&auto=format&fit=crop')] bg-cover bg-center" />
        <div className="absolute inset-0 bg-gradient-to-r from-slate-900 via-slate-900/90 to-slate-900/40 z-10" />
        
        <div className="relative z-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full py-20">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 bg-amber-500/10 border border-amber-500/20 text-amber-500 rounded-full text-xs font-bold uppercase tracking-widest mb-6">
              <Truck size={14} /> Ozi Trans Logistics
            </span>
            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4 leading-tight">
              Reliable Transport <span className="text-amber-500 italic">Solutions.</span>
            </h1>
            <p className="text-base text-slate-300 mb-10 leading-relaxed max-w-xl">
              Your trusted partner for heavy haulage, linehaul, and secure freight across the continent.
            </p>
            
            <div className="flex flex-wrap gap-4 focus-within:z-30 relative z-30">
              {!user ? (
                <button 
                  onClick={handleLogin}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-8 py-3.5 rounded font-bold uppercase tracking-widest transition-colors flex items-center gap-2 text-sm shadow-xl shadow-amber-500/20"
                >
                  Get Started <ArrowRight size={18} />
                </button>
              ) : (
                <Link to={role === 'admin' ? '/admin' : '/driver'} className="bg-amber-500 hover:bg-amber-400 text-slate-900 px-8 py-3.5 rounded font-bold uppercase tracking-widest transition-colors flex items-center gap-2 text-sm shadow-xl shadow-amber-500/20">
                  Go to {role === 'admin' ? 'Admin' : 'Driver'} App <ArrowRight size={18} />
                </Link>
              )}
              <a href="#about" className="bg-white/5 hover:bg-white/10 text-white px-8 py-3.5 rounded font-bold uppercase tracking-widest transition-colors border border-white/10 backdrop-blur-sm text-sm flex items-center">
                Learn More
              </a>
            </div>
          </div>
        </div>
        
        <AnimatedTruck />
      </section>

      {/* About Section */}
      <section id="about" className="py-24 bg-white relative">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            <div>
              <span className="text-amber-500 font-bold tracking-widest uppercase text-sm mb-3 block">Coast to Coast Coverage</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 tracking-tight">The Logistics Backbone of Australia</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-4">
                We are a leading linehaul, LTL (Less Than Truckload), and transport logistics provider running extensive routes across the continent. Whether you need full road-train payloads or specific pallet distributions, we will deliver it reliably, safely, and on time.
              </p>
              <p className="text-slate-600 text-lg font-medium leading-relaxed mb-8">
                We run dedicated routes from Melbourne to Perth, Brisbane, NSW, Adelaide, and all states. We also run heavy road trains with fully approved PBS (Performance-Based Standards) permits for maximum payload efficiency spanning vast distances.
              </p>
              <div className="flex flex-col sm:flex-row gap-6">
                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 w-full">
                  <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                    <Phone size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-0.5">Call Dispatch</p>
                    <p className="font-medium text-slate-900">+61 0451 000 025</p>
                  </div>
                </div>
                <div className="flex items-center gap-4 bg-slate-50 p-4 rounded-xl border border-slate-100 w-full">
                  <div className="w-12 h-12 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center shrink-0">
                    <Mail size={20} />
                  </div>
                  <div>
                    <p className="text-sm text-slate-500 font-bold uppercase tracking-wider mb-0.5">Email Operations</p>
                    <p className="font-medium text-slate-900">operations@ozitrans.au</p>
                  </div>
                </div>
              </div>
            </div>
            <div className="relative">
              <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 shadow-2xl relative z-10 w-full h-full">
                <img src="https://images.unsplash.com/photo-1586864387967-d02ef85d93e8?q=80&w=2670&auto=format&fit=crop" alt="Australian Outback Road" className="w-full h-full object-cover" />
              </div>
              <div className="absolute top-8 -right-8 bottom-8 -left-8 border-2 border-slate-100 rounded-2xl z-0"></div>
            </div>
          </div>
        </div>
      </section>

      {/* Mining & Specialized Section */}
      <section id="specialized" className="py-24 bg-slate-50 relative border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 gap-16 items-center">
            
            <div className="order-2 md:order-1 relative">
              <div className="aspect-[4/3] rounded-2xl overflow-hidden bg-slate-200 shadow-2xl relative z-10 w-full h-full">
                <img src="https://images.unsplash.com/photo-1519003722824-194d4455a60c?q=80&auto=format&fit=crop" alt="Truck transport operations" className="w-full h-full object-cover" />
              </div>
              <div className="absolute top-8 -left-8 bottom-8 -right-8 border-2 border-amber-500/20 rounded-2xl z-0"></div>
            </div>

            <div className="order-1 md:order-2">
              <span className="text-amber-500 font-bold tracking-widest uppercase text-sm mb-3 block">Additional Operations</span>
              <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 tracking-tight">Mining, Grain & Cotton Work</h2>
              <p className="text-slate-600 text-lg leading-relaxed mb-4">
                Beyond traditional freight, we also service the Australian mining sector and handle scheduled operations in bulk commodities. We regularly support seasonal cotton work and perform grain transport safely to regional locations.
              </p>
              <p className="text-slate-600 text-lg font-medium leading-relaxed mb-8">
                Our versatile fleet is equipped to handle these jobs. Our setup includes <strong className="text-slate-800">Mezz Decks</strong>, <strong className="text-slate-800">Straight Decks</strong>, <strong className="text-slate-800">Flat Tops</strong>, and <strong className="text-slate-800">Tipper Trailers</strong> for maximum flexibility.
              </p>

              <div className="grid sm:grid-cols-2 gap-4">
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-amber-500 transition-colors group">
                   <h4 className="font-bold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors">Mining Support</h4>
                   <p className="text-sm text-slate-500 leading-relaxed">Trailer transport solutions for machinery, materials, and remote site supply.</p>
                </div>
                <div className="bg-white p-5 rounded-xl shadow-sm border border-slate-200 hover:border-amber-500 transition-colors group">
                   <h4 className="font-bold text-slate-900 mb-1 group-hover:text-amber-600 transition-colors">Grain & Cotton</h4>
                   <p className="text-sm text-slate-500 leading-relaxed">Reliable bulk trucks and tipper work for grain transport and seasonal cotton haulage.</p>
                </div>
              </div>
            </div>
            
          </div>
        </div>
      </section>

      {/* Services Section */}
      <section id="services" className="py-24 bg-white border-t border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-slate-900 mb-6 tracking-tight">Our Core Capabilities</h2>
            <p className="text-slate-600 text-lg">We provide secure transportation and scalable linehaul distribution tailored to your heavy logistics needs.</p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 bg-white border border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all rounded-2xl group">
              <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
                <Globe size={28} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900">National PBS Road Trains</h3>
              <p className="text-slate-600 leading-relaxed">State-to-state coverage utilizing fully approved PBS vehicles for heavy and oversized payloads.</p>
            </div>
            
            <div className="p-8 bg-white border border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all rounded-2xl group">
              <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
                <Box size={28} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900">Pallet & LTL Freight</h3>
              <p className="text-slate-600 leading-relaxed">Efficient Less-Than-Truckload (LTL) and palletized freight distribution across all major corridors.</p>
            </div>
            
            <div className="p-8 bg-white border border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all rounded-2xl group">
              <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
                <Map size={28} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900">Live GPS & Logistics Tracking</h3>
              <p className="text-slate-600 leading-relaxed">Know exactly where your cargo is located at all times with our transparent driver application trackers.</p>
            </div>
            
            <div className="p-8 bg-white border border-slate-200 hover:border-amber-500 hover:shadow-xl hover:shadow-amber-500/10 transition-all rounded-2xl group">
              <div className="w-14 h-14 bg-amber-50 rounded-xl flex items-center justify-center text-amber-500 mb-6 group-hover:scale-110 transition-transform">
                <Box size={28} strokeWidth={2.5} />
              </div>
              <h3 className="text-xl font-bold mb-3 text-slate-900">Automated Digital PODs</h3>
              <p className="text-slate-600 leading-relaxed">Instant digital Proof of Delivery with signatures, timestamps, and photos synced directly to dispatch.</p>
            </div>
          </div>
        </div>
      </section>
      
      {/* Banner / Driver App flow */}
      <section className="bg-slate-900 py-24 text-center text-white relative overflow-hidden border-t-8 border-amber-500">
          <div className="relative z-10 max-w-7xl mx-auto px-4">
            <Truck size={48} className="mx-auto mb-6 text-amber-500" />
            <h2 className="text-3xl md:text-5xl font-bold mb-6 tracking-tight">Ozi Trans Driver Terminal</h2>
            <p className="text-slate-400 font-medium mb-16 max-w-2xl mx-auto text-lg leading-relaxed">Our proprietary driver app keeps you connected on the road. Here is what happens when you sign in via your mobile device:</p>
            
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6 max-w-5xl mx-auto mb-16 text-left">
               <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
                  <div className="w-10 h-10 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-amber-500 mb-4 font-bold">1</div>
                  <h4 className="font-bold text-white mb-2 text-lg">View Assignments</h4>
                  <p className="text-sm text-slate-400">Instantly see your scheduled pick-ups and daily runs explicitly assigned by dispatch.</p>
               </div>
               <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
                  <div className="w-10 h-10 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-amber-500 mb-4 font-bold">2</div>
                  <h4 className="font-bold text-white mb-2 text-lg">Update Status</h4>
                  <p className="text-sm text-slate-400">Mark yourself "In Transit" to automatically trigger real-time GPS tracking to operations.</p>
               </div>
               <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
                  <div className="w-10 h-10 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-amber-500 mb-4 font-bold">3</div>
                  <h4 className="font-bold text-white mb-2 text-lg">Direct Dispatch Chat</h4>
                  <p className="text-sm text-slate-400">Encounter delays? Message the admin team live without leaving the app interface.</p>
               </div>
               <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-xl relative overflow-hidden group">
                  <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-full blur-2xl group-hover:bg-amber-500/20 transition-all"></div>
                  <div className="w-10 h-10 bg-slate-900 border border-slate-700 rounded-xl flex items-center justify-center text-emerald-500 mb-4 font-bold">4</div>
                  <h4 className="font-bold text-white mb-2 text-lg">Upload e-POD</h4>
                  <p className="text-sm text-slate-400">Snap a photo of the signed manifest and upload Proof of Delivery securely on-site.</p>
               </div>
            </div>

            {!user && (
              <button 
                onClick={handleLogin}
                className="bg-amber-500 text-slate-900 px-10 py-4 rounded font-bold uppercase tracking-widest text-sm hover:bg-amber-400 transition-colors shadow-lg shadow-amber-500/20 inline-flex items-center gap-2"
              >
                Sign In to Driver Terminal <ArrowRight size={18} />
              </button>
            )}
          </div>
      </section>

      {/* Footer */}
      <footer className="bg-slate-950 text-slate-500 py-8 text-center text-sm border-t border-slate-900">
        <p>© {new Date().getFullYear()} Ozi Trans Logistics. All rights reserved.</p>
      </footer>
    </div>
  );
}
