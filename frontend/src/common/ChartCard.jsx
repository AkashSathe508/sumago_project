export function ChartCard({
  title,
  headerRight,
  children,
  className = '',
}) {
  return (
    <section
      className={`rounded-[12px] border border-[#E2E5E9] bg-white p-5 shadow-[var(--shadow-card)] ${className}`}
    >
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-[15px] font-bold text-[#17212B]">{title}</h2>
        {headerRight && <div>{headerRight}</div>}
      </div>
      <div>{children}</div>
    </section>
  );
}
