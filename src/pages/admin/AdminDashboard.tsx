import React, { useEffect, useState } from 'react';
import { collection, query, getDocs, setDoc, doc, where } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { format } from 'date-fns';
import { Plus, X, MapPin, MessageSquare, AlertTriangle, Battery, Calendar, UserPlus } from 'lucide-react';
import ChatModal from '../../components/ChatModal';
import { useUserStore } from '../../store/userStore';
import { createNewUser } from '../../lib/firebase';

export default function AdminDashboard() {
  const { user } = useUserStore();
  const [trips, setTrips] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  // New Trip modal state
  const [isNewTripOpen, setIsNewTripOpen] = useState(false);
  const [newTrip, setNewTrip] = useState({ origin: '', destination: '', driverId: '' });

  const [drivers, setDrivers] = useState<any[]>([]);

  // POD Modal state
  const [selectedPod, setSelectedPod] = useState<any | null>(null);
  const [isPodModalOpen, setIsPodModalOpen] = useState(false);
  const [podLoading, setPodLoading] = useState(false);

  // Chat modal state
  const [chatDriverId, setChatDriverId] = useState<string | null>(null);
  const [chatDriverName, setChatDriverName] = useState<string>('');

  const [activeTab, setActiveTab] = useState<'dispatch' | 'maintenance' | 'telematics' | 'users'>('dispatch');
  const [jobCards, setJobCards] = useState<any[]>([]);
  const [isNewJobCardOpen, setIsNewJobCardOpen] = useState(false);
  const [jobCardForm, setJobCardForm] = useState({ vehicleId: '', vehicleType: 'truck', description: '', partsCost: '', laborCost: '' });
  const [isScheduleMaintenanceOpen, setIsScheduleMaintenanceOpen] = useState(false);
  const [scheduleForm, setScheduleForm] = useState({ vehicleDocId: '', vehicleId: '', maintenanceInterval: 'monthly', nextMaintenanceDate: '' });
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [systemUsers, setSystemUsers] = useState<any[]>([]);
  const [isAddUserOpen, setIsAddUserOpen] = useState(false);
  const [addUserForm, setAddUserForm] = useState({ name: '', email: '', password: '', role: 'driver' });
  const [userLoading, setUserLoading] = useState(false);

  const fetchTrips = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'trips'));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a: any, b: any) => new Date(b.createdAt?.toDate?.() || Date.now()).getTime() - new Date(a.createdAt?.toDate?.() || Date.now()).getTime());
      setTrips(fetched);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const q = query(collection(db, 'users'), where('role', '==', 'driver'));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setDrivers(fetched);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchJobCards = async () => {
    try {
      const q = query(collection(db, 'jobCards'));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setJobCards(fetched);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchVehicles = async () => {
    try {
      const q = query(collection(db, 'vehicles'));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setVehicles(fetched);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchUsers = async () => {
    try {
      const snapshot = await getDocs(collection(db, 'users'));
      setSystemUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (e) {
      console.error(e);
    }
  };

  useEffect(() => {
    fetchTrips();
    fetchDrivers();
    fetchJobCards();
    fetchVehicles();
    fetchUsers();
  }, []);

  const handleCreateTrip = async () => {
    try {
      const ref = doc(collection(db, 'trips'));
      await setDoc(ref, {
        ...newTrip,
        status: 'scheduled',
        createdAt: new Date().toISOString()
      });
      setIsNewTripOpen(false);
      setNewTrip({ origin: '', destination: '', driverId: '' });
      fetchTrips();
    } catch (e) {
      console.error(e);
      alert('Failed to create trip');
    }
  };

  const handleCreateJobCard = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const total = (parseFloat(jobCardForm.partsCost) || 0) + (parseFloat(jobCardForm.laborCost) || 0);
      await setDoc(doc(collection(db, 'jobCards')), {
        ...jobCardForm,
        totalCost: total.toFixed(2),
        status: 'pending',
        reportedBy: user?.uid || 'admin',
        createdAt: new Date().toISOString()
      });
      setIsNewJobCardOpen(false);
      setJobCardForm({ vehicleId: '', vehicleType: 'truck', description: '', partsCost: '', laborCost: '' });
      fetchJobCards();
    } catch (error) {
      console.error(error);
      alert('Error creating job card');
    }
  };

  const handleSetSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleForm.vehicleDocId) {
      alert("Please select a vehicle ID to set the schedule.");
      return;
    }
    
    try {
      const vRef = doc(db, 'vehicles', scheduleForm.vehicleDocId);
      // We do a partial update. Ensure all other properties remain intact.
      // Firebase setDoc with merge: true or updateDoc
      await setDoc(vRef, {
        maintenanceInterval: scheduleForm.maintenanceInterval,
        nextMaintenanceDate: scheduleForm.nextMaintenanceDate
      }, { merge: true });
      setIsScheduleMaintenanceOpen(false);
      setScheduleForm({ vehicleDocId: '', vehicleId: '', maintenanceInterval: 'monthly', nextMaintenanceDate: '' });
      fetchVehicles();
    } catch (error) {
      console.error(error);
      alert('Error updating schedule');
    }
  };

  const handleCreateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    setUserLoading(true);
    try {
      const userCredential = await createNewUser(addUserForm.email, addUserForm.password);
      // Create user doc
      await setDoc(doc(db, 'users', userCredential.user.uid), {
        email: addUserForm.email,
        name: addUserForm.name,
        role: addUserForm.role,
        createdAt: new Date().toISOString()
      });
      alert('User created successfully!');
      setIsAddUserOpen(false);
      setAddUserForm({ name: '', email: '', password: '', role: 'driver' });
      fetchUsers();
    } catch (e: any) {
      console.error(e);
      alert('Error creating user: ' + e.message);
    } finally {
      setUserLoading(false);
    }
  };

  const handleViewPod = async (tripId: string) => {
    setPodLoading(true);
    setIsPodModalOpen(true);
    setSelectedPod(null);
    try {
      const q = query(collection(db, 'pods'), where('tripId', '==', tripId));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      if (fetched.length > 0) {
        setSelectedPod(fetched[0]);
      }
    } catch (e) {
      console.error(e);
    } finally {
      setPodLoading(false);
    }
  };

  const [historyModalVehicleId, setHistoryModalVehicleId] = useState<string | null>(null);
  const [vehicleHistory, setVehicleHistory] = useState<any[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(false);

  const openHistory = async (vehicleId: string) => {
    setHistoryModalVehicleId(vehicleId);
    setLoadingHistory(true);
    try {
      const q = query(collection(db, 'jobCards'), where('vehicleId', '==', vehicleId));
      const snapshot = await getDocs(q);
      const fetched = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      fetched.sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
      setVehicleHistory(fetched);
    } catch(e) {
      console.error(e);
    } finally {
      setLoadingHistory(false);
    }
  };

  const activeTrips = trips.filter(t => t.status === 'scheduled' || t.status === 'in_transit');
  const completedTrips = trips.filter(t => t.status === 'completed');

  return (
    <div className="flex-1 flex flex-col h-full bg-slate-50 overflow-hidden text-slate-900">
      <div className="px-8 py-6 flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-slate-900 uppercase italic">Fleet Dispatch</h1>
          <p className="text-slate-500 mt-1 text-sm font-semibold tracking-wide uppercase">Manage trips, drivers, and view proof of deliveries.</p>
        </div>
        <button 
          onClick={() => setIsNewTripOpen(true)}
          className="bg-slate-900 hover:bg-slate-800 text-white px-5 py-2.5 rounded-lg text-sm uppercase tracking-widest font-bold flex items-center gap-2 transition"
        >
          <Plus size={16} /> Assign Trip
        </button>
      </div>

      <div className="px-8 pb-4 flex gap-4 border-b border-slate-200 mb-6 shrink-0">
        <button 
          onClick={() => setActiveTab('dispatch')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'dispatch' ? 'border-b-2 border-amber-500 text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Dispatch & Fleet
        </button>
        <button 
          onClick={() => setActiveTab('maintenance')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'maintenance' ? 'border-b-2 border-amber-500 text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Maintenance & Repair
        </button>
        <button 
          onClick={() => setActiveTab('telematics')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'telematics' ? 'border-b-2 border-amber-500 text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          Fleet Telematics
        </button>
        <button 
          onClick={() => setActiveTab('users')}
          className={`pb-2 text-sm font-bold uppercase tracking-widest transition-colors ${activeTab === 'users' ? 'border-b-2 border-amber-500 text-amber-600' : 'text-slate-400 hover:text-slate-600'}`}
        >
          User Management
        </button>
      </div>

      {activeTab === 'users' && (
        <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex justify-between items-end mb-6">
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-800 uppercase italic">User Management</h2>
              <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mt-1">Manage Drivers, Mechanics, and Customers</p>
            </div>
            <button 
              onClick={() => setIsAddUserOpen(true)}
              className="bg-slate-900 text-white hover:bg-slate-800 transition px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <UserPlus size={14} /> Add App User
            </button>
          </div>

          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            {systemUsers.length === 0 ? (
               <div className="p-10 text-center text-slate-500 text-sm font-medium">No users defined yet.</div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-[10px] uppercase tracking-widest text-slate-500 font-bold">
                    <th className="p-4">Name</th>
                    <th className="p-4">Email</th>
                    <th className="p-4">Role</th>
                    <th className="p-4">Created Date</th>
                  </tr>
                </thead>
                <tbody className="text-sm">
                  {systemUsers.map((u) => (
                    <tr key={u.id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="p-4 font-bold text-slate-900">{u.name}</td>
                      <td className="p-4 text-slate-600">{u.email}</td>
                      <td className="p-4">
                        <span className={`text-[10px] font-bold uppercase tracking-widest px-2 py-1 rounded inline-block ${
                          u.role === 'admin' ? 'bg-purple-100 text-purple-700' :
                          u.role === 'driver' ? 'bg-amber-100 text-amber-700' :
                          u.role === 'mechanic' ? 'bg-blue-100 text-blue-700' :
                          'bg-slate-100 text-slate-700'
                        }`}>
                          {u.role}
                        </span>
                      </td>
                      <td className="p-4 text-slate-500 font-mono text-xs">
                        {u.createdAt ? format(new Date(u.createdAt), 'MMM d, yyyy') : 'N/A'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      )}

      {activeTab === 'dispatch' && (
      <div className="flex-1 flex overflow-hidden px-8 pb-8 gap-6">
        {/* Left Column: Operations & Fleet Stats */}
        <div className="w-1/3 flex flex-col gap-6 shrink-0 overflow-y-auto pr-2">
          
          <section className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm">
            <h2 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex justify-between items-center">
              Active Operations
              <span className="flex items-center gap-1.5 text-emerald-500">
                <span className="w-2 h-2 rounded-full bg-emerald-500"></span> {activeTrips.length} Live
              </span>
            </h2>
            <div className="space-y-3">
              {activeTrips.length > 0 ? activeTrips.slice(0, 5).map(trip => (
                <div key={trip.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-100">
                  <div className="flex-1 min-w-0 mr-4">
                    <p className="text-sm font-bold truncate">#{trip.id.slice(0,6).toUpperCase()} • Driver: {trip.driverId.slice(0,4)}</p>
                    <p className="text-xs text-slate-500 truncate">{trip.origin} &rarr; {trip.destination}</p>
                  </div>
                  <span className={`text-[10px] font-mono font-bold px-2 py-1 rounded shrink-0 ${trip.status === 'in_transit' ? 'bg-blue-100 text-blue-700' : 'bg-amber-100 text-amber-700'}`}>
                    {trip.status.replace('_', ' ').toUpperCase()}
                  </span>
                </div>
              )) : (
                <div className="p-3 bg-slate-50 rounded-lg border border-slate-100 text-center text-slate-400 text-xs">No active trips</div>
              )}
            </div>
          </section>

          <section className="bg-slate-900 text-white rounded-xl p-5 flex-1 relative overflow-hidden flex flex-col justify-between min-h-[250px]">
            <div className="relative z-10">
              <div className="flex items-center gap-2 mb-2">
                <div className="w-6 h-6 bg-blue-500 rounded-sm flex items-center justify-center font-bold">x</div>
                <h2 className="text-xs font-bold uppercase tracking-widest opacity-70">Billing Automation</h2>
              </div>
              <p className="text-2xl font-light mb-4">Completed <span className="text-emerald-400 font-bold">{completedTrips.length}</span></p>
              <div className="space-y-2 mb-6">
                <div className="flex justify-between text-sm py-2 border-b border-slate-800">
                  <span className="text-slate-400">Draft Invoices</span>
                  <span className="font-mono">12</span>
                </div>
                <div className="flex justify-between text-sm py-2 border-b border-slate-800">
                  <span className="text-slate-400">Awaiting POD</span>
                  <span className="font-mono text-amber-400">{activeTrips.length}</span>
                </div>
              </div>
              <button 
                onClick={() => alert("To complete the Xero integration, you'll need to set up OAuth 2.0 with the Xero API using a backend Node.js proxy to store the Xero access tokens safely.")}
                className="w-full bg-blue-600 hover:bg-blue-500 py-3 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors mt-auto relative z-10"
              >
                Generate Weekly Billing Run
              </button>
            </div>
            {/* Decorative geometric element */}
            <div className="absolute bottom-[-40px] right-[-40px] w-48 h-48 border-8 border-slate-800 rounded-full opacity-50 z-0 pointer-events-none"></div>
          </section>

        </div>

        {/* Center/Right: Connected Driver Application Preview */}
        <div className="flex-1 flex flex-col bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
          <div className="p-5 border-b border-slate-100 bg-slate-50 flex flex-col justify-between shrink-0 gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-800 italic uppercase tracking-tighter">Live Driver Submissions</h2>
              <p className="text-xs text-slate-500 font-medium">This data (PODs, Status, GPS) is uploaded in real-time by drivers using the Mobile Terminal.</p>
            </div>
            <div className="flex gap-2">
              <div className="px-3 py-1 bg-white border border-slate-200 rounded-full text-[10px] font-bold text-slate-500 uppercase">WebSocket Live</div>
              <div className="px-3 py-1 bg-emerald-100 text-emerald-700 rounded-full text-[10px] font-bold uppercase">Sync Active</div>
            </div>
          </div>

          <div className="flex-1 overflow-y-auto p-0 border-t border-slate-100">
            {loading ? (
              <div className="p-10 text-center text-slate-500 font-medium">Loading network data...</div>
            ) : trips.length === 0 ? (
              <div className="p-10 text-center text-slate-500">No active network data.</div>
            ) : (
              <ul className="divide-y divide-slate-100">
                {trips.map(trip => (
                  <li key={trip.id} className="px-6 py-4 hover:bg-slate-50 flex gap-4 items-start transition-colors">
                    <div className={`w-2 h-2 rounded-full mt-2 shrink-0 ${trip.status === 'completed' ? 'bg-emerald-500' : trip.status === 'in_transit' ? 'bg-blue-500' : 'bg-amber-500'}`}></div>
                    <div className="flex-1">
                      <p className="text-sm font-bold text-slate-800 mb-0.5">{trip.origin} &rarr; {trip.destination}</p>
                      <p className="text-xs text-slate-500">Driver ID: {trip.driverId} • Trip #{trip.id.slice(0,6).toUpperCase()}</p>
                      <div className="mt-2 flex gap-2">
                        <span className="text-[10px] bg-slate-100 px-2 py-1 rounded border border-slate-200 uppercase font-bold text-slate-600">
                          {trip.status.replace('_', ' ')}
                        </span>
                        {trip.status === 'completed' && (
                          <button 
                            onClick={() => handleViewPod(trip.id)}
                            className="text-[10px] bg-blue-100 text-blue-700 px-2 py-1 rounded border border-blue-200 uppercase font-bold hover:bg-blue-200 transition-colors"
                          >
                            View POD Scan
                          </button>
                        )}
                        <button 
                          onClick={() => {
                             setChatDriverId(trip.driverId);
                             const driver = drivers.find(d => d.id === trip.driverId);
                             setChatDriverName(driver ? (driver.email || driver.id) : trip.driverId);
                          }}
                          className="text-[10px] bg-amber-100 text-amber-700 px-2 py-1 rounded border border-amber-200 uppercase font-bold hover:bg-amber-200 transition-colors flex items-center gap-1"
                        >
                          <MessageSquare size={12} /> Message Driver
                        </button>
                      </div>
                    </div>
                    <span className="text-xs font-mono text-slate-400">{typeof trip.createdAt === 'string' ? format(new Date(trip.createdAt), 'MMM d, yyyy') : 'No Date'}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
      )}

      {activeTab === 'maintenance' && (
      <div className="flex-1 overflow-y-auto px-8 pb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800 uppercase italic">Maintenance & Repair</h2>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mt-1">Truck and Trailer Service Job Cards</p>
          </div>
          <div className="flex items-center gap-3">
            <button 
              onClick={() => setIsScheduleMaintenanceOpen(true)}
              className="bg-amber-100 text-amber-700 hover:bg-amber-200 transition px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <Calendar size={14} /> Set Schedule
            </button>
            <button 
              onClick={() => setIsNewJobCardOpen(true)}
              className="bg-slate-900 text-white hover:bg-slate-800 transition px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <Plus size={14} /> New Job Card
            </button>
          </div>
        </div>

        {jobCards.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">
            <p className="text-slate-500 font-medium">No open maintenance job cards found.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {jobCards.map(job => (
              <div key={job.id} className="bg-white border border-slate-200 p-5 rounded-xl shadow-sm flex flex-col hover:border-amber-500 transition-colors">
                <div className="flex justify-between items-start mb-4">
                  <div>
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                      {job.vehicleType} ID: {job.vehicleId}
                    </span>
                    <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded inline-block ${job.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : job.status === 'pending' ? 'bg-slate-100 text-slate-700' : 'bg-amber-100 text-amber-700'}`}>
                      {job.status}
                    </span>
                  </div>
                  <span className="text-xs text-slate-400 font-mono text-right">
                    {typeof job.createdAt === 'string' ? format(new Date(job.createdAt), 'MMM d, yyyy') : ''}
                  </span>
                </div>
                <p className="text-sm font-semibold text-slate-800 mb-4 flex-1 line-clamp-3">
                  {job.description}
                </p>
                <div className="mb-4">
                  <button 
                    onClick={() => openHistory(job.vehicleId)}
                    className="text-[10px] text-amber-600 font-bold uppercase tracking-widest hover:text-amber-700 transition"
                  >
                    View History &rarr;
                  </button>
                </div>
                <div className="pt-4 border-t border-slate-100 mt-auto flex justify-between items-end">
                  <div>
                    <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Total Cost (Parts & Labor)</p>
                    <p className="text-lg font-bold text-slate-900">${job.totalCost || '0.00'}</p>
                  </div>
                  <button className="text-[10px] text-amber-600 font-bold uppercase hover:text-amber-700">Invoice &rarr;</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
      )}

      {activeTab === 'telematics' && (
      <div className="flex-1 overflow-y-auto px-8 pb-8">
        <div className="flex justify-between items-center mb-6">
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-800 uppercase italic">Fleet Telematics</h2>
            <p className="text-xs font-semibold tracking-wide text-slate-500 uppercase mt-1">Live OBD-II & Fuel Tracking</p>
          </div>
          {vehicles.length === 0 && (
            <button 
              onClick={async () => {
                const sampleVehicles = [
                  { vehicleId: 'TRK-901', type: 'Prime Mover', fuelLevel: 15 },
                  { vehicleId: 'TRK-902', type: 'Prime Mover', fuelLevel: 85 },
                  { vehicleId: 'TRK-905', type: 'Rigid Truck', fuelLevel: 42 }
                ];
                for (const v of sampleVehicles) {
                  await setDoc(doc(collection(db, 'vehicles')), v);
                }
                fetchVehicles();
              }}
              className="bg-amber-500 text-slate-900 hover:bg-amber-400 transition px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-widest flex items-center gap-2"
            >
              <Plus size={14} /> Simulate Data
            </button>
          )}
        </div>

        {vehicles.length === 0 ? (
          <div className="bg-white border border-slate-200 rounded-xl p-10 text-center shadow-sm">
            <p className="text-slate-500 font-medium">No telematics data available. Install OBD-II trackers or simulate data.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {vehicles.map(v => {
              const isLowFuel = v.fuelLevel && v.fuelLevel < 20;
              return (
                <div 
                  key={v.id} 
                  onClick={() => openHistory(v.vehicleId)}
                  className={`bg-white border p-5 rounded-xl shadow-sm flex flex-col transition-all cursor-pointer hover:shadow-md ${isLowFuel ? 'border-red-400' : 'border-slate-200 hover:border-amber-500'}`}
                >
                  <div className="flex justify-between items-start mb-4">
                    <div>
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block mb-1">
                        {v.type}
                      </span>
                      <span className="text-sm uppercase font-bold text-slate-900 block">
                        {v.vehicleId}
                      </span>
                    </div>
                    {isLowFuel && (
                      <span className="flex items-center gap-1 text-[10px] uppercase font-bold bg-red-100 text-red-700 px-2 py-1 rounded">
                        <AlertTriangle size={12} /> Low Fuel
                      </span>
                    )}
                  </div>
                  
                  <div className="mt-auto pt-4 flex flex-col gap-3">
                    <div>
                      <div className="flex justify-between items-end mb-2">
                         <div className="flex items-center gap-2">
                           <Battery size={16} className={isLowFuel ? "text-red-500" : "text-emerald-500"} />
                           <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fuel Level</span>
                         </div>
                         <span className={`text-lg font-bold ${isLowFuel ? "text-red-600" : "text-slate-900"}`}>{v.fuelLevel}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-2 overflow-hidden">
                        <div className={`h-2 rounded-full ${isLowFuel ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${v.fuelLevel}%` }}></div>
                      </div>
                    </div>

                    {v.nextMaintenanceDate && (
                      <div className="bg-slate-50 p-2.5 rounded border border-slate-100 flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Calendar size={14} className="text-amber-500" />
                          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Next Svc.</span>
                        </div>
                        <span className="text-xs font-mono font-medium text-slate-700">
                          {format(new Date(v.nextMaintenanceDate), 'MMM d, yyyy')}
                        </span>
                      </div>
                    )}
                  </div>
                  <div className="mt-4 pt-4 border-t border-slate-100 flex justify-end">
                    <span 
                      className="text-[10px] text-amber-600 font-bold uppercase tracking-widest hover:text-amber-700 transition"
                    >
                      View Details &rarr;
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
      )}

      <ChatModal 
        isOpen={!!chatDriverId} 
        onClose={() => setChatDriverId(null)} 
        driverId={chatDriverId || ''} 
        driverName={chatDriverName}
      />

      {isNewTripOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border text-slate-900 border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl">
            <h2 className="text-xl font-bold tracking-tight uppercase italic mb-6">Assign New Trip</h2>
            <div className="space-y-4">
              <div>
                 <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Origin Address</label>
                 <input 
                   type="text" 
                   value={newTrip.origin}
                   onChange={e => setNewTrip({...newTrip, origin: e.target.value})}
                   className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none" 
                   placeholder="E.g., Port Melbourne, VIC" 
                 />
              </div>
              <div>
                 <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Destination Address</label>
                 <input 
                   type="text" 
                   value={newTrip.destination}
                   onChange={e => setNewTrip({...newTrip, destination: e.target.value})}
                   className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none" 
                   placeholder="E.g., Dandenong South, VIC" 
                 />
              </div>
              <div>
                 <label className="block text-[10px] font-bold text-slate-400 mb-1 uppercase">Driver ID</label>
                 <select 
                   value={newTrip.driverId}
                   onChange={e => setNewTrip({...newTrip, driverId: e.target.value})}
                   className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2.5 text-sm focus:ring-2 focus:ring-slate-900 focus:outline-none" 
                 >
                   <option value="" disabled>Select a driver</option>
                   {drivers.map(driver => (
                     <option key={driver.id} value={driver.id}>
                       {driver.email || driver.id}
                     </option>
                   ))}
                 </select>
              </div>
            </div>
            <div className="flex justify-end gap-3 mt-8">
              <button 
                onClick={() => setIsNewTripOpen(false)}
                className="px-5 py-2.5 text-slate-500 hover:bg-slate-100 rounded-lg font-bold text-xs uppercase tracking-widest transition-colors"
              >
                Cancel
              </button>
              <button 
                onClick={handleCreateTrip}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-colors"
              >
                Create Trip
              </button>
            </div>
          </div>
        </div>
      )}

      {isPodModalOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border text-slate-900 border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button 
              onClick={() => setIsPodModalOpen(false)}
              className="absolute top-4 right-4 p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-full transition-colors"
            >
              <X size={20} />
            </button>
            
            <h2 className="text-xl font-bold tracking-tight uppercase italic mb-6 border-b border-slate-100 pb-4">Proof of Delivery</h2>
            
            {podLoading ? (
              <div className="py-10 text-center text-slate-500 font-medium">Loading POD details...</div>
            ) : selectedPod ? (
              <div className="space-y-6">
                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Delivery Photo</h3>
                  <div className="relative border border-slate-200 rounded-xl overflow-hidden bg-slate-50">
                    <img 
                      src={selectedPod.photoUrl} 
                      alt="POD" 
                      className="w-full h-auto max-h-[300px] object-cover"
                    />
                  </div>
                </div>

                <div>
                  <h3 className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Notes</h3>
                  <div className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-sm">
                    {selectedPod.notes || <span className="text-slate-400 italic">No notes provided.</span>}
                  </div>
                </div>

                {(selectedPod.gpsLat || selectedPod.gpsLng) && (
                  <div>
                    <h3 className="text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Location Data</h3>
                    <div className="flex items-center gap-2 text-xs font-mono text-slate-600 bg-slate-50 border border-slate-100 p-3 rounded-lg">
                      <MapPin size={14} className="text-emerald-500 shrink-0" />
                      {parseFloat(selectedPod.gpsLat).toFixed(6)}, {parseFloat(selectedPod.gpsLng).toFixed(6)}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="py-10 text-center text-slate-500">
                No proof of delivery found or an error occurred.
              </div>
            )}
            
            <div className="mt-8 pt-4 border-t border-slate-100 flex justify-end">
              <button 
                onClick={() => setIsPodModalOpen(false)}
                className="px-5 py-2.5 bg-slate-900 text-white rounded-lg font-bold text-xs uppercase tracking-widest hover:bg-slate-800 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {isAddUserOpen && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button onClick={() => setIsAddUserOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
               <X size={20} />
            </button>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6 uppercase italic flex items-center gap-2">
              <UserPlus size={20} className="text-amber-500" /> App Login Creation
            </h2>
            <form onSubmit={handleCreateUser} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">User Full Name</label>
                <input 
                  type="text" 
                  value={addUserForm.name}
                  onChange={e => setAddUserForm({...addUserForm, name: e.target.value})}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-400"
                  placeholder="e.g. John Doe"
                  required 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Email / Username</label>
                <input 
                  type="email" 
                  value={addUserForm.email}
                  onChange={e => setAddUserForm({...addUserForm, email: e.target.value})}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-400"
                  placeholder="e.g. jdoe@ozitrans.com"
                  required 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Temporary Password</label>
                <input 
                  type="password" 
                  value={addUserForm.password}
                  onChange={e => setAddUserForm({...addUserForm, password: e.target.value})}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 placeholder-slate-400"
                  placeholder="Minimum 6 characters"
                  minLength={6}
                  required 
                />
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Role Assignment</label>
                <select 
                  value={addUserForm.role}
                  onChange={e => setAddUserForm({...addUserForm, role: e.target.value})}
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  <option value="driver">Driver (Terminal Access)</option>
                  <option value="mechanic">Mechanic</option>
                  <option value="user">Customer / Third-Party</option>
                  <option value="admin">Administrator</option>
                </select>
              </div>
              <button disabled={userLoading} type="submit" className="mt-4 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-slate-900 p-3 rounded-lg font-bold text-sm uppercase tracking-widest transition-colors shadow-lg shadow-amber-500/20">
                {userLoading ? 'Creating User...' : 'Provision User Account'}
              </button>
            </form>
          </div>
        </div>
      )}

      {isNewJobCardOpen && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-xl max-w-lg w-full p-6 shadow-2xl relative">
            <button onClick={() => setIsNewJobCardOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X size={20} />
            </button>
            <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-6 uppercase italic flex items-center gap-2">
              <Plus size={24} className="text-red-600" /> Maintenance Order
            </h2>
            <form onSubmit={handleCreateJobCard} className="flex flex-col gap-5">
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Vehicle ID (Rego/Fleet No)</label>
                  <input type="text" value={jobCardForm.vehicleId} onChange={e => setJobCardForm({...jobCardForm, vehicleId: e.target.value})} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" required />
                </div>
                <div className="w-1/3">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Type</label>
                  <select value={jobCardForm.vehicleType} onChange={e => setJobCardForm({...jobCardForm, vehicleType: e.target.value})} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500 bg-white">
                    <option value="truck">Truck/Prime Mover</option>
                    <option value="trailer">Trailer</option>
                    <option value="dolly">Dolly</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Issue / Repair Description</label>
                <textarea value={jobCardForm.description} onChange={e => setJobCardForm({...jobCardForm, description: e.target.value})} className="w-full border border-slate-200 rounded-lg p-3 text-sm min-h-[100px] focus:outline-none focus:ring-2 focus:ring-red-500" required placeholder="Describe faults and requested repairs..."></textarea>
              </div>
              <div className="flex gap-4">
                <div className="flex-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Est. Parts Cost ($)</label>
                  <input type="number" step="0.01" value={jobCardForm.partsCost} onChange={e => setJobCardForm({...jobCardForm, partsCost: e.target.value})} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="0.00" />
                </div>
                <div className="flex-1">
                  <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-2">Est. Labor Cost ($)</label>
                  <input type="number" step="0.01" value={jobCardForm.laborCost} onChange={e => setJobCardForm({...jobCardForm, laborCost: e.target.value})} className="w-full border border-slate-200 rounded-lg p-3 text-sm focus:outline-none focus:ring-2 focus:ring-red-500" placeholder="0.00" />
                </div>
              </div>
              <button type="submit" className="mt-4 bg-red-600 hover:bg-red-700 text-white p-4 rounded-lg font-bold text-sm uppercase tracking-widest transition-colors shadow-lg shadow-red-600/20">
                Submit Job Card
              </button>
            </form>
          </div>
        </div>
      )}

      {isScheduleMaintenanceOpen && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <button onClick={() => setIsScheduleMaintenanceOpen(false)} className="absolute top-4 right-4 text-slate-400 hover:text-slate-800">
              <X size={20} />
            </button>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 mb-6 uppercase italic flex items-center gap-2">
              <Calendar size={20} className="text-amber-500" /> Set Schedule
            </h2>
            <form onSubmit={handleSetSchedule} className="flex flex-col gap-4">
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Vehicle</label>
                <select 
                  value={scheduleForm.vehicleDocId} 
                  onChange={e => setScheduleForm({...scheduleForm, vehicleDocId: e.target.value})} 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white" 
                  required
                >
                  <option value="" disabled>Select a vehicle</option>
                  {vehicles.map(v => (
                    <option key={v.id} value={v.id}>{v.vehicleId} ({v.type})</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Interval Type</label>
                <select 
                  value={scheduleForm.maintenanceInterval} 
                  onChange={e => setScheduleForm({...scheduleForm, maintenanceInterval: e.target.value})} 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500 bg-white"
                >
                  <option value="monthly">Monthly</option>
                  <option value="quarterly">Quarterly</option>
                  <option value="semi-annually">Semi-Annually</option>
                  <option value="annually">Annually</option>
                  <option value="mileage">Mileage-Based (e.g. 10k km)</option>
                </select>
              </div>
              <div>
                <label className="text-xs font-bold text-slate-500 uppercase tracking-widest block mb-1">Next Scheduled Date</label>
                <input 
                  type="date" 
                  value={scheduleForm.nextMaintenanceDate} 
                  onChange={e => setScheduleForm({...scheduleForm, nextMaintenanceDate: e.target.value})} 
                  className="w-full border border-slate-200 rounded-lg p-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
                  required 
                />
              </div>
              <button type="submit" className="mt-4 bg-amber-500 hover:bg-amber-600 text-slate-900 p-3 rounded-lg font-bold text-sm uppercase tracking-widest transition-colors shadow-lg shadow-amber-500/20">
                Save Schedule
              </button>
            </form>
          </div>
        </div>
      )}

      {historyModalVehicleId && (
        <div className="fixed inset-0 bg-slate-900/80 z-50 flex items-center justify-center p-4 backdrop-blur-sm">
          <div className="bg-white border border-slate-200 rounded-xl max-w-2xl w-full flex flex-col shadow-2xl relative max-h-[85vh] overflow-hidden">
            <div className="p-6 border-b border-slate-100 flex justify-between items-start shrink-0 bg-slate-50">
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-slate-900 mb-1 uppercase italic flex items-center gap-2">
                  Vehicle Details
                </h2>
                <div className="flex items-center gap-3">
                  <p className="text-xs font-bold text-slate-500 uppercase tracking-widest">{historyModalVehicleId}</p>
                  {(() => {
                    const v = vehicles.find(vec => vec.vehicleId === historyModalVehicleId);
                    if (!v) return null;
                    return (
                      <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest bg-slate-200 px-2 rounded">
                        {v.type}
                      </span>
                    )
                  })()}
                </div>
              </div>
              <button onClick={() => setHistoryModalVehicleId(null)} className="text-slate-400 hover:text-slate-800 transition">
                <X size={24} />
              </button>
            </div>

            {(() => {
              const v = vehicles.find(vec => vec.vehicleId === historyModalVehicleId);
              if (!v) return null;
              const isLowFuel = v.fuelLevel && v.fuelLevel < 20;
              return (
                <div className="p-6 border-b border-slate-100 shrink-0 flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-full bg-slate-100 flex items-center justify-center border border-slate-200">
                      <Battery size={24} className={isLowFuel ? "text-red-500" : "text-emerald-500"} />
                    </div>
                    <div>
                      <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Current Fuel Level</p>
                      <p className={`text-xl font-bold ${isLowFuel ? "text-red-600" : "text-slate-900"}`}>{v.fuelLevel}%</p>
                      {isLowFuel && <p className="text-[10px] uppercase font-bold text-red-600 mt-1">Refuel Required</p>}
                    </div>
                  </div>
                  <div className="w-1/2 bg-slate-100 rounded-full h-2 overflow-hidden">
                    <div className={`h-2 rounded-full ${isLowFuel ? 'bg-red-500' : 'bg-emerald-500'}`} style={{ width: `${v.fuelLevel}%` }}></div>
                  </div>
                </div>
              );
            })()}
            
            <div className="flex-1 overflow-y-auto p-6 bg-white gap-4 flex flex-col">
              <h3 className="text-sm font-bold tracking-tight text-slate-800 uppercase">Maintenance History</h3>
              {loadingHistory ? (
                <div className="flex justify-center p-8">
                  <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-red-600"></div>
                </div>
              ) : vehicleHistory.length === 0 ? (
                <p className="text-slate-500 p-8 text-center bg-slate-50 rounded-xl text-sm font-medium border border-dashed border-slate-200">No maintenance history found for this vehicle.</p>
              ) : (
                vehicleHistory.map(job => (
                  <div key={job.id} className="border border-slate-200 rounded-xl p-4 bg-slate-50 flex flex-col gap-2 hover:border-amber-300 transition-colors">
                    <div className="flex justify-between items-start">
                      <span className={`text-[10px] uppercase font-bold px-2 py-1 rounded inline-block ${job.status === 'completed' ? 'bg-emerald-100 text-emerald-700' : job.status === 'pending' ? 'bg-slate-200 text-slate-700' : 'bg-amber-100 text-amber-700'}`}>
                        {job.status}
                      </span>
                      <span className="text-xs text-slate-400 font-mono font-medium">
                        {typeof job.createdAt === 'string' ? format(new Date(job.createdAt), 'MMM d, yyyy') : ''}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium leading-relaxed">
                      {job.description}
                    </p>
                    <p className="text-xs font-bold text-slate-900 text-right mt-2 flex justify-between items-center border-t border-slate-200 pt-3">
                      <span className="text-[10px] text-slate-400 uppercase tracking-widest">Total Cost</span>
                      <span>${job.totalCost || '0.00'}</span>
                    </p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
