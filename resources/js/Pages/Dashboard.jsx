import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head, Link, router } from '@inertiajs/react';

export default function Dashboard({ auth, documents }) {
    
    const createNewDocument = () => {
        const newId = Date.now();
        router.visit(`/document/${newId}`);
    };

    const handleDelete = (id) => {
        if (confirm('Apakah Anda yakin ingin menghapus dokumen ini?')) {
            router.delete(`/document/${id}`);
        }
    };

    return (
        <AuthenticatedLayout
            user={auth.user}
            header={<h2 className="font-bold text-2xl text-[#3F4E35] leading-tight tracking-tight">Dashboard Dokumen</h2>}
        >
            <Head title="Dashboard" />

            <div className="py-12 bg-[#FAFAF8] min-h-[calc(100vh-73px)]">
                <div className="max-w-7xl mx-auto sm:px-6 lg:px-8">
                    
                    {/* TOMBOL BUAT DOKUMEN BARU */}
                    <div className="mb-8 flex justify-end">
                        <button 
                            onClick={createNewDocument}
                            className="bg-[#8CA875] hover:bg-[#789361] text-white font-semibold py-3 px-6 rounded-xl shadow-md shadow-[#8CA875]/30 hover:shadow-lg transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
                        >
                            <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="currentColor" className="w-5 h-5">
                                <path strokeLinecap="round" strokeLinejoin="round" d="M12 4.5v15m7.5-7.5h-15" />
                            </svg>
                            Buat Dokumen Baru
                        </button>
                    </div>

                    {/* GRID DOKUMEN */}
                    <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        
                        {documents.length > 0 ? (
                            documents.map((doc) => (
                                <div 
                                    key={doc.id}
                                    className="relative bg-white overflow-hidden shadow-sm shadow-[#8CA875]/5 rounded-2xl hover:shadow-xl hover:shadow-[#8CA875]/10 transition-all border border-[#E8EAE3] group transform hover:-translate-y-1"
                                >
                                    {/* Tombol Hapus Modern */}
                                    <button
                                        onClick={() => handleDelete(doc.id)}
                                        className="absolute top-3 right-3 z-10 bg-white/80 backdrop-blur-sm hover:bg-red-50 text-gray-400 hover:text-red-500 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all shadow-sm border border-[#E8EAE3] hover:border-red-200"
                                        title="Hapus Dokumen"
                                    >
                                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                        </svg>
                                    </button>

                                   
                                    {/* Area Preview Dokumen */}
                                    <Link href={`/document/${doc.id}`} className="flex flex-col h-full">
                                        <div className="h-44 bg-[#FAFAF8] border-b border-[#E8EAE3] flex items-center justify-center p-6 overflow-hidden relative">
                                            {/* Efek Garis Tepi Kertas di dalam Preview */}
                                            <div className="absolute top-0 bottom-0 left-6 w-[1px] bg-[#E8EAE3]"></div>
                                            <div className="absolute top-0 bottom-0 right-6 w-[1px] bg-[#E8EAE3]"></div>
                                            
                                            <div 
                                                className="text-xs text-[#5A6D4B] w-full h-full text-left opacity-70 prose prose-sm max-w-none line-clamp-6"
                                                dangerouslySetInnerHTML={{ __html: doc.content ? doc.content.substring(0, 200) + '...' : '<i class="text-gray-400 font-light">Dokumen masih kosong... mulailah menulis sesuatu yang luar biasa.</i>' }}
                                            />
                                        </div>
                                        
                                        {/* Area Detail Dokumen */}
                                        <div className="p-5 flex-1 flex flex-col justify-between bg-white">
                                            <h3 className="font-bold text-[#3F4E35] truncate pr-6 mb-2">{doc.title}</h3>
                                            
                                            <div className="flex justify-between items-center mt-auto pt-2 border-t border-gray-50">
                                                <div className="flex items-center gap-1.5 text-xs font-medium text-[#A6B29C]">
                                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3.5 h-3.5">
                                                        <path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                                                    </svg>
                                                    {new Date(doc.updated_at).toLocaleDateString('id-ID', { day: 'numeric', month: 'short', year: 'numeric' })}
                                                </div>
                                                
                                                {/* Badge Hijau Matcha Elegan */}
                                                {doc.user_id !== auth.user.id && (
                                                    <span className="bg-[#8CA875]/10 text-[#5A6D4B] border border-[#8CA875]/20 px-2.5 py-0.5 rounded-full text-[10px] font-bold tracking-wide">
                                                        Dibagikan
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    </Link>
                                </div>
                            ))
                        ) : (
                            /* STATE KOSONG (EMPTY STATE) */
                            <div className="col-span-full flex flex-col items-center justify-center py-20 bg-white rounded-2xl shadow-sm border-2 border-dashed border-[#8CA875]/30">
                                <div className="w-20 h-20 bg-[#8CA875]/10 rounded-full flex items-center justify-center mb-4">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={1.5} stroke="currentColor" className="w-10 h-10 text-[#8CA875]">
                                        <path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m3.75 9v6m3 3H3.375a1.125 1.125 0 01-1.125-1.125V14.25m17.25 4.5a1.5 1.5 0 01-3 0m3 0a1.5 1.5 0 00-3 0m3 0h1.125c.621 0 1.129-.504 1.09-1.124a17.902 17.902 0 00-3.213-9.193 2.056 2.056 0 00-1.58-.86H14.25M16.5 18.75h-2.25m0-11.177v-.958c0-.568-.422-1.048-.987-1.106a48.554 48.554 0 00-10.026 0 1.106 1.106 0 00-.987 1.106v7.635m12-6.677v6.677m0 4.5v-4.5m0 0h-12" />
                                    </svg>
                                </div>
                                <h3 className="text-lg font-bold text-[#3F4E35] mb-1">Belum ada dokumen</h3>
                                <p className="text-[#5A6D4B] text-sm max-w-sm text-center">
                                    Kanvas tulisanmu masih kosong. Klik tombol "Buat Dokumen Baru" di atas untuk mulai berkolaborasi!
                                </p>
                            </div>
                        )}

                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}