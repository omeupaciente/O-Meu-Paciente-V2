import React, { useEffect, useState } from 'react';
import { supabase } from '../lib/supabaseClient';
import { SELECTED_DOCTOR_STORAGE_KEY } from '../hooks/useSelectedDoctor';

export interface DoctorOption {
  id: string;
  display_name: string;
  article?: string;
  specialty?: string | null;
  crm?: string | null;
  active?: boolean;
}

interface DoctorSecretariesRow {
  doctor_id: string;
  doctors: DoctorOption | DoctorOption[] | null;
}

interface DoctorSelectorProps {
  onSelectDoctor?: (doctorId: string) => void;
  className?: string;
}

export const DoctorSelector: React.FC<DoctorSelectorProps> = ({ onSelectDoctor, className = '' }) => {
  const [doctors, setDoctors] = useState<DoctorOption[]>([]);
  const [selectedId, setSelectedId] = useState<string>(() => {
    if (typeof window === 'undefined') return '';
    return localStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY) || '';
  });
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchLinkedDoctors() {
      setLoading(true);
      setError(null);

      try {
        if (!supabase) {
          throw new Error('Configuração do Supabase ausente neste ambiente.');
        }

        // Busca médicos vinculados à secretária autenticada via doctor_secretaries -> doctors
        const { data, error: queryError } = await supabase
          .from('doctor_secretaries')
          .select(`
            doctor_id,
            doctors (
              id,
              display_name,
              article,
              specialty,
              crm,
              active
            )
          `);

        if (queryError) {
          throw queryError;
        }

        if (isMounted && data) {
          const list: DoctorOption[] = [];
          for (const item of (data as unknown as DoctorSecretariesRow[])) {
            const doc = Array.isArray(item.doctors) ? item.doctors[0] : item.doctors;
            if (doc && (doc.active === undefined || doc.active === true)) {
              list.push(doc);
            }
          }

          setDoctors(list);

          const currentSaved = localStorage.getItem(SELECTED_DOCTOR_STORAGE_KEY) || '';
          if (list.length > 0) {
            const match = list.find((d) => d.id === currentSaved);
            if (!match && list[0]) {
              const defaultId = list[0].id;
              setSelectedId(defaultId);
              localStorage.setItem(SELECTED_DOCTOR_STORAGE_KEY, defaultId);
              window.dispatchEvent(new Event('selected_doctor_changed'));
              if (onSelectDoctor) onSelectDoctor(defaultId);
            } else if (match) {
              setSelectedId(match.id);
            }
          }
        }
      } catch (err: unknown) {
        if (isMounted) {
          const msg = err instanceof Error ? err.message : 'Erro ao buscar médicos vinculados';
          setError(msg);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchLinkedDoctors();

    return () => {
      isMounted = false;
    };
  }, [onSelectDoctor]);

  const handleDoctorChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newId = e.target.value;
    setSelectedId(newId);
    if (newId) {
      localStorage.setItem(SELECTED_DOCTOR_STORAGE_KEY, newId);
    } else {
      localStorage.removeItem(SELECTED_DOCTOR_STORAGE_KEY);
    }
    window.dispatchEvent(new Event('selected_doctor_changed'));
    if (onSelectDoctor) {
      onSelectDoctor(newId);
    }
  };

  if (loading) {
    return <div className={`text-sm text-stone-500 ${className}`}>Carregando médicos vinculados...</div>;
  }

  if (error) {
    return (
      <div className={`text-sm text-red-600 bg-red-50 p-2 rounded border border-red-200 ${className}`}>
        {error}
      </div>
    );
  }

  if (doctors.length === 0) {
    return (
      <div className={`text-sm text-stone-500 italic ${className}`}>
        Nenhum médico vinculado encontrado para esta secretária.
      </div>
    );
  }

  return (
    <div className={`doctor-selector flex flex-col gap-1.5 ${className}`}>
      <label htmlFor="selected_doctor_id" className="text-xs font-semibold uppercase tracking-wider text-stone-600">
        Selecionar Médico
      </label>
      <select
        id="selected_doctor_id"
        value={selectedId}
        onChange={handleDoctorChange}
        className="block w-full rounded border border-stone-300 bg-white px-3 py-2 text-sm text-stone-800 shadow-sm focus:border-emerald-600 focus:outline-none"
      >
        <option value="">Selecione um médico...</option>
        {doctors.map((doctor) => {
          const prefix = doctor.article === 'a' ? 'Dra.' : 'Dr.';
          const extra = [doctor.specialty, doctor.crm ? `CRM ${doctor.crm}` : null].filter(Boolean).join(' • ');
          return (
            <option key={doctor.id} value={doctor.id}>
              {prefix} {doctor.display_name} {extra ? `(${extra})` : ''}
            </option>
          );
        })}
      </select>
    </div>
  );
};

export default DoctorSelector;
