const STYLES = {
  success: 'border-green-300 bg-green-50 text-green-900',
  error: 'border-red-300 bg-red-50 text-red-900',
  info: 'border-slate-300 bg-slate-100 text-slate-700',
};

export default function Notice({ type = 'info', children }) {
  return (
    <div role={type === 'error' ? 'alert' : 'status'} className={`rounded border px-3 py-2 text-sm ${STYLES[type]}`}>
      {children}
    </div>
  );
}
