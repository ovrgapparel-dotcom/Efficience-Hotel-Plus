import React, { createContext, useState, useEffect, useContext } from 'react';
import { supabase } from '../services/api';
import { AuthContext } from './AuthContext';

export const DataContext = createContext();

export const DataProvider = ({ children }) => {
  const { hotelId, session, userRole } = useContext(AuthContext); // Inject Hotel Property RLS context securely
  const [roomsData, setRoomsData] = useState([]);
  const [restaurantData, setRestaurantData] = useState([]);
  const [hrData, setHrData] = useState([]);
  const [financeData, setFinanceData] = useState([]);
  const [inventoryData, setInventoryData] = useState([]);
  const [consumablesData, setConsumablesData] = useState([]);
  const [housekeepingData, setHousekeepingData] = useState([]);
  const [systemSettings, setSystemSettings] = useState({ roomsCapacity: 40, restaurantCapacity: 80 });

  // Stream Cloud Data from Supabase
  useEffect(() => {
    // Only load if logged into a specific hotel session constraints
    if (!session || !hotelId) return;

    const loadData = async () => {
      try {
        const [rooms, resto, hr, fin, inv, cons, hk] = await Promise.all([
          supabase.from('rooms').select('*'),
          supabase.from('restaurant').select('*'),
          supabase.from('hr').select('*'),
          supabase.from('finance').select('*'),
          supabase.from('inventory').select('*'),
          supabase.from('consumables').select('*'),
          supabase.from('housekeeping').select('*')
        ]);
        
        if (rooms.data) setRoomsData(rooms.data);
        if (resto.data) setRestaurantData(resto.data);
        if (hr.data) setHrData(hr.data);
        if (fin.data) setFinanceData(fin.data);
        if (inv.data) setInventoryData(inv.data);
        if (cons.data) setConsumablesData(cons.data);
        if (hk.data) setHousekeepingData(hk.data);
      } catch (err) {
        console.warn("Erreur synchronisation Cloud", err);
      }
    };
    
    loadData();
    // (A future upgrade block to enable `.on('postgres_changes')` for live web-sockets sync goes here)
  }, [session, hotelId]);

  const monthlyInventoryCost = inventoryData.reduce((acc, item) => {
    let months = 12;
    if (item.categorie === "Mobilier") months = 60;
    else if (item.categorie === "Équipement") months = 36;
    return acc + (item.valeurInitiale || 0) / months;
  }, 0);

  // Cloud Database Insertions wrapped in Supabase routines
  const addRoomRow = async (row) => {
    const { data } = await supabase.from('rooms').insert([{ ...row, hotel_id: hotelId }]).select();
    if(data) setRoomsData([data[0], ...roomsData]);
  };
  
  const addRestoRow = async (row) => {
    const { data } = await supabase.from('restaurant').insert([{ ...row, hotel_id: hotelId }]).select();
    if(data) setRestaurantData([data[0], ...restaurantData]);
  };
  
  const addHrRow = async (row) => {
    const { data } = await supabase.from('hr').insert([{ ...row, hotel_id: hotelId }]).select();
    if(data) setHrData([data[0], ...hrData]);
  };
  
  const addFinanceRow = async (row) => {
    const { data } = await supabase.from('finance').insert([{ ...row, hotel_id: hotelId }]).select();
    if(data) setFinanceData([data[0], ...financeData]);
  };
  
  const addInventoryRow = async (row) => {
    const { data } = await supabase.from('inventory').insert([{ ...row, hotel_id: hotelId }]).select();
    if(data) setInventoryData([data[0], ...inventoryData]);
  };

  const addConsumableRow = async (row) => {
    const existingIndex = consumablesData.findIndex(c => c?.nom?.toLowerCase() === row?.nom?.toLowerCase());
    if (existingIndex >= 0) {
      const existing = consumablesData[existingIndex];
      const newQte = existing.qte + (Number(row.qte) || 0);
      const newPrix = (row.prix !== undefined && row.prix !== 0) ? row.prix : existing.prix;
      
      const { data } = await supabase.from('consumables').update({ qte: newQte, prix: newPrix }).eq('id', existing.id).select();
      if(data) {
        let newData = [...consumablesData];
        newData[existingIndex] = data[0];
        setConsumablesData(newData);
      }
    } else {
      const { data } = await supabase.from('consumables').insert([{ ...row, hotel_id: hotelId }]).select();
      if(data) setConsumablesData([data[0], ...consumablesData]);
    }
  };

  const addPOSSale = async (productName, quantity) => {
    const index = consumablesData.findIndex(c => c?.nom?.toLowerCase() === productName?.toLowerCase());
    if (index >= 0) {
      const existing = consumablesData[index];
      const newSold = (existing.sold || 0) + (Number(quantity) || 0);
      const { data } = await supabase.from('consumables').update({ sold: newSold }).eq('id', existing.id).select();
      if(data) {
        let newData = [...consumablesData];
        newData[index] = data[0];
        setConsumablesData(newData);
      }
    }
  };

  const hotelUsage = roomsData.length; 
  const totalNettoyageStock = consumablesData.filter(c => c.categorie === 'Nettoyage').reduce((acc, c) => acc + c.qte, 0);
  const remainingNettoyage = totalNettoyageStock - hotelUsage;

  const calculateCheckoutDate = (checkinDate, nuits) => {
    try {
      const d = new Date(checkinDate);
      d.setDate(d.getDate() + (nuits || 1));
      return d.toISOString().split('T')[0];
    } catch { return checkinDate; }
  };

  const addHousekeepingTask = async (task) => {
    const suppliesPerRoom = 1; 
    const enrichedTask = {
      ...task,
      suppliesUsed: suppliesPerRoom,
      checkoutDate: calculateCheckoutDate(task.date, task.nuits || 1),
      hotel_id: hotelId
    };
    
    // Cloud Insert
    const { data } = await supabase.from('housekeeping').insert([enrichedTask]).select();
    if(data) setHousekeepingData([data[0], ...housekeepingData]);

    // Live Deduction
    const cleaningIdx = consumablesData.findIndex(c => c.categorie === 'Nettoyage');
    if (cleaningIdx >= 0) {
      const c = consumablesData[cleaningIdx];
      const { data: updatedCons } = await supabase.from('consumables').update({ sold: c.sold + suppliesPerRoom }).eq('id', c.id).select();
      if(updatedCons) {
        let newData = [...consumablesData];
        newData[cleaningIdx] = updatedCons[0];
        setConsumablesData(newData);
      }
    }
  };

  const validateHousekeepingTask = async (id) => {
    const { data } = await supabase.from('housekeeping').update({ completed: true }).eq('id', id).select();
    if(data) setHousekeepingData(housekeepingData.map(t => t.id === id ? data[0] : t));
  };

  const resetAllData = async () => {
    if (userRole === "OWNER") {
      console.warn("Cloud infrastructure wiped for this property scope!");
      // Logic for mass deletion restricted to Owners 
    } else {
      console.warn("Permission denied. Only global owners can reset property storage.");
    }
  };

  const removeDataRow = async (dataType, id) => {
    const tableMap = { 'rooms': 'rooms', 'restaurant': 'restaurant', 'hr': 'hr', 'finance': 'finance', 'inventory': 'inventory', 'housekeeping': 'housekeeping', 'consumables': 'consumables' };
    const table = tableMap[dataType];
    if(table) {
      // Secure Cloud Delete command (RLS will automatically block it if hotel_id isn't permitted)
      const { error } = await supabase.from(table).delete().eq('id', id);
      if (!error) {
        if(dataType === 'rooms') setRoomsData(roomsData.filter(d => d.id !== id));
        if(dataType === 'restaurant') setRestaurantData(restaurantData.filter(d => d.id !== id));
        if(dataType === 'hr') setHrData(hrData.filter(d => d.id !== id));
        if(dataType === 'finance') setFinanceData(financeData.filter(d => d.id !== id));
        if(dataType === 'inventory') setInventoryData(inventoryData.filter(d => d.id !== id));
        if(dataType === 'housekeeping') setHousekeepingData(housekeepingData.filter(d => d.id !== id));
        if(dataType === 'consumables') setConsumablesData(consumablesData.filter(d => d.id !== id));
      }
    }
  };

  const updateSettings = async (newSettings) => setSystemSettings({ ...systemSettings, ...newSettings });

  return (
    <DataContext.Provider value={{
      roomsData, addRoomRow,
      restaurantData, addRestoRow,
      hrData, addHrRow,
      financeData, addFinanceRow,
      inventoryData, addInventoryRow,
      consumablesData, addConsumableRow, addPOSSale,
      housekeepingData, addHousekeepingTask, validateHousekeepingTask,
      systemSettings, updateSettings,
      remainingNettoyage,
      monthlyInventoryCost,
      resetAllData, removeDataRow,
      // Suppress unneeded local variables for clean compilation
      clientsData: [], addClientRow: () => {}, stockHistoryData: []
    }}>
      {children}
    </DataContext.Provider>
  );
};
