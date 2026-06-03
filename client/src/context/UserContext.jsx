import { createContext, useContext, useMemo, useState } from 'react';

/** USM campus — Chuck & Lemon share this location (within 2km of each other's orders). */
const USM_LOCATION = { lat: 5.3565, lng: 100.2965 };

/** Kuala Lumpur — Kit Seng is far away; public orders at USM won't appear here. */
const KL_LOCATION = { lat: 3.139, lng: 101.6869 };

export const DEMO_ROLES = [
  {
    id: 'role_chuck',
    name: 'Chuck',
    location: USM_LOCATION,
    address: 'M01 Pintu2, Halaman Bukit Gambir 4, Gelugor, 11700',
    placeLabel: 'USM Campus',
  },
  {
    id: 'role_lemon',
    name: 'Lemon',
    location: USM_LOCATION,
    address: 'M01 Pintu2, Halaman Bukit Gambir 4, Gelugor, 11700',
    placeLabel: 'USM Campus',
  },
  {
    id: 'role_kit_seng',
    name: 'Kit Seng',
    location: KL_LOCATION,
    address: 'Kuala Lumpur City Centre, 50088 Kuala Lumpur',
    placeLabel: 'Kuala Lumpur',
  },
];

const STORAGE_KEY = 'fp_active_role';

function getStoredRole() {
  const storedId = localStorage.getItem(STORAGE_KEY);
  return DEMO_ROLES.find((r) => r.id === storedId) ?? DEMO_ROLES[0];
}

const UserContext = createContext(null);

export function UserProvider({ children }) {
  const [user, setUser] = useState(getStoredRole);

  const switchRole = (roleId) => {
    const role = DEMO_ROLES.find((r) => r.id === roleId);
    if (!role) return;
    localStorage.setItem(STORAGE_KEY, role.id);
    setUser(role);
    window.location.reload();
  };

  const value = useMemo(
    () => ({ user, switchRole, demoRoles: DEMO_ROLES, USM_LOCATION }),
    [user]
  );

  return <UserContext.Provider value={value}>{children}</UserContext.Provider>;
}

export function useUser() {
  const ctx = useContext(UserContext);
  if (!ctx) throw new Error('useUser must be used within UserProvider');
  return ctx;
}
