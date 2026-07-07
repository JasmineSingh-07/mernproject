import { Link, useNavigate } from "react-router-dom";
import { useState } from "react";
import { Home, Search, Heart, User, Menu, X, LogOut, LayoutDashboard } from "lucide-react";
import { useAuth } from "../context/AuthContext";

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const links = [
    { to: "/", label: "Home", icon: Home },
    { to: "/search", label: "Search & Recommend", icon: Search },
  ];

  return (
    <nav className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-gray-100 shadow-sm">
      <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
        <Link to="/" className="flex items-center gap-2 font-bold text-xl text-brand-600">
          <Home size={24} /> EstateMatch
        </Link>

        <div className="hidden md:flex items-center gap-6">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to} className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-brand-600 transition-colors">
              <Icon size={16} /> {label}
            </Link>
          ))}

          {user ? (
            <>
              <Link to="/wishlist" className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-brand-600">
                <Heart size={16} /> Wishlist
              </Link>
              {user.role === "admin" && (
                <Link to="/admin" className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-brand-600">
                  <LayoutDashboard size={16} /> Admin
                </Link>
              )}
              <Link to="/profile" className="flex items-center gap-1 text-sm font-medium text-gray-600 hover:text-brand-600">
                <User size={16} /> {user.name?.split(" ")[0]}
              </Link>
              <button onClick={handleLogout} className="flex items-center gap-1 text-sm font-medium text-red-500 hover:text-red-600">
                <LogOut size={16} /> Logout
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-brand-600">Login</Link>
              <Link to="/register" className="btn-primary text-sm">Sign Up</Link>
            </>
          )}
        </div>

        <button className="md:hidden" onClick={() => setOpen(!open)}>
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <div className="md:hidden px-4 pb-4 flex flex-col gap-3 bg-white border-t border-gray-100">
          {links.map(({ to, label }) => (
            <Link key={to} to={to} onClick={() => setOpen(false)} className="text-sm font-medium text-gray-600">
              {label}
            </Link>
          ))}
          {user ? (
            <>
              <Link to="/wishlist" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-600">Wishlist</Link>
              {user.role === "admin" && (
                <Link to="/admin" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-600">Admin</Link>
              )}
              <Link to="/profile" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-600">Profile</Link>
              <button onClick={handleLogout} className="text-left text-sm font-medium text-red-500">Logout</button>
            </>
          ) : (
            <>
              <Link to="/login" onClick={() => setOpen(false)} className="text-sm font-medium text-gray-600">Login</Link>
              <Link to="/register" onClick={() => setOpen(false)} className="text-sm font-medium text-brand-600">Sign Up</Link>
            </>
          )}
        </div>
      )}
    </nav>
  );
};

export default Navbar;
