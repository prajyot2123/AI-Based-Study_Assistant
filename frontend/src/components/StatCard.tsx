type Props = {
  label: string;
  value: string;
  hint: string;
  onClick?: () => void;
};

export const StatCard = ({ label, value, hint, onClick }: Props) => {
  const sharedClass =
    'group rounded-2xl border border-orange-200/30 bg-white/50 p-5 text-left transition duration-200 hover:-translate-y-0.5 hover:border-orange-300/50 hover:bg-orange-50/40';

  const content = (
    <>
      <p className="text-[11px] uppercase tracking-[0.2em] text-slate-600/75">{label}</p>
      <p className="mt-2 text-3xl font-semibold text-slate-900">{value}</p>
      <p className="mt-2 text-sm text-slate-600/85">{hint}</p>
      <p className="mt-3 text-[11px] uppercase tracking-[0.18em] text-orange-600/75 opacity-0 transition group-hover:opacity-100">Open</p>
    </>
  );

  if (onClick) {
    return (
      <button
        onClick={onClick}
        className={`${sharedClass} focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-orange-400/70`}
      >
        {content}
      </button>
    );
  }

  return <div className={sharedClass}>{content}</div>;
};
