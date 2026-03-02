// Props:
//   title      – card title string
//   value      – formatted display value (string)
//   change     – e.g. "+12.4%" or "-3.1%"
//   icon       – JSX svg element
//   accentColor – tailwind bg-* class e.g. "bg-blue-600"
//   loading    – boolean

export default function StatsCard({
  title,
  value,
  change,
  icon,
  accentColor = "bg-blue-600",
  loading,
}) {
  const isPositive = change?.startsWith("+");
  const isNeutral = !change || change === "0%";

  if (loading) {
    return (
      <div className="bg-white rounded-2xl border border-slate-100 p-5 animate-pulse">
        <div className="h-3 w-24 bg-slate-100 rounded mb-4" />
        <div className="h-7 w-20 bg-slate-100 rounded mb-2" />
        <div className="h-3 w-16 bg-slate-100 rounded" />
      </div>
    );
  }

  return (
    <div className="bg-white rounded-2xl border border-slate-100 p-5 hover:shadow-md hover:shadow-slate-100 hover:-translate-y-0.5 transition-all duration-200 group">
      <div className="flex items-start justify-between mb-4">
        {/* Icon */}
        <div
          className={`w-10 h-10 rounded-xl ${accentColor} flex items-center justify-center text-white shadow-sm`}
        >
          {icon}
        </div>

        {/* Change badge */}
        {change && (
          <span
            className={`
              inline-flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg
              ${
                isNeutral
                  ? "bg-slate-100 text-slate-500"
                  : isPositive
                    ? "bg-emerald-50 text-emerald-600"
                    : "bg-red-50 text-red-600"
              }
            `}
          >
            {!isNeutral && (
              <svg
                className={`w-2.5 h-2.5 ${isPositive ? "" : "rotate-180"}`}
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path
                  fillRule="evenodd"
                  d="M5.293 9.707a1 1 0 010-1.414l4-4a1 1 0 011.414 0l4 4a1 1 0 01-1.414 1.414L11 7.414V15a1 1 0 11-2 0V7.414L6.707 9.707a1 1 0 01-1.414 0z"
                  clipRule="evenodd"
                />
              </svg>
            )}
            {change}
          </span>
        )}
      </div>

      <p className="text-2xl font-bold text-slate-900 tracking-tight mb-1">
        {value ?? "—"}
      </p>
      <p className="text-xs text-slate-500 font-medium">{title}</p>

      {/* Bottom accent line */}
      <div
        className={`mt-4 h-0.5 rounded-full ${accentColor} opacity-20 group-hover:opacity-40 transition-opacity`}
      />
    </div>
  );
}
