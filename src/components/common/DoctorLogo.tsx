import React from 'react';

export const CAROLINA_LOGO_PATH =
  '/assets/aistudio/LOGO_-_CAROLINA_RITZMANN_ZILIOTTO_Prancheta_1_c_pia_3_4fdd44ec.png';

export function formatDoctorRegistration(
  crm?: string | null,
  rqe?: string | null
): string {
  const cleanCrm = crm?.trim() || '';
  const cleanRqe = rqe?.trim() || '';
  if (cleanCrm && cleanRqe) {
    if (cleanCrm.toUpperCase().includes('RQE')) {
      return cleanCrm;
    }
    return `${cleanCrm} | ${cleanRqe}`;
  }
  return cleanCrm || cleanRqe;
}

interface DoctorLogoProps {
  logoPath?: string | null;
  alt: string;
  height?: number;
  variant?: 'original' | 'white';
  className?: string;
}

/**
 * Renders a doctor's logo asset with accurate visual framing.
 * Dra. Carolina's official PNG canvas is 2481x2481 with the horizontal lockup
 * occupying x: 548..1927 (1380px) and y: 1035..1444 (410px), so we crop the
 * transparent padding cleanly via CSS to keep crisp sizing across dark and light surfaces.
 */
export const DoctorLogo: React.FC<DoctorLogoProps> = ({
  logoPath,
  alt,
  height = 36,
  variant = 'original',
  className = '',
}) => {
  if (!logoPath) return null;

  const isCarolinaAsset = logoPath === CAROLINA_LOGO_PATH;
  const filterStyle =
    variant === 'white' ? 'brightness(0) invert(1)' : undefined;

  if (isCarolinaAsset) {
    const aspectRatio = 1380 / 410;
    const width = Math.round(height * aspectRatio);

    return (
      <span
        className={`relative inline-block overflow-hidden shrink-0 select-none ${className}`}
        style={{
          height: `${height}px`,
          width: `${width}px`,
        }}
        aria-label={alt}
      >
        <img
          src={logoPath}
          alt={alt}
          draggable={false}
          style={{
            position: 'absolute',
            maxWidth: 'none',
            width: '179.78%',
            height: '605.12%',
            left: '-39.71%',
            top: '-252.44%',
            filter: filterStyle,
            pointerEvents: 'none',
          }}
        />
      </span>
    );
  }

  return (
    <img
      src={logoPath}
      alt={alt}
      draggable={false}
      className={`block shrink-0 object-contain select-none ${className}`}
      style={{
        height: `${height}px`,
        width: 'auto',
        filter: filterStyle,
      }}
    />
  );
};
