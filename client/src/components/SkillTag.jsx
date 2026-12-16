// A small pill showing a skill. variant: "offer" (teaches) | "want" (learns) | "hit" (matched skill)
export default function SkillTag({ skill, variant = 'offer', onRemove }) {
  return (
    <span className={`tag tag-${variant}`}>
      {skill}
      {onRemove && (
        <button type="button" className="tag-x" onClick={() => onRemove(skill)} aria-label={`Remove ${skill}`}>
          ×
        </button>
      )}
    </span>
  );
}
