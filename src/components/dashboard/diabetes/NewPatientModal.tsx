import React, { useState } from 'react';
import { X, UserPlus, Check } from 'lucide-react';
import { registerRealDiabetesPatient, StoredDiabetesPatient } from '../../../lib/diabetesStore';

interface NewPatientModalProps {
  onClose: () => void;
  onPatientCreated: (patient: StoredDiabetesPatient) => void;
}

export const NewPatientModal: React.FC<NewPatientModalProps> = ({
  onClose,
  onPatientCreated,
}) => {
  const [name, setName] = useState('');
  const [cpf, setCpf] = useState('');
  const [phone, setPhone] = useState('');
  const [age, setAge] = useState('68');
  const [gender, setGender] = useState<'Feminino' | 'Masculino'>('Feminino');
  const [cityUf, setCityUf] = useState('Maringá/PR');
  const [diabetesType, setDiabetesType] = useState<
    'tipo1' | 'tipo2_sem_insulina' | 'tipo2_com_insulina' | 'pre_diabetes' | 'gestacional'
  >('tipo2_com_insulina');
  const [caregiverName, setCaregiverName] = useState('');
  const [caregiverRelation, setCaregiverRelation] = useState('Familiar');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const created = registerRealDiabetesPatient({
      name: name.trim(),
      cpfMasked: cpf.trim() || '000.000.000-00',
      phone: phone.trim() || '(44) 99999-9999',
      age: parseInt(age, 10) || 60,
      gender,
      cityUf,
      diabetesType,
      caregiverName: caregiverName.trim() || undefined,
      caregiverRelation: caregiverRelation.trim() || undefined,
    });

    onPatientCreated(created);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
      <div className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-2xl text-[#172A30] font-dm space-y-5 relative max-h-[90vh] overflow-y-auto">
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-[#586870] hover:text-[#172A30] hover:bg-[#F3F2EE] cursor-pointer"
          aria-label="Fechar"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#E5ECEF] text-[#0F3A45] flex items-center justify-center shrink-0">
            <UserPlus className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-lg font-bold font-jakarta text-[#0F3A45]">
              Cadastrar Paciente de Diabetes
            </h2>
            <p className="text-xs text-[#586870]">
              Cria o prontuário no painel e gera o link individual do app
            </p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#172A30] mb-1">
              Nome Completo do Paciente *
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
              className="w-full h-11 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-sm font-semibold text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              placeholder="Ex: Carmen Belarmino Vieira"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                CPF
              </label>
              <input
                type="text"
                value={cpf}
                onChange={(e) => setCpf(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                placeholder="Ex: 056.447.489-44"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                WhatsApp / Celular *
              </label>
              <input
                type="text"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                required
                className="w-full h-10 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-xs font-semibold text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                placeholder="(44) 99987-4993"
              />
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                Idade
              </label>
              <input
                type="number"
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full h-10 px-3.5 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                Gênero
              </label>
              <select
                value={gender}
                onChange={(e) => setGender(e.target.value as any)}
                className="w-full h-10 px-2 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              >
                <option value="Feminino">Feminino</option>
                <option value="Masculino">Masculino</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                Cidade/UF
              </label>
              <input
                type="text"
                value={cityUf}
                onChange={(e) => setCityUf(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#172A30] mb-1">
              Perfil Clínico de Diabetes
            </label>
            <select
              value={diabetesType}
              onChange={(e) => setDiabetesType(e.target.value as any)}
              className="w-full h-10 px-3 rounded-xl border border-[#C5D5D2] bg-white text-xs font-medium text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
            >
              <option value="tipo2_com_insulina">Diabetes Tipo 2 com Insulina e Pressão</option>
              <option value="tipo2_sem_insulina">Diabetes Tipo 2 sem Insulina</option>
              <option value="tipo1">Diabetes Tipo 1 (Intensivo)</option>
              <option value="pre_diabetes">Pré-diabetes / Estilo de Vida</option>
              <option value="gestacional">Diabetes Gestacional</option>
            </select>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1 border-t border-[#E0DFDA]">
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                Cuidador ou Familiar (Opcional)
              </label>
              <input
                type="text"
                value={caregiverName}
                onChange={(e) => setCaregiverName(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                placeholder="Ex: Ana (filha)"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#172A30] mb-1">
                Grau de Parentesco
              </label>
              <input
                type="text"
                value={caregiverRelation}
                onChange={(e) => setCaregiverRelation(e.target.value)}
                className="w-full h-10 px-3 rounded-xl border border-[#C5D5D2] bg-white text-xs text-[#172A30] focus:outline-none focus:ring-2 focus:ring-[#0F3A45]"
                placeholder="Ex: Filha / Esposo"
              />
            </div>
          </div>

          <div className="pt-3 flex items-center justify-end gap-3 border-t border-[#E0DFDA]">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-[#C5D5D2] text-xs font-semibold text-[#586870] hover:bg-[#F3F2EE] cursor-pointer"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-[#0F3A45] hover:bg-[#164653] text-white text-xs font-bold font-jakarta cursor-pointer shadow-xs"
            >
              Cadastrar Paciente
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
