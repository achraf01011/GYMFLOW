type BrandLogoProps = {
  className?: string;
  variant?: 'dark' | 'original';
};

export function BrandLogo({ className = '', variant = 'dark' }: BrandLogoProps) {
  return (
    <img
      src={variant === 'dark' ? '/assets/gymflow-logo-dark.png' : '/assets/gymflow-logo-transparent.png'}
      alt="GYMFLOW"
      width="2048"
      height="682"
      decoding="async"
      className={`block h-auto object-contain ${className}`}
    />
  );
}
