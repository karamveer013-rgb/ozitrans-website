/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from './lib/firebase';
import { useUserStore } from './store/userStore';

import Layout from './components/Layout';
import Landing from './pages/Landing';
import DriverDashboard from './pages/driver/DriverDashboard';
import AdminDashboard from './pages/admin/AdminDashboard';
import AIBotChat from './components/AIBotChat';

import TripDetails from './pages/driver/TripDetails';

export default function App() {
  const { setUser, setLoading, loading, user, role } = useUserStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (currentUser) {
        // Fetch role
        try {
          const userDoc = await getDoc(doc(db, 'users', currentUser.uid));
          if (userDoc.exists()) {
            setUser(currentUser, userDoc.data().role);
          } else {
            if (currentUser.email?.toLowerCase() === 'karamveer013@gmail.com') {
              setUser(currentUser, 'admin');
            } else {
              // Sign out unprovisioned users
              auth.signOut();
              setUser(null, null);
              alert("Your account has not been provisioned by an Admin. Please contact support.");
            }
          }
        } catch (e) {
          console.error(e);
          setUser(currentUser, 'driver'); // fallback
        }
      } else {
        setUser(null, null);
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, [setUser, setLoading]);

  if (loading) {
    return <div className="h-screen w-full flex items-center justify-center bg-gray-50 text-gray-400">Loading...</div>;
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Layout />}>
          <Route index element={<Landing />} />
          <Route path="driver/*">
            <Route index element={user && role === 'driver' ? <DriverDashboard /> : <Navigate to="/" />} />
            <Route path="trip/:id" element={user && role === 'driver' ? <TripDetails /> : <Navigate to="/" />} />
          </Route>
          <Route path="admin/*" element={user && role === 'admin' ? <AdminDashboard /> : <Navigate to="/" />} />
        </Route>
      </Routes>
      <AIBotChat />
    </BrowserRouter>
  );
}