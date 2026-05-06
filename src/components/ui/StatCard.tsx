interface StatCardProps {
  label: string;
  value: string | number;
  color: string;
  highlight?: string;
}

export default function StatCard({ label, value, color, highlight }: StatCardProps) {
  return (
    <div className={`bg-white rounded-2xl shadow-sm p-4 border-l-4 ${color}`}>
      <p className="text-xs text-gray-500 uppercase tracking-wide">{label}</p>
      <p className={`text-2xl font-bold mt-1 ${highlight ?? 'text-gray-800'}`}>{value}</p>
    </div>
  );
}
