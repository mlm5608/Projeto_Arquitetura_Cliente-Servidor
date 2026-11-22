import { statusLabel } from '../utils/format';

const COLORS = {
  PENDING: 'bg-amber-100 text-amber-800',
  CONFIRMED: 'bg-blue-100 text-blue-800',
  DELIVERED: 'bg-green-100 text-green-800',
  CANCELLED: 'bg-red-100 text-red-800',
};

export default function StatusBadge({ status }) {
  return (
    <span
      className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${
        COLORS[status] || 'bg-slate-100 text-slate-700'
      }`}
    >
      {statusLabel(status)}
    </span>
  );
}