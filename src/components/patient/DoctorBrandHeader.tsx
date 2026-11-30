import React from 'react';
import { Doctor } from '../../types/patient';
import {
  CAROLINA_LOGO_PATH,
  DoctorLogo,
  formatDoctorRegistration,
} from '../common/DoctorLogo';

export interface DoctorThemeConfig {
  headerBg: string;
  headerBorder: string;
  headerBadgeBg: string;
  headerBadgeBorder: string;
  headerBadgeDot: string;
  accentColor: string; // for title underline and progress highlight
  accentColorHex: string;
  primaryButtonBg: string;
  primaryButtonHover: string;
  activePillBg: string;
  activePillText: string;
  textColor: string;
  pageBg: string;
}

export function getDoctorTheme(_doctor?: Doctor): DoctorThemeConfig {
  // Padrão O Meu Paciente: Identidade visual única e unificada para todos os médicos.
  // Apenas o avatar/logo e dados profissionais (CRM/especialidade) variam.
  return {
    headerBg: 'bg-[#0F3A45]',
    headerBorder: 'border-[#0A2E36]',
    headerBadgeBg: 'bg-[#0A2E36]',
    headerBadgeBorder: 'border-[#144754]',
    headerBadgeDot: 'bg-[#C9A47C]',
    accentColor: 'bg-[#0F3A45]',
    accentColorHex: '#0F3A45',
    primaryButtonBg: 'bg-[#0F3A45] hover:bg-[#0A2E36]',
    primaryButtonHover: 'hover:bg-[#0A2E36]',
    activePillBg: 'bg-[#0F3A45] text-white border-[#0F3A45]',
    activePillText: 'text-white',
    textColor: 'text-[#172A30]',
    pageBg: 'bg-[#F7F6F2]',
  };
}

interface DoctorBrandHeaderProps {
  doctor: Doctor;
  formTitle: string;
  subtitle?: string;
  isFirstScreen?: boolean;
}

/**
 * Dra. Carolina Ritzmann Ziliotto's official monogram SVG in white.
 * Circular outer loop 'C' enclosing the stylized 'R' in pure white on transparent background.
 */
export const CarolinaWhiteLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="146.47 214.67 136.56 165.21"
    className={className}
    role="img"
    aria-label="Dra. Carolina Ritzmann Ziliotto"
    fill="currentColor"
  >
    <path
      fill="#FFFFFF"
      d="M 181.316406 351.519531 L 181.332031 352.003906 C 181.339844 352.25 181.351562 352.5625 181.363281 352.878906 C 178.5625 350.472656 176.019531 348.023438 173.722656 345.449219 C 167.617188 338.628906 162.933594 330.808594 159.808594 322.203125 C 157.726562 316.484375 156.363281 310.449219 155.640625 303.757812 C 155.480469 302.253906 155.433594 300.707031 155.386719 299.066406 C 155.359375 298.203125 155.335938 297.339844 155.292969 296.472656 C 155.113281 292.816406 155.472656 289.105469 155.855469 285.621094 C 156.402344 280.664062 157.464844 275.71875 159.015625 270.929688 C 159.601562 269.125 160.332031 267.253906 161.226562 265.230469 C 164.453125 265.207031 168.785156 265.1875 171.15625 265.183594 C 184.539062 265.144531 197.925781 265.148438 211.304688 265.152344 L 225.957031 265.15625 C 227.539062 265.15625 228.199219 265.597656 228.59375 265.984375 C 228.707031 266.175781 228.757812 266.929688 228.335938 267.527344 C 225.738281 271.199219 195.441406 315.136719 194.148438 317.007812 L 193.960938 317.28125 C 190.855469 321.792969 187.644531 326.457031 185.421875 331.828125 C 183.316406 336.921875 180.949219 343.757812 181.316406 351.519531 M 167.664062 253.289062 C 172.636719 245.71875 178.507812 239.714844 185.621094 234.929688 C 191.5625 230.9375 197.628906 228.082031 204.160156 226.203125 C 208.375 224.992188 212.6875 224.171875 216.980469 223.761719 C 220.320312 223.445312 223.332031 223.371094 226.195312 223.53125 C 230.253906 223.765625 234.179688 224.324219 237.863281 225.199219 C 243.175781 226.457031 247.082031 227.777344 250.53125 229.480469 C 254.988281 231.683594 258.96875 234.453125 262.355469 237.703125 C 266.230469 241.425781 269.113281 245.5625 271.171875 250.355469 C 274.085938 257.152344 274.929688 264.285156 273.675781 271.566406 C 272.925781 275.902344 271.300781 280.074219 268.835938 283.96875 C 267.160156 286.625 264.84375 289.121094 261.324219 292.066406 C 257.722656 295.082031 253.613281 297.382812 248.761719 299.101562 C 245.71875 300.179688 242.613281 300.949219 239.535156 301.386719 C 236.949219 301.753906 234.804688 301.972656 232.789062 302.074219 C 231.964844 302.113281 226.996094 302.273438 225.746094 302.277344 C 223.328125 302.285156 219.917969 302.285156 216.488281 302.285156 L 214.972656 302.285156 C 223.859375 289.402344 234.082031 274.605469 235.503906 272.59375 C 238.320312 268.609375 238.023438 262.992188 234.828125 259.8125 C 232.539062 257.53125 229.554688 256.378906 225.957031 256.378906 L 211.308594 256.375 C 197.914062 256.371094 184.523438 256.363281 171.132812 256.40625 C 169.769531 256.40625 167.753906 256.414062 165.671875 256.425781 C 166.273438 255.429688 166.933594 254.398438 167.664062 253.289062 M 271.226562 358.519531 C 270.472656 359.03125 269.722656 359.539062 268.964844 360.007812 C 264.058594 363.046875 259.386719 365.3125 254.679688 366.925781 C 250.53125 368.351562 246.238281 369.417969 241.914062 370.101562 C 238.476562 370.648438 235.101562 370.972656 231.886719 371.078125 C 229.113281 371.164062 226.160156 371.03125 222.589844 370.660156 C 219.816406 370.371094 217.011719 369.917969 214.261719 369.324219 C 208.726562 368.125 203.523438 366.359375 198.796875 364.082031 C 197.484375 363.449219 194.707031 361.9375 192.03125 360.394531 C 190.285156 357.285156 190.160156 353.472656 190.109375 351.757812 L 190.085938 351.101562 C 189.863281 346.402344 190.925781 341.492188 193.535156 335.183594 C 195.402344 330.671875 198.214844 326.585938 201.191406 322.257812 L 201.378906 321.988281 C 201.480469 321.84375 204.59375 317.324219 208.914062 311.066406 C 211.144531 311.066406 213.824219 311.066406 216.488281 311.0625 C 219.929688 311.0625 223.34375 311.0625 225.769531 311.054688 C 225.894531 311.054688 226.078125 311.054688 226.25 311.050781 C 227.457031 315.9375 229.332031 320.941406 232.027344 326.269531 C 235.40625 332.953125 239.804688 338.675781 245.101562 343.269531 C 251.367188 348.703125 258.871094 352.609375 267.40625 354.875 C 268.714844 355.222656 269.984375 355.496094 271.226562 355.722656 L 271.226562 346.757812 C 270.707031 346.636719 270.195312 346.53125 269.65625 346.386719 C 262.324219 344.441406 256.171875 341.253906 250.855469 336.640625 C 246.363281 332.738281 242.765625 328.050781 239.863281 322.308594 C 237.800781 318.230469 236.277344 314.40625 235.222656 310.710938 C 236.925781 310.574219 238.730469 310.371094 240.773438 310.078125 C 244.425781 309.558594 248.101562 308.648438 251.691406 307.375 C 257.464844 305.332031 262.601562 302.445312 266.960938 298.796875 C 269.816406 296.40625 273.457031 293.089844 276.257812 288.660156 C 279.339844 283.785156 281.382812 278.535156 282.328125 273.058594 C 283.875 264.078125 282.835938 255.273438 279.238281 246.890625 C 276.742188 241.082031 273.109375 235.859375 268.4375 231.375 C 264.402344 227.496094 259.683594 224.210938 254.417969 221.609375 C 250.351562 219.601562 245.871094 218.074219 239.890625 216.65625 C 235.707031 215.664062 231.265625 215.027344 226.699219 214.769531 C 223.382812 214.578125 219.933594 214.664062 216.144531 215.023438 C 211.316406 215.484375 206.46875 216.40625 201.734375 217.765625 C 194.410156 219.867188 187.34375 223.195312 180.722656 227.648438 C 172.734375 233.019531 165.871094 240.023438 160.324219 248.46875 C 158.867188 250.691406 157.339844 253.101562 156.042969 255.699219 L 154.863281 258.097656 C 153.015625 261.863281 151.683594 265.082031 150.664062 268.226562 C 148.929688 273.582031 147.742188 279.113281 147.128906 284.660156 C 146.726562 288.328125 146.3125 292.601562 146.523438 296.902344 C 146.5625 297.710938 146.585938 298.519531 146.609375 299.328125 C 146.660156 301.0625 146.714844 302.855469 146.914062 304.695312 C 147.710938 312.101562 149.230469 318.808594 151.554688 325.203125 C 155.066406 334.863281 160.324219 343.644531 167.179688 351.304688 C 170.921875 355.488281 175.15625 359.378906 180.121094 363.195312 C 183.164062 365.726562 193.253906 371.15625 194.984375 371.992188 C 200.335938 374.566406 206.195312 376.558594 212.402344 377.902344 C 215.464844 378.566406 218.585938 379.066406 221.679688 379.390625 C 224.855469 379.722656 227.621094 379.882812 230.222656 379.882812 C 230.878906 379.882812 231.523438 379.871094 232.164062 379.851562 C 235.746094 379.738281 239.488281 379.375 243.289062 378.773438 C 248.113281 378.011719 252.902344 376.820312 257.527344 375.230469 C 262.089844 373.664062 266.597656 371.542969 271.226562 368.855469 Z M 271.226562 358.519531 "
  />
</svg>
);

/**
 * Dr. Rodrigo Ziliotto's official monogram in pure white.
 * Uses the authentic high-resolution asset with transparent background (filter: brightness(0) invert(1)).
 * Guaranteed zero black box background.
 */
export const RodrigoWhiteLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <img
    src="/assets/aistudio/1_363af023.png"
    alt="Dr. Rodrigo Ziliotto"
    className={`${className} object-contain`}
    style={{ filter: 'brightness(0) invert(1)' }}
  />
);

/**
 * Dr. Rodrigo Ziliotto's official monogram in original sand/gold tone (/assets/aistudio/1_363af023.png).
 */
export const RodrigoGoldLogo: React.FC<{ className?: string }> = ({ className = 'w-9 h-9' }) => (
  <img
    src="/assets/aistudio/1_363af023.png"
    alt="Dr. Rodrigo Ziliotto"
    className={`${className} object-contain`}
  />
);

/**
 * Brand symbol "Acolhido" in white for other doctors (Padrão O Meu Paciente).
 */
export const OmpWhiteLogo: React.FC<{ className?: string }> = ({ className = 'w-8 h-8' }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    viewBox="3.00 15.10 93.90 68.00"
    className={className}
    role="img"
    aria-label="O Meu Paciente"
  >
    <g transform="translate(0 4)">
      <path
        fill="#FFFFFF"
        d="M70.6 76.3 C84.1 72.2 96.6 60.9 96.8 45.9 C97.1 30.9 84.1 20.9 67.8 21.6 C51.6 22.2 39.1 35.9 27.2 56.3 C36.6 48.4 46.6 35.9 61.6 35.3 C74.1 34.7 83.4 43.4 83.4 55.9 C83.4 65.9 78.4 72.2 70.6 76.3 Z"
      />
      <path
        fill="#D1E0DC"
        d="M29.4 23.7 C15.9 27.8 3.4 39.1 3.2 54.1 C2.9 69.1 15.9 79.1 32.2 78.4 C48.4 77.8 60.9 64.1 72.8 43.7 C63.4 51.6 53.4 64.1 38.4 64.7 C25.9 65.3 16.6 56.6 16.6 44.1 C16.6 34.1 21.6 27.8 29.4 23.7 Z"
      />
      <circle fill="#FFFFFF" cx="40.9" cy="19.7" r="8.6" />
    </g>
  </svg>
);

export const DoctorBrandHeader: React.FC<DoctorBrandHeaderProps> = ({
  doctor,
  formTitle,
  subtitle,
  isFirstScreen = false,
}) => {
  const isCarolina = doctor.name.toLowerCase().includes('carolina');
  const isRodrigo = doctor.name.toLowerCase().includes('rodrigo');
  const theme = getDoctorTheme(doctor);
  const logoPath = doctor.logoPath || (isCarolina ? CAROLINA_LOGO_PATH : null);
  const registration = formatDoctorRegistration(
    doctor.crm || (isCarolina ? 'CRM/PR: 27609' : 'CRM/SP 145.291'),
    doctor.rqe || (isCarolina ? 'RQE: 19460' : undefined)
  );

  const renderLogo = (isSmall: boolean = false) => {
    const size = isSmall ? 'w-5 h-5' : 'w-7 h-7';
    if (isCarolina) {
      return <CarolinaWhiteLogo className={size} />;
    }
    if (isRodrigo) {
      return <RodrigoWhiteLogo className={size} />;
    }
    return <OmpWhiteLogo className={size} />;
  };

  // Screen 1: Full prominent dark header with Doctor Logo in pure white, Doctor Name, Specialty, and Form Title
  if (isFirstScreen) {
    return (
      <div className={`${theme.headerBg} text-white p-5 sm:p-7 shrink-0 shadow-sm transition-all border-b ${theme.headerBorder}`}>
        {/* Doctor Logo in Pure White + Doctor Name, Specialty & CRM/RQE */}
        {logoPath ? (
          <div className="mb-4 space-y-1.5">
            <DoctorLogo
              logoPath={logoPath}
              alt={doctor.name}
              height={46}
              variant="white"
            />
            {registration && (
              <div className="text-xs text-white/85 font-dm font-medium tracking-wide">
                {registration}
              </div>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-3.5 mb-4">
            <div className="w-11 h-11 rounded-xl bg-white/10 border border-white/20 flex items-center justify-center shrink-0 shadow-xs">
              {renderLogo(false)}
            </div>
            <div>
              <div className="text-base sm:text-lg font-bold font-jakarta text-white tracking-tight flex items-center gap-2">
                <span>{doctor.name}</span>
              </div>
              <div className="text-xs text-white/80 font-dm flex items-center gap-1.5 flex-wrap">
                <span>{registration}</span>
                <span>·</span>
                <span>{doctor.subSpecialty || doctor.specialty}</span>
              </div>
            </div>
          </div>
        )}

        {/* Title of the Form */}
        <h1 className="text-xl sm:text-2xl font-bold font-jakarta text-white mb-2 tracking-tight">
          {formTitle}
        </h1>

        {/* Welcoming Subtitle */}
        <p className="text-xs sm:text-sm text-white/85 font-dm leading-relaxed">
          {subtitle || 'Queremos conhecer melhor a sua saúde antes da consulta. Preencha com calma as informações.'}
        </p>
      </div>
    );
  }

  // Screens 2+: Compact persistent dark header
  return (
    <div className={`${theme.headerBg} text-white px-4 py-3 flex items-center justify-between gap-2 shrink-0 shadow-xs border-b ${theme.headerBorder}`}>
      {logoPath ? (
        <div className="min-w-0 space-y-0.5">
          <DoctorLogo
            logoPath={logoPath}
            alt={doctor.name}
            height={28}
            variant="white"
          />
          <div className="text-[11px] text-white/75 font-dm truncate">
            {formTitle}
          </div>
        </div>
      ) : (
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-7 h-7 rounded-lg bg-white/10 border border-white/20 flex items-center justify-center shrink-0">
            {renderLogo(true)}
          </div>
          <div className="truncate">
            <div className="text-xs font-bold font-jakarta text-white truncate leading-tight flex items-center gap-1.5">
              <span>{doctor.name}</span>
            </div>
            <div className="text-[11px] text-white/70 font-dm truncate">
              {formTitle}
            </div>
          </div>
        </div>
      )}

      {registration && (
        <div className={`hidden sm:flex items-center gap-1.5 text-[10px] text-white/85 font-dm ${theme.headerBadgeBg} px-2.5 py-1 rounded-full border ${theme.headerBadgeBorder} shrink-0`}>
          <span className={`w-1.5 h-1.5 rounded-full ${theme.headerBadgeDot}`}></span>
          <span>{registration}</span>
        </div>
      )}
    </div>
  );
};
