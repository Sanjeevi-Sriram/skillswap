import { Link } from 'react-router-dom';

export default function Landing() {
  return (
    <section className="hero">
      <div className="hero-text">
        <p className="eyebrow">Peer-to-peer learning</p>
        <h1>
          Trade skills,<br /><span className="accent">not money.</span>
        </h1>
        <p className="lead">
          Teach what you know, learn what you don’t. SkillSwap pairs you with people who want your skills and
          have the ones you’re after — a fair barter of knowledge.
        </p>
        <div className="row">
          <Link to="/register" className="btn btn-primary">Start swapping</Link>
          <Link to="/login" className="btn btn-ghost">I have an account</Link>
        </div>
      </div>

      <div className="hero-visual" aria-hidden="true">
        <div className="swap-demo card">
          <div className="swap-side">
            <span className="tag tag-offer">python</span>
            <small className="muted">Arjun teaches</small>
          </div>
          <span className="swap-arrow">⇄</span>
          <div className="swap-side">
            <span className="tag tag-want">guitar</span>
            <small className="muted">Kavya teaches</small>
          </div>
        </div>
      </div>

      <div className="steps">
        {[
          ['01', 'List your skills', 'Add what you can teach and what you want to learn.'],
          ['02', 'Get matched', 'We find people where the trade works both ways.'],
          ['03', 'Swap & rate', 'Send a request, learn together, then rate each other.'],
        ].map(([n, t, d]) => (
          <div key={n} className="card step">
            <span className="step-n">{n}</span>
            <h3>{t}</h3>
            <p className="muted">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
