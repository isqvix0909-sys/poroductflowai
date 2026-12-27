interface BrandMarkProps {
  className?: string;
  size?: number;
}

export function BrandMark({ className = '', size = 24 }: BrandMarkProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M8.5 5.5H20.8C24.9 5.5 27.6 8.3 26.8 12.4L26.1 15.8C25.3 19.6 22.1 22 18.2 22H11.5L13.1 15.5H18.1C19.6 15.5 20.8 14.5 21.1 13.1L21.3 12.1C21.6 10.7 20.6 9.6 19.2 9.6H11.4L8.5 5.5Z"
        fill="currentColor"
      />
      <path d="M9.6 14.2L15.1 14.2L11.7 27.2H6.4L9.6 14.2Z" fill="currentColor" />
    </svg>
  );
}
