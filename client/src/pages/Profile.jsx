import { useEffect, useState } from 'react';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import SkillInput from '../components/SkillInput';
import Avatar from '../components/Avatar';

export default function Profile() {
  const { user, setUser } = useAuth();
  const [form, setForm] = useState({
    name: user.name, college: user.college, bio: user.bio,
    skillsOffered: user.skillsOffered, skillsWanted: user.skillsWanted,
  });
  const [suggestions, setSuggestions] = useState([]);
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get('/users/skills').then((r) => setSuggestions(r.data)).catch(() => {});
  }, []);

  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      const { data } = await api.put('/users/profile', form);
      setUser(data); // update global state so Navbar/Dashboard refresh instantly
      setMsg({ type: 'ok', text: 'Profile saved ✓' });
    } catch (err) {
      setMsg({ type: 'err', text: errMsg(err) });
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="narrow">
      <div className="page-head">
        <div className="user-head">
          <Avatar name={form.name || user.name} size={56} />
          <div>
            <p className="eyebrow">Your profile</p>
            <h1>{form.name || 'Your name'}</h1>
            <p className="muted small">{user.email}</p>
          </div>
        </div>
      </div>

      <form className="card form" onSubmit={save}>
        {msg.text && <p className={msg.type === 'ok' ? 'success' : 'alert'}>{msg.text}</p>}
        <div className="two-col">
          <div className="field">
            <label htmlFor="name">Name</label>
            <input id="name" required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="field">
            <label htmlFor="college">College / City</label>
            <input id="college" value={form.college} onChange={(e) => setForm({ ...form, college: e.target.value })} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="bio">Short bio</label>
          <textarea id="bio" rows={3} maxLength={300} value={form.bio}
            onChange={(e) => setForm({ ...form, bio: e.target.value })} />
        </div>
        <SkillInput id="offer" label="Skills I can teach" variant="offer" suggestions={suggestions}
          value={form.skillsOffered} onChange={(v) => setForm({ ...form, skillsOffered: v })} />
        <SkillInput id="want" label="Skills I want to learn" variant="want" suggestions={suggestions}
          value={form.skillsWanted} onChange={(v) => setForm({ ...form, skillsWanted: v })} />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : 'Save profile'}</button>
      </form>
    </section>
  );
}
