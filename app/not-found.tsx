import Link from 'next/link';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#F8FAFC] px-6">
      <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center space-y-4">
        <p className="text-xs font-mono font-semibold text-[#0284C7]">404</p>
        <h1 className="text-2xl font-bold text-slate-900">
          Halaman Tidak Ditemui
        </h1>
        <p className="text-sm text-slate-600 leading-relaxed">
          Maaf, halaman yang anda cari tiada dalam ruang pembelajaran Cerdik.
        </p>
        <Link
          href="/"
          className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-[#0284C7] text-white text-sm font-semibold hover:bg-[#0369A1] transition-colors"
        >
          Kembali ke Halaman Utama
        </Link>
      </div>
    </div>
  );
}
