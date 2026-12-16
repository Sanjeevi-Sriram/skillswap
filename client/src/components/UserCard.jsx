import { Link } from 'react-router-dom';
import Avatar from './Avatar';
import SkillTag from './SkillTag';
import Stars from './Stars';

// Card used on Matches and Explore. `match` (optional) highlights the overlapping skills.
export default function UserCard({ user, match }) {
  const hits = new Set([...(match?.theyTeachMe || []), ...(match?.iTeachThem || [])]);
  return (
    <Link to={`/users/${user.id || user._id}`} className={`card user-card ${match?.type === 'perfect' ? 'is-perfect' : ''}`}>
      {match && (
        <span className={`badge badge-${match.type}`}>{match.type === 'perfect' ? '⇄ Perfect swap' : '→ Can teach you'}</span>
      )}
      <div className="user-head">
        <Avatar name={user.name} />
        <div>
          <h3>{user.name}</h3>
          <p className="muted small">{user.college || 'Independent learner'}</p>
        </div>
      </div>
      {user.rating ? (
        <p className="small rating-line"><Stars value={user.rating} /> {user.rating} ({user.ratingCount})</p>
      ) : (
        <p className="small muted rating-line">No ratings yet</p>
      )}
      <p className="label">Teaches</p>
      <div className="tags">
        {user.skillsOffered.map((s) => <SkillTag key={s} skill={s} variant={hits.has(s) ? 'hit' : 'offer'} />)}
      </div>
      <p className="label">Wants to learn</p>
      <div className="tags">
        {user.skillsWanted.map((s) => <SkillTag key={s} skill={s} variant={hits.has(s) ? 'hit' : 'want'} />)}
      </div>
    </Link>
  );
}
