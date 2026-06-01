export default function Spinner({ size = 'md' }) {
  return <div className={`spinner${size === 'lg' ? ' spinner-lg' : ''}`} aria-label="Loading" />;
}
