import React, { useEffect, useState } from 'react';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useUserStore } from '../../store/userStore';
import { MapPin, FileCheck2, Navigation, MessageSquare } from 'lucide-react';
import { Link } from 'react-router-dom';
import ChatModal from '../../components/ChatModal';

export default function DriverDashboard() {
  const { user } = useUserStore();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [isChatOpen, setIsChatOpen] = useState(false);

  useEffect(() => {
    if (!user) return;
    const fetchTrips = async () => {
      try {
        const q = query(
          collection(db, 'trips'), 
          where('driverId', '==', user.uid)
        );
        const querySnapshot = await getDocs(q);
        const fetchedTrips = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
        fetchedTrips.sort((a: any, b: any) => new Date(b.createdAt?.toDate?.() || Date.now()).getTime() - new Date(a.createdAt?.toDate?.() || Date.now()).getTime());
        setTrips(fetchedTrips);
      } catch (error) {
        console.error("Error fetching trips:", error);
      } finally {
        setLoading(false);
      }
    };
    fetchTrips();
  }, [user]);

  if (loading) return <div className="p-8 text-center text-slate-500 bg-slate-50 min-h-full font-medium">Loading network data...</div>;

  const activeTrips = trips.filter(t => t.status === 'scheduled' || t.status === 'in_transit');
  const pastTrips = trips.filter(t => t.status === 'completed');

  return (
    <div className="max-w-2xl mx-auto w-full px-4 py-8 bg-slate-50 min-h-full text-slate-900">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold tracking-tight uppercase italic text-slate-900">My Trips</h1>
          <p className="text-slate-500 text-xs font-semibold tracking-wide uppercase">Driver Assignments</p>
        </div>
        <button 
          onClick={() => setIsChatOpen(true)}
          className="bg-slate-200 text-slate-700 p-3 rounded-full relative hover:bg-slate-300 transition-colors"
        >
          <MessageSquare size={20} />
          <span className="absolute top-0 right-0 w-3 h-3 bg-amber-500 rounded-full border-2 border-slate-50"></span>
        </button>
      </div>

      <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Active Operations</h2>
      {activeTrips.length === 0 ? (
        <div className="bg-white rounded-xl p-8 border border-slate-200 text-center text-slate-400 mb-8 text-sm">
          No active trips assigned.
        </div>
      ) : (
        <div className="space-y-4 mb-8">
          {activeTrips.map(trip => (
            <div key={trip.id} className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
              <div className="px-5 py-3 border-b border-slate-100 bg-slate-50 flex justify-between items-center">
                <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded shrink-0 ${trip.status === 'in_transit' ? 'bg-blue-100 text-blue-700 border border-blue-200' : 'bg-amber-100 text-amber-700 border border-amber-200'}`}>
                  {trip.status.replace('_', ' ').toUpperCase()}
                </span>
                <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">TRIP #{trip.id.slice(0,6).toUpperCase()}</span>
              </div>
              <div className="p-5">
                <div className="flex gap-4 mb-6 relative">
                  <div className="flex flex-col items-center pt-1 w-4">
                    <div className="w-2 h-2 bg-blue-500 rounded-full z-10 shrink-0" />
                    <div className="w-[1px] h-12 bg-slate-200 -my-1" />
                    <div className="w-2 h-2 border-[1.5px] border-blue-500 bg-white rounded-full z-10 shrink-0" />
                  </div>
                  <div className="flex flex-col justify-between py-0 w-full">
                    <div className="mb-4">
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Pickup</p>
                      <p className="font-bold text-sm text-slate-800">{trip.origin}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 uppercase font-bold tracking-widest mb-1">Dropoff</p>
                      <p className="font-bold text-sm text-slate-800">{trip.destination}</p>
                    </div>
                  </div>
                </div>
                
                <div className="flex gap-3 mt-6 pt-6 border-t border-slate-100">
                  <button className="flex-1 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg py-3 font-bold flex items-center justify-center gap-2 transition text-xs uppercase tracking-wider">
                    <Navigation size={16} /> Navigate
                  </button>
                  <Link to={`/driver/trip/${trip.id}`} className="flex-1 bg-slate-900 hover:bg-slate-800 text-white rounded-lg py-3 font-bold flex items-center justify-center gap-2 transition text-xs uppercase tracking-wider">
                    <FileCheck2 size={16} /> Submit POD
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4">Past Operations</h2>
      <div className="space-y-4">
        {pastTrips.map(trip => (
          <div key={trip.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between hover:border-slate-300 transition-colors">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="text-[10px] font-bold bg-emerald-100 text-emerald-700 border border-emerald-200 px-2 py-0.5 rounded uppercase tracking-wider">Complete</span>
                <span className="text-slate-400 font-mono text-[10px]">{new Date(trip.createdAt?.toDate?.() || Date.now()).toLocaleDateString()}</span>
              </div>
              <p className="font-bold text-sm text-slate-800 mt-2">{trip.origin} &rarr; {trip.destination}</p>
            </div>
            <button className="text-blue-600 text-[10px] font-bold uppercase tracking-widest hover:text-blue-500 transition-colors">View POD</button>
          </div>
        ))}
        {pastTrips.length === 0 && <p className="text-sm text-slate-400 text-center py-4">No past operations found.</p>}
      </div>

      {user && (
        <ChatModal 
          isOpen={isChatOpen} 
          onClose={() => setIsChatOpen(false)} 
          driverId={user.uid} 
        />
      )}
    </div>
  );
}
