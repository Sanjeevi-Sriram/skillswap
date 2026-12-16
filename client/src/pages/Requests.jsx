import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import Stars from '../components/Stars';

const TABS = ['incoming', 'outgoing', 'active', 'history'];

export default function Requests() {
  const { user } = useAuth();
  const [swaps, setSwaps] = useState([]);
  const [tab, setTab] = useState('incoming');
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/swaps').then((r) => setSwaps(r.data)).catch((err) => setError(errMsg(err)));
  }, []);

  // Replace one swap in the list after the server returns its updated version.
  const replace = (updated) => setSwaps((list) => list.map((s) => (s._id === updated._id ? updated : s)));

  const act = async (id, status) => {
    try { replace((await api.patch(`/swaps/${id}/status`, { status })).data); setError(''); }
    catch (err) { setError(errMsg(err)); }
  };
  const rate = async (id, rating) => {
    try { replace((await api.post(`/swaps/${id}/rate`, { rating })).data); setError(''); }
    catch (err) { setError(errMsg(err)); }
  };

  const mine = (s) => s.from._id === user.id; // did I send it?
  const groups = {
    incoming: swaps.filter((s) => s.status === 'pending' && !mine(s)),
    outgoing: swaps.filter((s) => s.status === 'pending' && mine(s)),
    active: swaps.filter((s) => s.status === 'accepted'),
    history: swaps.filter((s) => ['completed', 'rejected', 'cancelled'].includes(s.status)),
  };

  return (
    <section className="narrow">
      <div className="page-head">
        <div><p className="eyebrow">Requests</p><h1>Your swaps</h1></div>
      </div>
      <div className="tabs">
        {TABS.map((t) => (
          <button key={t} className={tab === t ? 'on' : ''} onClick={() => setTab(t)}>
            {t} <span className="count">{groups[t].length}</span>
          </button>
        ))}
      </div>
      {error && <p className="alert">{error}</p>}
      {!groups[tab].length && <p className="muted empty">Nothing here yet.</p>}

      <div className="list">
        {groups[tab].map((s) => {
          const other = mine(s) ? s.to : s.from;
          const iLearn = mine(s) ? s.wantSkill : s.offerSkill;
          const iTeach = mine(s) ? s.offerSkill : s.wantSkill;
          const myRating = mine(s) ? s.fromRating : s.toRating;
          return (
            <div key={s._id} className="card swap-row">
              <Link to={`/users/${other._id}`} className="user-head">
                <Avatar name={other.name} />
                <div>
                  <strong>{other.name}</strong>
                  <p className="muted small">{other.college}</p>
                </div>
              </Link>
              <div className="swap-skills">
                <span className="tag tag-offer">you teach · {iTeach}</span>
                <span className="swap-arrow sm">⇄</span>
                <span className="tag tag-want">you learn · {iLearn}</span>
              </div>
              {s.message && <p className="quote">“{s.message}”</p>}
              {other.email && <p className="small">📬 Contact: <a href={`mailto:${other.email}`}>{other.email}</a></p>}

              <div className="row actions">
                <span className={`status status-${s.status}`}>{s.status}</span>
                {s.status === 'pending' && !mine(s) && (
                  <>
                    <button className="btn btn-primary btn-sm" onClick={() => act(s._id, 'accepted')}>Accept</button>
                    <button className="btn btn-ghost btn-sm" onClick={() => act(s._id, 'rejected')}>Decline</button>
                  </>
                )}
                {s.status === 'pending' && mine(s) && (
                  <button className="btn btn-ghost btn-sm" onClick={() => act(s._id, 'cancelled')}>Cancel</button>
                )}
                {s.status === 'accepted' && (
                  <button className="btn btn-primary btn-sm" onClick={() => act(s._id, 'completed')}>Mark completed</button>
                )}
                {s.status === 'completed' && (
                  myRating ? <span className="small muted">You rated <Stars value={myRating} /></span>
                    : <span className="small">Rate {other.name.split(' ')[0]}: <Stars onRate={(n) => rate(s._id, n)} /></span>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
