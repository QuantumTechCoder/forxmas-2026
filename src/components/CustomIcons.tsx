import React from 'react';

interface IconProps {
  className?: string;
}

export const FirewoodLogIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    aria-hidden="true"
    style={{ display: 'inline-block', verticalAlign: '-0.125em' }}
  >
    <rect x="3" y="10" width="16" height="7" rx="3.5" fill="currentColor" opacity="0.88" />
    <ellipse cx="19" cy="13.5" rx="2.4" ry="3.5" fill="#161110" opacity="0.5" />
    <path d="M9 10L11 7M12 10L13 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

export const WindowBlindIcon: React.FC<IconProps> = ({ className }) => (
  <svg
    className={className}
    viewBox="0 0 24 24"
    width="1em"
    height="1em"
    fill="none"
    aria-hidden="true"
    style={{ display: 'inline-block', verticalAlign: '-0.125em' }}
  >
    <rect x="3" y="4" width="18" height="16" rx="2" stroke="currentColor" strokeWidth="1.8" />
    <line x1="3" y1="8.5" x2="21" y2="8.5" stroke="currentColor" strokeWidth="1.6" />
    <line x1="3" y1="12.5" x2="21" y2="12.5" stroke="currentColor" strokeWidth="1.6" />
    <line x1="17.5" y1="5" x2="17.5" y2="16.5" stroke="currentColor" strokeWidth="1.4" />
    <circle cx="17.5" cy="17.5" r="1.3" fill="currentColor" />
  </svg>
);
