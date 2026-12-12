import { useId } from 'react';
import { Link } from 'react-router';

export default function FolderCard3D({
  title,
  hint,
  badge,
  to,
  onClick,
  dimmed = false,
  headingAs = 'h2',
  testId,
  ariaExpanded,
  ariaControls,
  className = '',
}) {
  const rawId = useId().replace(/:/g, '');
  const frontGradId = `folderFront-${rawId}`;
  const glowLeftId = `folderGlowL-${rawId}`;
  const glowRightId = `folderGlowR-${rawId}`;
  const paperGradId = `folderPaper-${rawId}`;

  const HeadingTag = headingAs;

  const cardInner = (
    <div
      className={`relative aspect-[4/3] w-full overflow-visible border-0 bg-transparent bg-none shadow-none outline-none transition-opacity duration-200 ${
        dimmed ? 'opacity-65' : 'opacity-100'
      }`}
    >
      <svg
        viewBox="0 0 480 360"
        fill="none"
        overflow="visible"
        xmlns="http://www.w3.org/2000/svg"
        className="block h-full w-full overflow-visible border-0 bg-transparent shadow-none filter-none"
        aria-hidden="true"
      >
        <defs>
          <linearGradient
            id={frontGradId}
            x1="40"
            y1="90"
            x2="420"
            y2="350"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0%" stopColor="#6A89A2" />
            <stop offset="52%" stopColor="#365168" />
            <stop offset="100%" stopColor="#162D41" />
          </linearGradient>
          <radialGradient id={glowLeftId} cx="24%" cy="38%" r="48%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.24" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <radialGradient id={glowRightId} cx="82%" cy="62%" r="36%">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.16" />
            <stop offset="100%" stopColor="#FFFFFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id={paperGradId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#E9ECEF" />
            <stop offset="100%" stopColor="#CFD5DC" />
          </linearGradient>
        </defs>

        <path
          d="M 10 38 C 10 18 24 8 44 8 L 118 8 C 142 8 152 38 178 38 L 436 38 C 458 38 470 52 470 74 L 470 318 C 470 338 456 350 436 350 L 44 350 C 24 350 10 338 10 318 Z"
          fill="#172A3B"
          stroke="rgba(255,255,255,0.12)"
          strokeWidth="1"
        />

        <g
          transform="rotate(-8 110 140)"
          className="transition-transform duration-300 ease-out group-hover:-translate-y-1"
        >
          <rect
            x="24"
            y="72"
            width="170"
            height="120"
            rx="12"
            fill={`url(#${paperGradId})`}
            stroke="#F8FAFC"
            strokeWidth="1.5"
          />
          <rect x="34" y="82" width="150" height="100" rx="8" fill="#DCE1E6" opacity="0.7" />
        </g>

        <g
          transform="rotate(6 220 120)"
          className="transition-transform duration-300 ease-out group-hover:-translate-y-1.5"
        >
          <rect
            x="130"
            y="42"
            width="196"
            height="140"
            rx="14"
            fill={`url(#${paperGradId})`}
            stroke="#F8FAFC"
            strokeWidth="1.5"
          />
          <rect x="142" y="54" width="172" height="116" rx="9" fill="#DCE1E6" opacity="0.7" />
        </g>

        <g
          transform="rotate(14 350 140)"
          className="transition-transform duration-300 ease-out group-hover:-translate-y-1"
        >
          <rect
            x="262"
            y="74"
            width="186"
            height="130"
            rx="14"
            fill={`url(#${paperGradId})`}
            stroke="#F8FAFC"
            strokeWidth="1.5"
          />
          <rect x="274" y="86" width="162" height="106" rx="9" fill="#DCE1E6" opacity="0.7" />
        </g>

        <path
          d="M 10 132 C 10 112 24 98 44 98 L 124 98 C 148 98 158 128 184 128 L 436 128 C 458 128 470 142 470 162 L 470 318 C 470 340 454 352 432 352 L 48 352 C 24 352 10 340 10 318 Z"
          fill={`url(#${frontGradId})`}
          stroke="rgba(255,255,255,0.28)"
          strokeWidth="1"
          className="group-focus-visible:stroke-[#c5d7e8] group-focus-visible:stroke-[2]"
        />
        <path
          d="M 10 132 C 10 112 24 98 44 98 L 124 98 C 148 98 158 128 184 128 L 436 128 C 458 128 470 142 470 162 L 470 318 C 470 340 454 352 432 352 L 48 352 C 24 352 10 340 10 318 Z"
          fill={`url(#${glowLeftId})`}
        />
        <path
          d="M 10 132 C 10 112 24 98 44 98 L 124 98 C 148 98 158 128 184 128 L 436 128 C 458 128 470 142 470 162 L 470 318 C 470 340 454 352 432 352 L 48 352 C 24 352 10 340 10 318 Z"
          fill={`url(#${glowRightId})`}
        />
      </svg>

      <div className="pointer-events-none absolute inset-x-5 bottom-5 flex items-end justify-between gap-2 min-[380px]:inset-x-6 lg:inset-x-8 lg:bottom-7">
        <HeadingTag className="min-w-0 break-words text-[25px] leading-[31px] font-semibold tracking-[-0.7px] text-[#f5f7fa] min-[380px]:text-[28px] min-[380px]:leading-[34px] lg:text-[36px] lg:leading-[44px] lg:tracking-[-0.9px]">
          {title}
        </HeadingTag>
        {badge && (
          <span className="shrink-0 text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#f5f7fa] tabular-nums">
            {badge}
          </span>
        )}
      </div>
    </div>
  );

  const triggerClass =
    'group block w-full cursor-pointer appearance-none overflow-visible border-0 bg-transparent bg-none p-0 text-left shadow-none outline-none [-webkit-tap-highlight-color:transparent] transition-transform duration-200 ease-out hover:-translate-y-1 hover:bg-transparent focus:bg-transparent focus:shadow-none focus:outline-none focus-visible:outline-none active:bg-transparent';

  return (
    <div
      className={`flex w-full flex-col items-center gap-[10px] overflow-visible border-0 bg-transparent shadow-none lg:gap-[12px] ${className}`}
    >
      {to ? (
        <Link to={to} data-testid={testId} className={triggerClass} onClick={onClick}>
          {cardInner}
        </Link>
      ) : (
        <button
          type="button"
          onClick={onClick}
          data-testid={testId}
          aria-expanded={ariaExpanded}
          aria-controls={ariaControls}
          className={triggerClass}
        >
          {cardInner}
        </button>
      )}
      {hint && (
        <p className="text-center text-[12px] leading-[16px] font-medium tracking-[0.1px] text-[#9fb0c0]">
          {hint}
        </p>
      )}
    </div>
  );
}
