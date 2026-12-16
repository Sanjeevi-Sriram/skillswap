import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';
import UserCard from '../components/UserCard';

export default function Explore() {
  const [query, setQuery] = useState('');
  const [users, setUsers] = useState([]);
  const [skills, setSkills] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    api.get('/users/skills').then((r) => setSkills(r.data)).catch(() => {});
  }, []);

  // Debounced search: wait 300 ms after the user stops typing before calling the API.
  useEffect(() => {
    const t = setTimeout(() => {
      api.get('/users/explore', { params: { skill: query } })
        .then((r) => { setUsers(r.data); setError(''); })
        .catch((err) => setError(errMsg(err)));
    }, 300);
    return () => clearTimeout(t);
  }, [query]);

  return (
    <section>
      <div className="page-head">
        <div>
          <p className="eyebrow">Explore</p>
          <h1>Who teaches what?</h1>
        </div>
      </div>
      <input className="search" placeholder="Search a skill — e.g. python, guitar, figma"
        value={query} onChange={(e) => setQuery(e.target.value)} />
      <div className="tags chips">
        {skills.slice(0, 14).map((s) => (
          <button key={s} className={`chip ${query === s ? 'on' : ''}`} onClick={() => setQuery(query === s ? '' : s)}>{s}</button>
        ))}
      </div>
      {error && <p className="alert">{error}</p>}
      <div className="grid">
        {users.map((u) => <UserCard key={u.id} user={u} />)}
      </div>
      {!users.length && <p className="muted empty">No one teaches “{query}” yet.</p>}
    </section>
  );
}
