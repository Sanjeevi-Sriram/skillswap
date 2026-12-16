// Initials avatar. The colour is picked from the name so each person always gets the same colour.
const COLORS = ['#2E5E4E', '#3F5A74', '#C98A2B', '#6B5B45', '#4D6B3C', '#5A4E6E'];

export default function Avatar({ name = '?', size = 44 }) {
  const initials = name.split(' ').map((p) => p[0]).join('').slice(0, 2).toUpperCase();
  const hash = [...name].reduce((sum, ch) => sum + ch.charCodeAt(0), 0);
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, fontSize: size * 0.38, background: COLORS[hash % COLORS.length] }}
    >
      {initials}
    </span>
  );
}
