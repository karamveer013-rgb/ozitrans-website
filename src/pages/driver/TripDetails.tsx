import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { doc, getDoc, updateDoc, setDoc, collection } from 'firebase/firestore';
import { db } from '../../lib/firebase';
import { useUserStore } from '../../store/userStore';
import { Camera, CheckCircle, ArrowLeft, Loader2, MapPin } from 'lucide-react';

export default function TripDetails() {
  const { id } = useParams();
  const { user } = useUserStore();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [photo, setPhoto] = useState<File | null>(null);
  const [photoPreview, setPhotoPreview] = useState<string | null>(null);
  const [notes, setNotes] = useState('');

  const handlePhotoCapture = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setPhoto(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  const getGPSLocation = (): Promise<{lat: number, lng: number}> => {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation not supported'));
      } else {
        navigator.geolocation.getCurrentPosition(
          (pos) => resolve({ lat: pos.coords.latitude, lng: pos.coords.longitude }),
          (err) => reject(err),
          { enableHighAccuracy: true }
        );
      }
    });
  };

  const handleSubmitPOD = async () => {
    if (!user || !id) return;
    
    // In a real app we upload to Firebase Storage to get a URL, 
    // We will simulate the URL or store a small base64 string for this prototype.
    setLoading(true);
    try {
      let location = { lat: 0, lng: 0 };
      try {
        location = await getGPSLocation();
      } catch (e) {
        console.warn("Could not get GPS");
      }

      // Generate POD Document
      const podRef = doc(collection(db, 'pods'));
      await setDoc(podRef, {
        tripId: id,
        driverId: user.uid,
        photoUrl: photoPreview || 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?w=400',
        signatureData: '',
        notes,
        gpsLat: location.lat,
        gpsLng: location.lng,
        createdAt: new Date().toISOString()
      });

      // Update Trip Status
      await updateDoc(doc(db, 'trips', id), {
        status: 'completed'
      });

      navigate('/driver');
    } catch (e) {
      console.error(e);
      alert("Failed to submit POD. See console for details.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-md mx-auto w-full px-4 py-8 bg-slate-50 min-h-full text-slate-900">
      <div className="flex items-center gap-4 mb-8">
        <button onClick={() => navigate('/driver')} className="p-2 bg-white rounded-full border border-slate-200 hover:bg-slate-100 transition-colors">
          <ArrowLeft size={20} />
        </button>
        <h1 className="text-xl font-bold uppercase tracking-tighter italic">Submit POD</h1>
      </div>

      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm mb-6">
        <div className="flex items-center justify-between mb-6 border-b border-slate-100 pb-4">
          <h3 className="font-bold text-slate-800 text-sm uppercase tracking-widest">Proof of Delivery</h3>
          <span className="text-[10px] font-mono text-blue-600 bg-blue-50 px-2 py-1 rounded font-bold border border-blue-100">TRIP #{id?.slice(0,6).toUpperCase()}</span>
        </div>
        
        <div className="mb-6">
          <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Delivery Photo</label>
          <div className="relative border-2 border-dashed border-slate-300 hover:border-slate-400 transition-colors rounded-xl bg-slate-50 flex flex-col items-center justify-center overflow-hidden aspect-video cursor-pointer">
            {photoPreview ? (
              <img src={photoPreview} alt="POD Preview" className="absolute inset-0 w-full h-full object-cover" />
            ) : (
              <div className="text-center p-6 text-slate-400">
                <Camera size={32} className="mx-auto mb-2 opacity-50" />
                <p className="text-[10px] uppercase font-bold tracking-widest">Tap to Scan Document</p>
              </div>
            )}
            <input 
              type="file" 
              accept="image/*" 
              capture="environment" 
              onChange={handlePhotoCapture}
              className="absolute inset-0 opacity-0 cursor-pointer"
            />
          </div>
        </div>

        <div className="mb-6">
          <label className="block text-[10px] font-bold text-slate-400 mb-2 uppercase tracking-widest">Delivery Notes (Optional)</label>
          <textarea 
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Left at front door, signed by John, etc."
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-3 text-sm focus:ring-2 focus:ring-slate-900 outline-none resize-none h-24 transition-all"
          />
        </div>

        <div className="flex items-center gap-2 text-[10px] uppercase font-bold tracking-widest text-emerald-700 bg-emerald-50 border border-emerald-100 p-3 rounded-lg mb-6">
          <MapPin size={16} className="shrink-0" />
          <span>GPS Location Tracking Active</span>
        </div>

        <button 
          onClick={handleSubmitPOD}
          disabled={loading || !photo}
          className={`w-full py-4 rounded-xl font-bold text-xs uppercase tracking-widest flex items-center justify-center gap-2 transition-colors ${loading || !photo ? 'bg-slate-200 text-slate-400 cursor-not-allowed' : 'bg-slate-900 hover:bg-slate-800 text-white shadow-md'}`}
        >
          {loading ? <Loader2 className="animate-spin" /> : <CheckCircle size={18} />}
          {loading ? 'Submitting Data...' : 'Submit Trip Data'}
        </button>
      </div>
    </div>
  );
}
