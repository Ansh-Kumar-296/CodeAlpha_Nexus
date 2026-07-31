import {
  Link,
  NavLink,
  useNavigate,
} from "react-router-dom";

import {
  Compass,
  Home,
  LogOut,
  Menu,
  MessageCircle,
  UserRound,
  X,
} from "lucide-react";

import { useState } from "react";
import { useAuth } from "../context/AuthContext";

const SERVER_URL =
  import.meta.env.VITE_SERVER_URL ||
  "http://localhost:5000";

function Navbar() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [menuOpen, setMenuOpen] =
    useState(false);

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate("/login");
  };

  const closeMenu = () => {
    setMenuOpen(false);
  };

  const navLinkClass = ({ isActive }) =>
    isActive
      ? "nav-link active"
      : "nav-link";

  const profileImageUrl =
    user?.profileImage
      ? `${SERVER_URL}${user.profileImage}`
      : "";

  return (
    <nav className="navbar">
      <div className="navbar-container">
        <Link
          to="/"
          className="logo"
          onClick={closeMenu}
        >
          <img
            src="/logo.png"
            alt="Nexus logo"
            className="navbar-logo-image"
          />

          <div className="navbar-brand">
            <span className="logo-text">
              Nexus
            </span>

            <span className="logo-tagline">
              Connect. Share. Belong.
            </span>
          </div>
        </Link>

        <div className="desktop-nav">
          <NavLink
            to="/"
            end
            className={navLinkClass}
          >
            <Home size={19} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/explore"
            className={navLinkClass}
          >
            <Compass size={19} />
            <span>Explore</span>
          </NavLink>

          <NavLink
            to="/messages"
            className={navLinkClass}
          >
            <MessageCircle size={19} />
            <span>Messages</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={navLinkClass}
          >
            <UserRound size={19} />
            <span>Profile</span>
          </NavLink>

          <div className="nav-user">
            {profileImageUrl ? (
              <img
                src={profileImageUrl}
                alt={user?.name || "User"}
                className="nav-user-image"
              />
            ) : (
              <div className="nav-user-placeholder">
                {user?.name
                  ?.charAt(0)
                  .toUpperCase() || "U"}
              </div>
            )}

            <div className="nav-user-details">
              <span className="nav-user-name">
                {user?.name || "User"}
              </span>

              <span className="nav-user-username">
                @{user?.username || "user"}
              </span>
            </div>
          </div>

          <button
            type="button"
            className="logout-button"
            onClick={handleLogout}
          >
            <LogOut size={18} />
            <span>Logout</span>
          </button>
        </div>

        <button
          type="button"
          className="menu-button"
          onClick={() =>
            setMenuOpen(
              (previous) => !previous
            )
          }
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
        >
          {menuOpen ? (
            <X size={25} />
          ) : (
            <Menu size={25} />
          )}
        </button>
      </div>

      <div
        className={
          menuOpen
            ? "mobile-menu open"
            : "mobile-menu"
        }
      >
        <div className="mobile-user-card">
          {profileImageUrl ? (
            <img
              src={profileImageUrl}
              alt={user?.name || "User"}
              className="mobile-user-image"
            />
          ) : (
            <div className="mobile-user-placeholder">
              {user?.name
                ?.charAt(0)
                .toUpperCase() || "U"}
            </div>
          )}

          <div>
            <h3>{user?.name || "User"}</h3>

            <p>
              @{user?.username || "user"}
            </p>
          </div>
        </div>

        <div className="mobile-nav-links">
          <NavLink
            to="/"
            end
            className={navLinkClass}
            onClick={closeMenu}
          >
            <Home size={20} />
            <span>Home</span>
          </NavLink>

          <NavLink
            to="/explore"
            className={navLinkClass}
            onClick={closeMenu}
          >
            <Compass size={20} />
            <span>Explore</span>
          </NavLink>

          <NavLink
            to="/messages"
            className={navLinkClass}
            onClick={closeMenu}
          >
            <MessageCircle size={20} />
            <span>Messages</span>
          </NavLink>

          <NavLink
            to="/profile"
            className={navLinkClass}
            onClick={closeMenu}
          >
            <UserRound size={20} />
            <span>Profile</span>
          </NavLink>
        </div>

        <button
          type="button"
          className="mobile-logout-button"
          onClick={handleLogout}
        >
          <LogOut size={19} />
          <span>Logout</span>
        </button>
      </div>
    </nav>
  );
}

export default Navbar;