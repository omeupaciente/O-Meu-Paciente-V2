import React, { useState } from 'react';
import { X, Droplet, Activity, Syringe, Check } from 'lucide-react';
import { GlucoseMoment } from '../../../types/diabetesApp';
import { addDoctorMeasurement } from '../../../lib/diabetesStore';

interface AddMeasurementModalProps {
  patientId: string;
  patientName: string;
  onClose: () => void;
  onSuccess: () => void;
}

export const AddMeasurementModal: React.FC<AddMeasurementModalProps> = ({
  patientId,
  patientName,
  onClose,
  onSuccess,
}) => {
  const [type, setType] = useState<'glucose' | 'pressure' | 'insulin'>('glucose');

  // Glicemia fields
  const [glucoseValue, setGlucoseValue] = useState<string>('125');
  const [glucoseMoment, setGlucoseMoment] = useState<GlucoseMoment>('antes_almoco');

  // Pressão fields
  const [systolic, setSystolic] = useState<string>('120');
  const [diastolic, setDiastolic] = useState<string>('80');

  // Insulina fields
  const [insulinName, setInsulinName] = useState<string>('NPH');
  const [insulinDose, setInsulinDose] = useState<string>('14');

  const [note, setNote] = useState<string>('Medição aferida no consultório');
  const [isSaved, setIsSaved] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (type === 'glucose') {
      const val = parseInt(glucoseValue, 10);
      if (isNaN(val) || val <= 0) return;
      addDoctorMeasurement(patientId, 'glucose', {
        value: val,
        moment: glucoseMoment,
        note,
      });
    } else if (type === 'pressure') {
      const sys = parseInt(systolic, 10);
      const dia = parseInt(diastolic, 10);
      if (isNaN(sys) || isNaN(dia) || sys <= 0 || dia <= 0) return;
      addDoctorMeasurement(patientId, 'pressure', {
        systolic: sys,
        diastolic: dia,
        note,
      });
    } else {
      const dose = parseInt(insulinDose, 10);
      if (isNaN(dose) || dose <= 0) return;
      addDoctorMeasurement(patientId, 'insulin', {
        insulinName,
        insulinDose: dose,
        note,
      });
    }

    setIsSaved(true);
    setTimeout(() => {
      onSuccess();
      onClose();
    }, 700);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl text-[#172A30] font-dm space-y-5 relative">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#F3F2EE] cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <span className="text-[11px] font-bold uppercase tracking-wider text-[#3B5C51] bg-[#EAEFEA] px-2.5 py-0.5 rounded-md">
            Registro Clínico
          </span>
          <h2 className="text-lg font-bold font-jakarta text-[#0F3A45] mt-1.5">
            Registrar Medição Médica
          </h2>
          <p className="text-xs text-[#586870]">
            Paciente: <strong className="text-[#172A30]">{patientName}</strong>
          </p>
        </div>

        {/* Tipo de medição */}
        <div className="grid grid-cols-3 gap-2">
          <button
            type="button"
            onClick={() => setType('glucose')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-semibold font-jakarta transition-all cursor-pointer ${
              type === 'glucose'
                ? 'border-[#0F3A45] bg-[#E5ECEF] text-[#0F3A45] shadow-xs'
                : 'border-[#E0DFDA] text-[#586870] hover:bg-[#FBFBF9]'
            }`}
          >
            <Droplet className="w-4 h-4 text-[#0F3A45]" />
            <span>Glicemia</span>
          </button>

          <button
            type="button"
            onClick={() => setType('pressure')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-semibold font-jakarta transition-all cursor-pointer ${
              type === 'pressure'
                ? 'border-[#3B5C51] bg-[#EAEFEA] text-[#24463A] shadow-xs'
                : 'border-[#E0DFDA] text-[#586870] hover:bg-[#FBFBF9]'
            }`}
          >
            <Activity className="w-4 h-4 text-[#3B5C51]" />
            <span>Pressão</span>
          </button>

          <button
            type="button"
            onClick={() => setType('insulin')}
            className={`p-3 rounded-xl border flex flex-col items-center gap-1.5 text-xs font-semibold font-jakarta transition-all cursor-pointer ${
              type === 'insulin'
                ? 'border-[#0F3A45] bg-[#E5ECEF] text-[#0F3A45] shadow-xs'
                : 'border-[#E0DFDA] text-[#586870] hover:bg-[#FBFBF9]'
            }`}
          >
            <Syringe className="w-4 h-4 text-[#0F3A45]" />
            <span>Insulina</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4 pt-1">
          {type === 'glucose' && (
            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-[#172A30] mb-1">
                  Valor da Glicemia (mg/dL)
                </label>
                <div className="relative">
                  <input
                    type="number"
                    min="30"
                    max="600"
                    value={glucoseValue}
                    onChange={(e) => setGlucoseValue(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-base font-bold font-jakarta text-[#0F3A45] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                    placeholder="Ex: 125"
                  />
                  <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#586870]">
                    mg/dL
                  </span>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-[#172A30] mb-1">
                  Momento
                </label>
                <select
                  value={glucoseMoment}
                  onChange={(e) => setGlucoseMoment(e.target.value as GlucoseMoment)}
                  className="w-full h-11 px-3 rounded-xl border border-[#C5D5D2] bg-white text-xs font-medium text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                >
                  <option value="antes_cafe">Antes do café (Jejum)</option>
                  <option value="depois_cafe">Depois do café</option>
                  <option value="antes_almoco">Antes do almoço</option>
                  <option value="depois_almoco">Depois do almoço</option>
                  <option value="antes_jantar">Antes do jantar</option>
                  <option value="depois_jantar">Depois do jantar</option>
                </select>
              </div>
            </div>
          )}

          {type === 'pressure' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#172A30] mb-1">
                    Sistólica (Máxima)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="60"
                      max="260"
                      value={systolic}
                      onChange={(e) => setSystolic(e.target.value)}
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-base font-bold font-jakarta text-[#0F3A45] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                      placeholder="120"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#586870]">
                      mmHg
                    </span>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172A30] mb-1">
                    Diastólica (Mínima)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="40"
                      max="160"
                      value={diastolic}
                      onChange={(e) => setDiastolic(e.target.value)}
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-base font-bold font-jakarta text-[#0F3A45] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                      placeholder="80"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[11px] text-[#586870]">
                      mmHg
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {type === 'insulin' && (
            <div className="space-y-3">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-[#172A30] mb-1">
                    Tipo de Insulina
                  </label>
                  <input
                    type="text"
                    value={insulinName}
                    onChange={(e) => setInsulinName(e.target.value)}
                    required
                    className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-xs font-semibold text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                    placeholder="Ex: NPH ou Lantus"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-[#172A30] mb-1">
                    Dose Aplicada (UI)
                  </label>
                  <div className="relative">
                    <input
                      type="number"
                      min="1"
                      max="100"
                      value={insulinDose}
                      onChange={(e) => setInsulinDose(e.target.value)}
                      required
                      className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-base font-bold font-jakarta text-[#0F3A45] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                      placeholder="14"
                    />
                    <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-[#586870]">
                      UI
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-semibold text-[#172A30] mb-1">
              Observação Clínica
            </label>
            <input
              type="text"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              className="w-full h-10 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              placeholder="Ex: Medição aferida no consultório"
            />
          </div>

          <div className="pt-2 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#C5D5D2] text-xs font-semibold text-[#586870] hover:bg-[#F3F2EE] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              disabled={isSaved}
              className="px-5 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#164653] text-white text-xs font-bold font-jakarta flex items-center gap-1.5 cursor-pointer shadow-xs"
            >
              {isSaved ? (
                <>
                  <Check className="w-4 h-4 text-[#7BD4C2]" />
                  <span>Registrado!</span>
                </>
              ) : (
                <span>Salvar no Prontuário</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
