const STYLES = {
  success: 'bg-[#6ee7b71f] text-[#6ee7b7]',
  error: 'rose-glass-alert text-[#fca5a5]',
  info: 'bg-[#ffffff0d] text-[#9fb0c0]',
};

export default function Notice({ type = 'info', children }) {
  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`rounded-[24px] border-0 px-[16px] py-[12px] text-[12px] leading-[16px] font-medium tracking-[0.1px] backdrop-blur-[20px] ${STYLES[type] ?? STYLES.info}`}
    >
      {children}
    </div>
  );
}
