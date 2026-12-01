import { NavLink } from "react-router-dom";

import {
  loadAbout,
  loadHome,
  loadProducts,
  loadProjects,
} from "../lib/routePreloaders";

const navItems = [
  { to: "/about", label: "About", preload: loadAbout },
  { to: "/projects", label: "Projects", preload: loadProjects },
  { to: "/products", label: "Products", preload: loadProducts },
];

const Navbar = () => {
  return (
    <header className='header'>
      <NavLink
        to='/'
        onMouseEnter={loadHome}
        onFocus={loadHome}
        className='cube-container mt-2 shadow-md'
        aria-label='Go to Home'
      >
        <div className='cube'>
          <div className='cube-face cube-front'>S</div>
          <div className='cube-face cube-back'>S</div>
          <div className='cube-face cube-right'>S</div>
          <div className='cube-face cube-left'>S</div>
          <div className='cube-face cube-top'>S</div>
          <div className='cube-face cube-bottom'>S</div>
        </div>
      </NavLink>

      <nav className='flex text-lg gap-5 sm:gap-7 font-medium'>
        {navItems.map(({ to, label, preload }) => (
          <NavLink
            key={to}
            to={to}
            onMouseEnter={preload}
            onFocus={preload}
            className={({ isActive }) =>
              `relative pb-1 transition-colors duration-200 ${
                isActive
                  ? "text-blue-600 after:scale-x-100"
                  : "text-black hover:text-blue-500 after:scale-x-0"
              } after:content-[''] after:absolute after:left-0 after:bottom-0 after:h-[2px] after:w-full after:rounded-full after:bg-gradient-to-r after:from-[#00c6ff] after:to-[#0072ff] after:origin-left after:transition-transform after:duration-200`
            }
          >
            {label}
          </NavLink>
        ))}
      </nav>
    </header>
  );
};

export default Navbar;
