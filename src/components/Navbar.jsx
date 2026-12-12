import { Link, NavLink, useLocation } from 'react-router';

import { BUSINESS } from '../lib/catalog.js';

function PesanIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 md:hidden"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z"
      />
    </svg>
  );
}

function HargaIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 md:hidden"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M9.568 3H5.25A2.25 2.25 0 003 5.25v4.318c0 .597.237 1.17.659 1.591l9.581 9.581c.699.699 1.78.872 2.607.33a18.095 18.095 0 005.223-5.223c.542-.827.369-1.908-.33-2.607L11.16 3.66A2.25 2.25 0 009.568 3z"
      />
    </svg>
  );
}

function AdminIcon() {
  return (
    <svg
      className="h-5 w-5 shrink-0 md:hidden"
      fill="none"
      viewBox="0 0 24 24"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15.75 6a3.75 3.75 0 11-7.5 0 3.75 3.75 0 017.5 0zM4.501 20.118a7.5 7.5 0 0114.998 0A17.933 17.933 0 0112 21.75c-2.676 0-5.216-.584-7.499-1.632z"
      />
    </svg>
  );
}

function navItemClass(active) {
  const base =
    'border-0 h-[50px] min-h-[44px] md:h-[36px] md:min-h-[36px] rounded-full flex flex-col md:flex-row items-center justify-center gap-[2px] md:gap-0 py-[6px] md:px-[20px] md:py-[8px] text-[12px] leading-[16px] md:text-[14px] md:leading-[20px] font-medium tracking-[0.1px] md:tracking-normal transition-colors duration-150';
  if (active) {
    return `${base} bg-[#c5d7e8] text-[#0f172a] md:bg-[#ffffff1a] md:text-[#f5f7fa]`;
  }
  return `${base} bg-transparent text-[#9fb0c0] hover:text-[#f5f7fa]`;
}

export default function Navbar({ onOrderNow, rightSlot = null }) {
  const location = useLocation();
  const isHargaRoute =
    location.pathname === '/harga' || location.pathname.startsWith('/layanan');
  const whatsappHref = `${BUSINESS.whatsapp.url}?text=${encodeURIComponent(
    'Halo Admin Cinta Laundry, saya ingin bertanya tentang layanan laundry.',
  )}`;

  return (
    <div className="relative mx-auto w-full max-w-[1440px]">
      <header className="flex w-full items-center justify-between gap-3 px-[20px] pt-[20px] pb-[12px] md:px-[48px] md:pt-[24px] md:pb-[16px]">
        <Link
          to="/"
          data-testid="brand-link"
          className="inline-flex items-center text-[18px] leading-[24px] font-semibold tracking-[-0.45px] text-[#f5f7fa]"
        >
          Cinta Laundry
        </Link>

        {rightSlot ? (
          rightSlot
        ) : (
          <div className="flex shrink-0 items-center gap-[10px]">
            <a
              href={whatsappHref}
              target="_blank"
              rel="noopener noreferrer"
              data-testid="nav-whatsapp-desktop"
              className="hidden h-[44px] min-h-[44px] items-center justify-center rounded-full border-0 bg-[#ffffff0f] px-[20px] text-[14px] leading-[20px] font-medium text-[#f5f7fa] backdrop-blur-[20px] transition-colors hover:bg-white/10 lg:inline-flex"
            >
              WhatsApp
            </a>
            <button
              type="button"
              onClick={onOrderNow}
              data-testid="btn-pesan-sekarang"
              className="inline-flex h-[44px] min-h-[44px] cursor-pointer items-center justify-center rounded-full border-0 bg-[#c5d7e8] px-[16px] text-[14px] leading-[20px] font-medium text-[#0f172a] transition-opacity hover:opacity-90 md:px-[20px]"
            >
              Pesan Sekarang
            </button>
          </div>
        )}
      </header>

      {/* Mobile: Floating Pill Bottom Navbar (15:82: w-[358px] p-[6px] gap-[4px] bg-[#0b1219eb] backdrop-blur-[24px] border-0)
          Desktop: Centered Top Pill (36:8: top-[24px] p-[4px] gap-[4px] bg-[#ffffff0f] backdrop-blur-[20px] border-0) */}
      <nav
        aria-label="Navigasi utama"
        data-testid="main-navbar"
        className="fixed bottom-4 left-1/2 z-50 grid w-[calc(100%-2rem)] max-w-[358px] -translate-x-1/2 grid-cols-3 gap-[4px] rounded-full border-0 bg-[#0b1219eb] p-[6px] backdrop-blur-[24px] md:absolute md:top-[24px] md:bottom-auto md:z-40 md:flex md:w-auto md:max-w-none md:items-center md:gap-[4px] md:bg-[#ffffff0f] md:p-[4px] md:backdrop-blur-[20px]"
      >
        <NavLink
          to="/"
          end
          data-testid="nav-pesan"
          className={({ isActive }) => navItemClass(isActive)}
        >
          <PesanIcon />
          <span>Pesan</span>
        </NavLink>

        <NavLink
          to="/harga"
          data-testid="nav-harga"
          className={({ isActive }) => navItemClass(isActive || isHargaRoute)}
        >
          <HargaIcon />
          <span>Harga</span>
        </NavLink>

        <NavLink
          to="/admin"
          data-testid="nav-admin"
          className={({ isActive }) => navItemClass(isActive)}
        >
          <AdminIcon />
          <span>Admin</span>
        </NavLink>
      </nav>
    </div>
  );
}
