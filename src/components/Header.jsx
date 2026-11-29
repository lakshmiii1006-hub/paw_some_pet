
import React, { useState, useEffect } from 'react';
import { Link, NavLink } from 'react-router-dom';

function Header({ authUser, handleLogout }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [visible, setVisible] = useState(true);

  // Hide header while scrolling down, show while scrolling up
  useEffect(() => {
    let lastScrollY = window.scrollY;

    const handleScroll = () => {
      const currentScrollY = window.scrollY;

      if (currentScrollY < 80) {
        setVisible(true);
      } else if (currentScrollY > lastScrollY + 5) {
        setVisible(false);
        setMenuOpen(false);
      } else if (currentScrollY < lastScrollY - 5) {
        setVisible(true);
      }

      lastScrollY = currentScrollY;
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    return () => {
      window.removeEventListener('scroll', handleScroll);
    };
  }, []);

  const role = authUser?.role;

  const publicLinks = [
    { to: '/', label: 'Pet Matcher', end: true },
    { to: '/adoption', label: 'Find a Pet' },
    { to: '/report-animal', label: 'Report Animal' },
    { to: '/track-rescue', label: 'Track Rescue' }
  ];

  const accountLinks = [];

  if (['owner', 'rescuer', 'shelter'].includes(role)) {
    accountLinks.push(
      { to: '/my-listings', label: 'My Listings' },
      { to: '/add-pet', label: 'Add Pet' }
    );
  }

  if (['rescuer', 'shelter'].includes(role)) {
    accountLinks.push(
      { to: '/provider-registration', label: 'Rescue Provider' },
      { to: '/provider-dashboard', label: 'Dashboard' }
    );
  }

  if (role === 'admin') {
    accountLinks.push(
      { to: '/admin', label: 'Admin Dashboard' }
    );
  }

  const linkClass = ({ isActive }) =>
    `whitespace-nowrap rounded-full px-3 py-2 text-[13px] font-semibold transition-all duration-200 ${
      isActive
        ? 'bg-[#082F40] text-white shadow-sm'
        : 'text-[#52645F] hover:bg-[#E5EDE8] hover:text-[#0C514E]'
    }`;

  const closeMenu = () => setMenuOpen(false);

  return (
    <header
      className={`fixed left-0 right-0 top-0 z-50 border-b border-[#E9DFCE] bg-[#FFF8EA]/95 backdrop-blur-xl transition-transform duration-300 ${
        visible ? 'translate-y-0' : '-translate-y-full'
      }`}
    >
      <nav className="mx-auto flex min-h-[92px] w-full max-w-[1600px] items-center justify-between gap-5 px-5 sm:px-8 lg:px-10">

        {/* BRAND */}
        <Link
          to="/"
          onClick={closeMenu}
          className="flex shrink-0 items-center gap-3"
        >
          <img
            src="https://res.cloudinary.com/dyxijlh28/image/upload/v1795949402/PawsomeAdapt_Pet_Rescue_Logo_gm3io5.png"
            alt="PawsomeAdapt logo"
            className="h-20 w-20 shrink-0 object-contain"
          />

          <div className="leading-tight">
            <span
              className="block text-[21px] font-bold tracking-tight text-[#082F40]"
              style={{ fontFamily: "'Playfair Display', serif" }}
            >
              PawsomeAdapt
            </span>

            <span className="mt-1 block text-[9px] font-bold uppercase tracking-[0.17em] text-[#829087]">
              Every life deserves a home
            </span>
          </div>
        </Link>

        {/* DESKTOP NAVIGATION */}
        <div className="hidden flex-1 items-center justify-center gap-1 xl:flex">
          {publicLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={linkClass}
            >
              {item.label}
            </NavLink>
          ))}
        </div>

        {/* DESKTOP ACCOUNT LINKS */}
        <div className="hidden shrink-0 items-center gap-1 xl:flex">
          {authUser ? (
            <>
              {accountLinks.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              ))}

              <button
                onClick={handleLogout}
                className="ml-2 whitespace-nowrap rounded-full border border-[#E3C9BD] px-4 py-2 text-[13px] font-bold text-[#A34E43] transition hover:border-[#A34E43] hover:bg-[#FAEEEC]"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="ml-2 whitespace-nowrap rounded-full bg-[#082F40] px-5 py-2.5 text-[13px] font-bold text-white transition hover:bg-[#0C514E]"
            >
              Login / Register
            </Link>
          )}
        </div>

        {/* MOBILE MENU BUTTON */}
        <button
          type="button"
          onClick={() => setMenuOpen(!menuOpen)}
          aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={menuOpen}
          className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#DCE5E3] text-[#082F40] transition hover:bg-[#E5EDE8] xl:hidden"
        >
          {menuOpen ? (
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="h-5 w-5"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path d="M4 7h16M4 12h16M4 17h16" />
            </svg>
          )}
        </button>
      </nav>

      {/* MOBILE NAVIGATION */}
      {menuOpen && (
        <div className="border-t border-[#E9DFCE] bg-[#FFF8EA] px-5 py-4 shadow-lg xl:hidden">
          <div className="mx-auto flex max-w-[700px] flex-col gap-1">

            <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#829087]">
              Explore
            </p>

            {publicLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeMenu}
                className={linkClass}
              >
                {item.label}
              </NavLink>
            ))}

            {authUser && accountLinks.length > 0 && (
              <>
                <div className="my-3 border-t border-[#E9DFCE]" />

                <p className="mb-2 px-3 text-[10px] font-bold uppercase tracking-[0.16em] text-[#829087]">
                  My Account
                </p>

                {accountLinks.map((item) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    onClick={closeMenu}
                    className={linkClass}
                  >
                    {item.label}
                  </NavLink>
                ))}
              </>
            )}

            <div className="my-3 border-t border-[#E9DFCE]" />

            {authUser ? (
              <button
                onClick={() => {
                  closeMenu();
                  handleLogout();
                }}
                className="rounded-full px-3 py-2 text-left text-[13px] font-bold text-[#A34E43] transition hover:bg-[#FAEEEC]"
              >
                Logout
              </button>
            ) : (
              <Link
                to="/login"
                onClick={closeMenu}
                className="rounded-full bg-[#082F40] px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-[#0C514E]"
              >
                Login / Register
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

export default Header;
