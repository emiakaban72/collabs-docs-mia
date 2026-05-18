import { Link, Head } from '@inertiajs/react';

export default function Welcome({ auth }) {
    return (
        <>
            <Head title="Selamat Datang di Creative Writing Collab" />
            
            {/* Background Off-white Minimalis */}
            <div className="min-h-screen bg-[#FAF9F6] font-sans text-[#2C3326] selection:bg-[#8CA875] selection:text-white">
                
                {/* NAVBAR */}
                <nav className="fixed w-full z-50 top-0 bg-[#FAF9F6] border-b border-[#E4E8DF]">
                    <div className="max-w-5xl mx-auto px-6 h-16 flex justify-between items-center">
                        {/* Logo */}
                        <div className="flex items-center gap-2">
                            <div className="w-6 h-6 rounded bg-[#8CA875] flex items-center justify-center">
                                <span className="text-white font-bold text-xs">C</span>
                            </div>
                            <span className="font-semibold text-base tracking-tight text-[#2C3326]">
                                Creative Writing Collab
                            </span>
                        </div>
                        
                        {/* Nav Links */}
                        <div className="flex items-center gap-6 text-sm">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="text-[#5A6D4B] hover:text-[#2C3326] transition-colors"
                                >
                                    Masuk ke Dashboard
                                </Link>
                            ) : (
                                <>
                                    <Link
                                        href={route('login')}
                                        className="text-[#5A6D4B] hover:text-[#2C3326] transition-colors"
                                    >
                                        Masuk
                                    </Link>
                                    <Link
                                        href={route('register')}
                                        className="bg-[#8CA875] hover:bg-[#789361] text-white px-4 py-1.5 rounded text-sm transition-colors"
                                    >
                                        Daftar Gratis
                                    </Link>
                                </>
                            )}
                        </div>
                    </div>
                </nav>

                {/* HERO SECTION */}
                <div className="pt-36 pb-20 px-6">
                    <div className="max-w-3xl mx-auto text-center">
                        <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-[#2C3326] leading-tight">
                            Menulis Bersama, <span className="text-[#8CA875]">Tanpa Batas Ruang</span>
                        </h1>
                        
                        <p className="mt-4 text-base text-[#5A6D4B] max-w-xl mx-auto leading-relaxed">
                            Wujudkan ide tulisanmu secara <i>real-time</i>. Dilengkapi pelacakan kursor langsung dan riwayat versi yang aman.
                        </p>
                        
                        <div className="mt-8 flex justify-center">
                            {auth.user ? (
                                <Link
                                    href={route('dashboard')}
                                    className="bg-[#8CA875] hover:bg-[#789361] text-white font-medium px-6 py-2.5 rounded transition-colors"
                                >
                                    Lanjutkan Menulis 
                                </Link>
                            ) : (
                                <Link
                                    href={route('register')}
                                    className="bg-[#8CA875] hover:bg-[#789361] text-white font-medium px-6 py-2.5 rounded transition-colors"
                                >
                                    Mulai Sekarang
                                </Link>
                            )}
                        </div>
                    </div>
                </div>

                {/* FEATURES SECTION */}
                <div className="bg-white py-16 border-t border-[#E4E8DF]">
                    <div className="max-w-4xl mx-auto px-6">
                        <div className="grid md:grid-cols-3 gap-8">
                            {/* Feature 1 */}
                            <div className="space-y-2">
                                <h3 className="font-semibold text-base text-[#2C3326]">Kolaborasi Real-time</h3>
                                <p className="text-sm text-[#5A6D4B] leading-relaxed">
                                    Lihat setiap ketikan rekanmu secara langsung tanpa bentrok data. Semua sinkron dengan teknologi WebSockets.
                                </p>
                            </div>

                            {/* Feature 2 */}
                            <div className="space-y-2">
                                <h3 className="font-semibold text-base text-[#2C3326]">Mesin Waktu (Riwayat)</h3>
                                <p className="text-sm text-[#5A6D4B] leading-relaxed">
                                    Dokumen tersimpan otomatis. Pulihkan tulisan ke versi mana pun sebelumnya dengan aman hanya dalam satu klik.
                                </p>
                            </div>

                            {/* Feature 3 */}
                            <div className="space-y-2">
                                <h3 className="font-semibold text-base text-[#2C3326]">Pemantau Kehadiran</h3>
                                <p className="text-sm text-[#5A6D4B] leading-relaxed">
                                    Ketahui siapa saja yang sedang aktif membaca atau menyunting dokumen melalui indikator kursor yang simpel.
                                </p>
                            </div>
                        </div>
                    </div>
                </div>

                {/* FOOTER */}
                <footer className="bg-[#FAF9F6] text-[#5A6D4B] py-8 border-t border-[#E4E8DF]">
                    <div className="max-w-4xl mx-auto px-6 flex flex-col sm:flex-row justify-between items-center gap-4 text-xs">
                        <span className="font-medium text-[#2C3326]">Creative Writing Collab</span>
                        <p>© {new Date().getFullYear()} – Mimut</p>
                    </div>
                </footer>

            </div>
        </>
    );
}