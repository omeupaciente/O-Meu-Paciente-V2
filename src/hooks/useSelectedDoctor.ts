import { useState, useEffect } from 'react';

export const SELECTED_DOCTOR_STORAGE_KEY = 'selected_doctor_id';

/**
 * Hook que lê selected_doctor_id do localStorage e retorna o id ou null.
 * Sincroniza alterações de armazenamento locais e entre janelas/abas.
 */
export function useSelectedDoctor(): string | null {
  const [selectedDoctorId, setSelectedDoctorId] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    return localStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY);
  });

  useEffect(() => {
    const handleStorageChange = () => {
      if (typeof window !== 'undefined') {
        setSelectedDoctorId(localStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY));
      }
    };

    window.addEventListener('storage', handleStorageChange);
    window.addEventListener('selected_doctor_changed', handleStorageChange);

    return () => {
      window.removeEventListener('storage', handleStorageChange);
      window.removeEventListener('selected_doctor_changed', handleStorageChange);
    };
  }, []);

  return selectedDoctorId;
}

export default useSelectedDoctor;
