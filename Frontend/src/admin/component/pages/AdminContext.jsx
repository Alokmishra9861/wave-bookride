import React, { createContext, useState, useContext } from 'react';

const AdminContext = createContext();

export const useAdmin = () => useContext(AdminContext);

export const AdminProvider = ({ children }) => {
  const [admin, setAdmin] = useState({
    firstName: 'Admin',
    lastName: 'User',
    email: 'admin@ridebook.com',
    phone: '+1 (555) 123-4567',
    avatar: 'https://i.pravatar.cc/150?img=12',
    role: 'Super Admin'
  });

  const updateAdmin = (newData) => {
    setAdmin((prev) => ({ ...prev, ...newData }));
  };

  return (
    <AdminContext.Provider value={{ admin, updateAdmin }}>
      {children}
    </AdminContext.Provider>
  );
};