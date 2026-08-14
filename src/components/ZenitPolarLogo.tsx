type ZenitPolarLogoProps = {
  size?: number;
  className?: string;
};

export function ZenitPolarLogo({ size = 44, className = '' }: ZenitPolarLogoProps) {
  return (
    <img
      src={`${import.meta.env.BASE_URL}zenit-polar-logo.png`}
      alt=""
      width={size}
      height={size}
      aria-hidden="true"
      className={`object-cover ${className}`}
    />
  );
}
