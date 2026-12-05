export default function TextMask({ text, className = "", delay = 0 }) {
  return (
    <span className={`text-line-mask ${className}`}>
      <span style={{ animationDelay: `${delay}ms` }}>{text}</span>
    </span>
  );
}
