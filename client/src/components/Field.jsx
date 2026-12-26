export default function Field({ label, error, ...props }) {
  return (
    <div className="field">
      <label>{label}</label>
      <input {...props} />
      {error && <p className="error">{error}</p>}
    </div>
  );
}