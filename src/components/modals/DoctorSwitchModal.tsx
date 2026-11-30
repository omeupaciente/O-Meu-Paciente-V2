import React from 'react';
import { X, Check, Stethoscope, Building2 } from 'lucide-react';
import { Doctor } from '../../types/patient';
import { DOCTORS } from '../../data/mockData';
import { DoctorLogo, formatDoctorRegistration } from '../common/DoctorLogo';

interface DoctorSwitchModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedDoctor: Doctor;
  onSelectDoctor: (doctor: Doctor) => void;
}

export const DoctorSwitchModal: React.FC<DoctorSwitchModalProps> = ({
  isOpen,
  onClose,
  selectedDoctor,
  onSelectDoctor,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#0A1A1E]/60 backdrop-blur-xs animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#EAE8E3] overflow-hidden animate-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-6 pb-4 border-b border-[#F0EFEA] flex items-start justify-between">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7B8B88] font-dm">
                Troca de Consultório
              </span>
            </div>
            <h2 className="text-lg font-bold text-[#172A30] font-jakarta">
              Selecione o médico
            </h2>
            <p className="text-xs text-[#586870] font-dm mt-0.5">
              Alternar visão para gerenciar respostas da pré-consulta
            </p>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-[#7B8B88] hover:text-[#172A30] hover:bg-[#F4F3EF] rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Doctor List */}
        <div className="p-5 space-y-2.5">
          {DOCTORS.map((doctor) => {
            const isSelected = selectedDoctor.id === doctor.id;
            return (
              <button
                key={doctor.id}
                onClick={() => {
                  onSelectDoctor(doctor);
                  onClose();
                }}
                className={`w-full text-left p-4 rounded-xl border transition-all flex items-center justify-between cursor-pointer group ${
                  isSelected
                    ? 'bg-[#F2F7F6] border-[#0F3A45] shadow-xs'
                    : 'bg-[#FFFFFF] hover:bg-[#FAF9F6] border-[#EAE8E3]'
                }`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  {doctor.logoPath ? (
                    <div className="min-w-0 space-y-1">
                      <DoctorLogo
                        logoPath={doctor.logoPath}
                        alt={doctor.name}
                        height={34}
                        variant="original"
                      />
                      <p className="text-[11px] font-medium text-[#586870] font-dm">
                        {formatDoctorRegistration(doctor.crm, doctor.rqe)}
                      </p>
                    </div>
                  ) : (
                    <>
                      <div
                        className={`w-10 h-10 rounded-full flex items-center justify-center font-bold text-xs shrink-0 transition-colors ${
                          isSelected
                            ? 'bg-[#0F3A45] text-white'
                            : 'bg-[#EAE8E3] text-[#4B6B60] group-hover:bg-[#E0DFDA]'
                        }`}
                      >
                        {doctor.name.split(' ').map((n) => n[0]).slice(0, 2).join('')}
                      </div>
                      <div>
                        <h3 className="text-sm font-bold text-[#172A30] font-jakarta group-hover:text-[#0F3A45]">
                          {doctor.name}
                        </h3>
                        <p className="text-xs text-[#586870] font-dm">
                          {doctor.subSpecialty || doctor.specialty} · {formatDoctorRegistration(doctor.crm, doctor.rqe)}
                        </p>
                      </div>
                    </>
                  )}
                </div>

                <div className="flex items-center gap-2.5">
                  {doctor.unreadCount && doctor.unreadCount > 0 ? (
                    <span className="text-[11px] font-bold px-2.5 py-1 rounded-full bg-[#E8F1F3] text-[#134E5E] border border-[#D0E2E5]">
                      {doctor.unreadCount} novas
                    </span>
                  ) : null}
                  {isSelected && (
                    <div className="w-5 h-5 rounded-full bg-[#0F3A45] text-white flex items-center justify-center shrink-0">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </div>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* Footer info: Secretary Context */}
        <div className="p-4 bg-[#F8F7F4] border-t border-[#F0EFEA] flex items-center justify-between text-xs font-dm text-[#586870]">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-[#0F3A45] text-white flex items-center justify-center text-[10px] font-bold">
              JP
            </div>
            <span>Conectada como <strong>Juliana Prado</strong> (Secretária)</span>
          </div>
          <button
            onClick={onClose}
            className="text-xs font-semibold text-[#0F3A45] hover:underline cursor-pointer"
          >
            Fechar
          </button>
        </div>
      </div>
    </div>
  );
};
