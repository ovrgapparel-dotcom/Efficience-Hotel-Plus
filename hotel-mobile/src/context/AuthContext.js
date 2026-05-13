import React, { createContext, useState, useEffect } from 'react';
import { supabase } from '../services/api';

export const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [userRole, setUserRole] = useState(null); // 'OWNER' (multi-hotel tier), 'MANAGER', 'BARMAN'
  const [session, setSession] = useState(null);
  const [hotelId, setHotelId] = useState(null); // Physical property scope lockdown
  const [loading, setLoading] = useState(true);

  // Real-time Cloud Auth Listener
  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchUserRole(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchUserRole(session.user.id);
      } else {
        setUserRole(null);
        setHotelId(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  // Fetch specialized ERP claims securely from `profiles`
  const fetchUserRole = async (userId) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role, hotel_id')
        .eq('id', userId)
        .single();
        
      if (!error && data) {
         setUserRole(data.role);
         setHotelId(data.hotel_id);
      } else {
         // Fallback for development/testing phase until Postgres triggers are live
         setUserRole('MANAGER'); 
         setHotelId('dev-hotel-001');
      }
    } catch (e) {
      console.error(e);
      setUserRole('MANAGER');
    } finally {
      setLoading(false);
    }
  };

  const [pins, setPins] = useState({
    OWNER: '0000',
    MANAGER: '1234',
    RECEPTION: '2222',
    BARMAN: '3333',
    HOUSEKEEPING: '4444'
  });

  const updatePin = (role, newPin) => {
    setPins(prev => ({ ...prev, [role]: newPin }));
  };

  const switchRole = (role) => {
    setUserRole(role);
  };

  const loginWithEmail = async (email, password) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) throw error;
  };

  const logout = async () => {
    await supabase.auth.signOut();
  };

  return (
    <AuthContext.Provider value={{ userRole, session, hotelId, pins, updatePin, switchRole, isLoading: loading, loginWithEmail, logout }}>
      {children}
    </AuthContext.Provider>
  );
};
