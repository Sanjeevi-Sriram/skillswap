import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Avatar from './Avatar';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  return (
    <header className="nav">
      <div className="container nav-inner">
        <Link to="/" className="brand">
          <span className="brand-mark">⇄</span> <span className="brand-text">SkillSwap</span>
        </Link>
        {user ? (
          <nav className="nav-links">
            <NavLink to="/dashboard">Matches</NavLink>
            <NavLink to="/explore">Explore</NavLink>
            <NavLink to="/requests">Requests</NavLink>
            <NavLink to="/profile" className="nav-me">
              <Avatar name={user.name} size={30} />
            </NavLink>
            <button className="btn btn-ghost btn-sm" onClick={() => { logout(); navigate('/'); }}>
              Log out
            </button>
          </nav>
        ) : (
          <nav className="nav-links">
            <NavLink to="/login">Log in</NavLink>
            <Link to="/register" className="btn btn-primary btn-sm">Join free</Link>
          </nav>
        )}
      </div>
    </header>
  );
}
