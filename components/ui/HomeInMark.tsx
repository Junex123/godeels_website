export default function HomeInMark({
  className = "h-5 w-5",
}: {
  className?: string;
}) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden="true"
    >
      <path d="M16 4L27 16H23.5L16 9L8.5 16H5L16 4Z" fill="currentColor" />
      <rect x="9" y="16" width="14" height="11" rx="2.5" fill="currentColor" />
      <rect x="14" y="21" width="4" height="6" rx="1" fill="#05050b" />
      <circle cx="16" cy="4.4" r="1.5" fill="currentColor" />
    </svg>
  );
}
