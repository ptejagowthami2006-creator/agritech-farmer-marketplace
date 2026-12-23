import { Sprout } from 'lucide-react';

const EmptyState = ({ icon: Icon = Sprout, title, description, action }) => (
  <div className="card flex flex-col items-center justify-center px-6 py-14 text-center">
    <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-forest-50 text-forest-600 ring-1 ring-forest-100">
      <Icon className="h-7 w-7" />
    </div>
    <h3 className="mt-4 text-lg font-bold text-forest-950">{title}</h3>
    {description && <p className="mt-1.5 max-w-md text-sm text-forest-900/60">{description}</p>}
    {action && <div className="mt-5">{action}</div>}
  </div>
);

export default EmptyState;
