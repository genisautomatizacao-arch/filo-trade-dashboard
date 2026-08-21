export default function ProfitCard({
  title,
  value,
  valueColor = "text-white",
  icon,
}: {
  title: string;
  value: string | React.ReactNode;
  valueColor?: string;
  icon?: React.ReactNode;
}) {
  return (
    <div className="bg-gray-800 rounded-xl p-6 shadow-md border border-gray-700">
      <div className="flex items-center justify-between">
        <h3 className="text-gray-400 text-sm font-medium">{title}</h3>
        {icon && <div className="text-gray-400">{icon}</div>}
      </div>
      <div className={`mt-2 text-3xl font-bold ${valueColor}`}>
        {value}
      </div>
    </div>
  );
}
