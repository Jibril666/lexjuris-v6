export default function StatusBadge({ status }) {
  const map = {
    'Aktif': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Selesai': 'bg-blue-50 text-blue-700 border border-blue-200',
    'Ditangguhkan': 'bg-yellow-50 text-yellow-700 border border-yellow-200',
    'Closed': 'bg-gray-100 text-gray-600 border border-gray-200',
    'On-Progress': 'bg-indigo-50 text-indigo-700 border border-indigo-200',
    'Pending': 'bg-orange-50 text-orange-700 border border-orange-200',
    'Lunas': 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    'Belum Bayar': 'bg-red-50 text-red-700 border border-red-200',
    'Jatuh Tempo': 'bg-rose-100 text-rose-700 border border-rose-300',
    'Cicilan': 'bg-purple-50 text-purple-700 border border-purple-200',
    'Aktif': 'bg-green-50 text-green-700 border border-green-200',
    'Nonaktif': 'bg-gray-100 text-gray-500 border border-gray-200',
    'Terverifikasi': 'bg-teal-50 text-teal-700 border border-teal-200',
    'Menunggu': 'bg-amber-50 text-amber-700 border border-amber-200',
  };
  const cls = map[status] || 'bg-gray-100 text-gray-600 border border-gray-200';
  return (
    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold ${cls}`}>
      {status}
    </span>
  );
}
