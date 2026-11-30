import React from 'react';
import { PatientMobileApp } from '../components/patient-app/PatientMobileApp';

export const PatientMobileAppPage: React.FC = () => {
  return (
    <div className="h-[100dvh] w-full bg-[#F3F2EE] flex items-stretch justify-center overflow-hidden sm:h-auto sm:min-h-screen sm:bg-[#EBEAE5] sm:items-center sm:py-8 sm:overflow-y-auto">
      <PatientMobileApp />
    </div>
  );
};
