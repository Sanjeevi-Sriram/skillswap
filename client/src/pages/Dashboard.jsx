import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import UserCard from '../components/UserCard';

export default function Dashboard() {
  const { user } = useAuth();
  const [matches, setMatches] = useState([]);
  const [swaps, setSwaps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    // Load matches and swaps in parallel.
    Promise.all([api.get('/users/matches'), api.get('/swaps')])
      .then(([m, s]) => { setMatches(m.data); setSwaps(s.data); })
      .catch((err) => setError(errMsg(err)))
      .finally(() => setLoading(false));
  }, []);

  const incoming = swaps.filter((s) => s.status === 'pending' && s.to._id === user.id).length;
  const active = swaps.filter((s) => s.status === 'accepted').length;
  const done = swaps.filter((s) => s.status === 'completed').length;
  const perfect = matches.filter((m) => m.type === 'perfect').length;
  const profileEmpty = !user.skillsOffered.length || !user.skillsWanted.length;

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Dashboard</p>
          <h1>Hi {user.name.split(' ')[0]} 👋</h1>
        </div>
        <Link to="/explore" className="btn btn-ghost">Browse everyone</Link>
      </div>

      <div className="stats">
        <div className="card stat"><strong>{perfect}</strong><span>Perfect matches</span></div>
        <Link to="/requests" className="card stat"><strong>{incoming}</strong><span>Requests waiting</span></Link>
        <div className="card stat"><strong>{active}</strong><span>Active swaps</span></div>
        <div className="card stat"><strong>{done}</strong><span>Completed</span></div>
      </div>

      {profileEmpty && (
        <div className="card notice">
          <p><strong>Finish your profile to get matched.</strong> Add at least one skill you teach and one you want to learn.</p>
          <Link to="/profile" className="btn btn-primary btn-sm">Add skills</Link>
        </div>
      )}

      <h2 className="section-title">Your matches</h2>
      {error && <p className="alert">{error}</p>}
      {loading ? (
        <p className="muted">Finding your matches…</p>
      ) : matches.length ? (
        <div className="grid">
          {matches.map((m) => <UserCard key={m.user.id} user={m.user} match={m} />)}
        </div>
      ) : (
        !profileEmpty && <p className="muted empty">No one teaches what you want yet. Try adding more skills, or <Link to="/explore">explore</Link>.</p>
      )}
    </section>
  );
}
