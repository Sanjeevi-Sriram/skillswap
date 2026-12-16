import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api, { errMsg } from '../api/axios';
import { useAuth } from '../context/AuthContext';
import Avatar from '../components/Avatar';
import SkillTag from '../components/SkillTag';
import Stars from '../components/Stars';

export default function UserProfile() {
  const { id } = useParams(); // the :id from the URL
  const { user: me } = useAuth();
  const [person, setPerson] = useState(null);
  const [form, setForm] = useState({ offerSkill: '', wantSkill: '', message: '' });
  const [msg, setMsg] = useState({ type: '', text: '' });

  useEffect(() => {
    api.get(`/users/${id}`)
      .then((r) => {
        const p = r.data;
        setPerson(p);
        // Pre-select the best skills: something they teach that I want, and something I teach that they want.
        setForm((f) => ({
          ...f,
          wantSkill: p.skillsOffered.find((s) => me.skillsWanted.includes(s)) || p.skillsOffered[0] || '',
          offerSkill: me.skillsOffered.find((s) => p.skillsWanted.includes(s)) || me.skillsOffered[0] || '',
        }));
      })
      .catch((err) => setMsg({ type: 'err', text: errMsg(err) }));
  }, [id, me]);

  const send = async (e) => {
    e.preventDefault();
    try {
      await api.post('/swaps', { to: id, ...form });
      setMsg({ type: 'ok', text: 'Request sent! Track it on the Requests page.' });
    } catch (err) {
      setMsg({ type: 'err', text: errMsg(err) });
    }
  };

  if (!person) return <p className="muted pad">{msg.text || 'Loading…'}</p>;
  const isMe = person.id === me.id;

  return (
    <section className="profile-layout">
      <div className="card">
        <div className="user-head">
          <Avatar name={person.name} size={64} />
          <div>
            <h1>{person.name}</h1>
            <p className="muted">{person.college || 'Independent learner'}</p>
            {person.rating ? <p className="small"><Stars value={person.rating} /> {person.rating} · {person.ratingCount} review(s)</p>
              : <p className="small muted">No ratings yet</p>}
          </div>
        </div>
        {person.bio && <p className="bio">{person.bio}</p>}
        <p className="label">Teaches</p>
        <div className="tags">{person.skillsOffered.map((s) => <SkillTag key={s} skill={s} />)}</div>
        <p className="label">Wants to learn</p>
        <div className="tags">{person.skillsWanted.map((s) => <SkillTag key={s} skill={s} variant="want" />)}</div>
      </div>

      {!isMe && (
        <form className="card form" onSubmit={send}>
          <h2>Propose a swap</h2>
          {msg.text && <p className={msg.type === 'ok' ? 'success' : 'alert'}>{msg.text}</p>}
          {!me.skillsOffered.length ? (
            <p className="muted">Add skills you can teach on <Link to="/profile">your profile</Link> first.</p>
          ) : (
            <>
              <div className="field">
                <label htmlFor="want">I want to learn</label>
                <select id="want" value={form.wantSkill} onChange={(e) => setForm({ ...form, wantSkill: e.target.value })}>
                  {person.skillsOffered.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="offer">In return I’ll teach</label>
                <select id="offer" value={form.offerSkill} onChange={(e) => setForm({ ...form, offerSkill: e.target.value })}>
                  {me.skillsOffered.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div className="field">
                <label htmlFor="message">Message (optional)</label>
                <textarea id="message" rows={3} maxLength={300} placeholder="Say hi and suggest a time…"
                  value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })} />
              </div>
              <button className="btn btn-primary btn-block">Send request ⇄</button>
            </>
          )}
        </form>
      )}
    </section>
  );
}
