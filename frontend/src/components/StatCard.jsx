export default function StatCard({
  title,
  value,
  icon: Icon,
  color = "text-blue-400",
}) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-xl p-5">
      <div className="flex items-center justify-between">
        <p className="text-slate-400 text-sm">
          {title}
        </p>

        {Icon && (
          <Icon size={24} className={color} />
        )}
      </div>

      <h2 className="text-3xl font-bold text-white mt-4">
        {value ?? 0}
      </h2>
    </div>
  );
}