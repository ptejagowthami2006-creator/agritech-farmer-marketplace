const StatCard = ({ icon: Icon, label, value, subtitle, accent = 'forest', trend }) => {
  const accents = {
    forest: 'bg-forest-50 text-forest-700 ring-forest-100',
    harvest: 'bg-harvest-50 text-harvest-700 ring-harvest-200',
    sky: 'bg-sky-50 text-sky-700 ring-sky-100',
    rose: 'bg-rose-50 text-rose-700 ring-rose-100',
    purple: 'bg-purple-50 text-purple-700 ring-purple-100',
    amber: 'bg-amber-50 text-amber-700 ring-amber-100',
  };

  return (
    <div className="card p-5 hover:shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-forest-800/60">{label}</p>
          <p className="mt-2 text-2xl font-extrabold tracking-tight text-forest-950 sm:text-3xl">
            {value}
          </p>
        </div>
        {Icon && (
          <div
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ring-1 ${
              accents[accent] || accents.forest
            }`}
          >
            <Icon className="h-5 w-5" />
          </div>
        )}
      </div>
      {(subtitle || trend) && (
        <div className="mt-3 flex items-center gap-2 text-xs text-forest-900/60">
          {trend && (
            <span className="rounded-full bg-forest-50 px-2 py-0.5 font-semibold text-forest-700">
              {trend}
            </span>
          )}
          {subtitle && <span>{subtitle}</span>}
        </div>
      )}
    </div>
  );
};

export default StatCard;
