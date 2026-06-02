import React, { useEffect, useState, useRef, useMemo } from 'react';
import AuthenticatedLayout from '@/Layouts/AuthenticatedLayout';
import { Head } from '@inertiajs/react';
import { useEditor, EditorContent, NodeViewWrapper, ReactNodeViewRenderer } from '@tiptap/react';
import { Extension } from '@tiptap/core';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import TextAlign from '@tiptap/extension-text-align';
import TextStyle from '@tiptap/extension-text-style';
import Color from '@tiptap/extension-color';
import Image from '@tiptap/extension-image';
import html2pdf from 'html2pdf.js';

import * as Y from 'yjs';
import Collaboration from '@tiptap/extension-collaboration';
import CollaborationCursor from '@tiptap/extension-collaboration-cursor';
import { HocuspocusProvider } from '@hocuspocus/provider';
import axios from 'axios'; 

const FontSize = Extension.create({
    name: 'fontSize',
    addOptions() { return { types: ['textStyle'] }; },
    addGlobalAttributes() {
        return [{
            types: this.options.types,
            attributes: {
                fontSize: {
                    default: null,
                    parseHTML: element => element.style.fontSize.replace(/['"]+/g, ''),
                    renderHTML: attributes => {
                        if (!attributes.fontSize) return {};
                        return { style: `font-size: ${attributes.fontSize}` };
                    },
                },
            },
        }];
    },
    addCommands() {
        return {
            setFontSize: fontSize => ({ chain }) => chain().setMark('textStyle', { fontSize }).run(),
            unsetFontSize: () => ({ chain }) => chain().setMark('textStyle', { fontSize: null }).removeEmptyTextStyle().run(),
        };
    },
});

const ResizableImageNode = (props) => {
    return (
        <NodeViewWrapper className="relative inline-block group" style={{ width: props.node.attrs.width || '100%' }}>
            <img
                src={props.node.attrs.src}
                style={{ width: '100%', height: 'auto', display: 'block', borderRadius: '8px' }}
                className={props.selected ? 'outline outline-4 outline-[#8CA875] shadow-md transition-all' : 'transition-all'}
            />
            {props.selected && (
                <div className="absolute top-2 left-2 flex gap-1 bg-white/95 backdrop-blur-sm p-1.5 rounded-lg shadow-lg border border-[#E8EAE3] z-50">
                    <button onClick={() => props.updateAttributes({ width: '25%' })} className="px-2 py-1 text-xs text-[#5A6D4B] hover:bg-[#8CA875] hover:text-white rounded-md font-medium transition-colors">25%</button>
                    <button onClick={() => props.updateAttributes({ width: '50%' })} className="px-2 py-1 text-xs text-[#5A6D4B] hover:bg-[#8CA875] hover:text-white rounded-md font-medium transition-colors">50%</button>
                    <button onClick={() => props.updateAttributes({ width: '75%' })} className="px-2 py-1 text-xs text-[#5A6D4B] hover:bg-[#8CA875] hover:text-white rounded-md font-medium transition-colors">75%</button>
                    <button onClick={() => props.updateAttributes({ width: '100%' })} className="px-2 py-1 text-xs text-[#5A6D4B] hover:bg-[#8CA875] hover:text-white rounded-md font-medium transition-colors">100%</button>
                </div>
            )}
        </NodeViewWrapper>
    );
};

const CustomImage = Image.extend({
    addAttributes() { return { ...this.parent?.(), width: { default: '100%' } }; },
    addNodeView() { return ReactNodeViewRenderer(ResizableImageNode); },
});

const CollaborationEditor = ({ user, ydoc, provider, document, title, onEditorTyping }) => {
    const [saveStatus, setSaveStatus] = useState('Tersimpan ke drive');
    const [paperSize, setPaperSize] = useState('A4');
    const [orientation, setOrientation] = useState('portrait');

    const editor = useEditor({
        extensions: [
            StarterKit.configure({ history: false }),
            Underline,
            TextAlign.configure({ types: ['heading', 'paragraph'] }),
            TextStyle,
            Color,
            CustomImage.configure({ inline: true, allowBase64: true }),
            FontSize, 
            Collaboration.configure({ document: ydoc }),
            CollaborationCursor.configure({ provider: provider, user: user }),
        ],
        onUpdate: ({ editor }) => {
            setSaveStatus('Menyimpan...');
            if (window.saveTimeout) clearTimeout(window.saveTimeout);
            window.saveTimeout = setTimeout(() => {
                axios.put(`/document/${document.id}`, { content: editor.getHTML() })
                     .then(() => setSaveStatus('Tersimpan ke drive'))
                     .catch(() => setSaveStatus('Gagal!'));
            }, 2000);
            if (onEditorTyping) onEditorTyping();
        }
    });

    useEffect(() => {
        if (editor && document.content && editor.isEmpty) {
            editor.commands.setContent(document.content);
        }
        const handleRestoreEvent = (e) => {
            if (editor) editor.commands.setContent(e.detail);
        };
        window.addEventListener('restore-version', handleRestoreEvent);
        return () => window.removeEventListener('restore-version', handleRestoreEvent);
    }, [editor, document.content]);

    const exportPDF = () => {
        if(editor) editor.commands.blur(); 
        const element = window.document.querySelector('.document-paper');
        html2pdf().set({
            margin: 10, filename: `${title}.pdf`,
            jsPDF: { unit: 'mm', format: paperSize.toLowerCase(), orientation: orientation }
        }).from(element).save();
    };

    const exportWord = () => {
        if(editor) editor.commands.blur();
        const sourceHTML = "<html xmlns:o='urn:schemas-microsoft-com:office:office' xmlns:w='urn:schemas-microsoft-com:office:word' xmlns='http://www.w3.org/TR/REC-html40'><head><meta charset='utf-8'></head><body>" + editor.getHTML() + "</body></html>";
        const source = 'data:application/vnd.ms-word;charset=utf-8,' + encodeURIComponent(sourceHTML);
        const fileDownload = window.document.createElement("a");
        fileDownload.href = source;
        fileDownload.download = `${title}.doc`;
        fileDownload.click();
    };

    const getPaperStyles = () => {
        let w = 794, h = 1123;
        if(paperSize === 'Letter') { w = 816; h = 1056; }
        if(paperSize === 'Legal') { w = 816; h = 1344; }
        return orientation === 'landscape' ? { width: `${h}px`, minHeight: `${w}px` } : { width: `${w}px`, minHeight: `${h}px` };
    };

    return (
        <div className="flex flex-col h-full bg-[#FAFAF8] rounded-b-xl border border-[#E8EAE3] relative">
            <div className="bg-white p-3 border-b border-[#E8EAE3] flex flex-wrap justify-between items-center gap-4 sticky top-0 z-40 shadow-sm rounded-t-xl">
                <div className="flex flex-wrap items-center gap-3">
                    {editor && (
                        <>
                            {/* KELOMPOK PENGATURAN KERTAS */}
                            <div className="flex items-center gap-1 bg-[#FAFAF8] border border-[#E8EAE3] rounded-lg px-2 py-1.5">
                                <select value={paperSize} onChange={(e) => setPaperSize(e.target.value)} className="text-sm text-[#3F4E35] bg-transparent border-none focus:ring-0 py-0 pl-1 pr-6 cursor-pointer font-medium">
                                    <option value="A4">A4</option><option value="Letter">Letter</option><option value="Legal">Legal</option>
                                </select>
                                <div className="w-px h-4 bg-[#E8EAE3] mx-1"></div>
                                <select value={orientation} onChange={(e) => setOrientation(e.target.value)} className="text-sm text-[#3F4E35] bg-transparent border-none focus:ring-0 py-0 pl-1 pr-6 cursor-pointer font-medium">
                                    <option value="portrait">Potret</option><option value="landscape">Lanskap</option>
                                </select>
                            </div>

                            {/* KELOMPOK FONT & WARNA */}
                            <div className="flex items-center gap-2 bg-[#FAFAF8] border border-[#E8EAE3] rounded-lg px-2 py-1.5">
                                <select onChange={(e) => e.target.value === 'default' ? editor.chain().focus().unsetFontSize().run() : editor.chain().focus().setFontSize(e.target.value).run()} className="text-sm text-[#3F4E35] bg-transparent border-none focus:ring-0 py-0 pl-1 pr-6 cursor-pointer font-medium">
                                    <option value="default">Normal</option><option value="10pt">10</option><option value="12pt">12</option><option value="14pt">14</option><option value="18pt">18</option><option value="24pt">24</option>
                                </select>
                                <div className="w-px h-4 bg-[#E8EAE3]"></div>
                                <input type="color" onInput={e => editor.chain().focus().setColor(e.target.value).run()} value={editor.getAttributes('textStyle').color || '#000000'} className="w-5 h-5 p-0 border-none cursor-pointer bg-transparent rounded" />
                            </div>

                            {/* KELOMPOK TEXT STYLE */}
                            <div className="flex bg-[#FAFAF8] border border-[#E8EAE3] rounded-lg p-1">
                                <button onClick={() => editor.chain().focus().toggleBold().run()} className={`px-2.5 py-1 rounded-md font-bold transition-colors ${editor.isActive('bold') ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>B</button>
                                <button onClick={() => editor.chain().focus().toggleItalic().run()} className={`px-2.5 py-1 rounded-md italic transition-colors ${editor.isActive('italic') ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>I</button>
                                <button onClick={() => editor.chain().focus().toggleUnderline().run()} className={`px-2.5 py-1 rounded-md underline transition-colors ${editor.isActive('underline') ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>U</button>
                            </div>

                            {/* KELOMPOK ALIGNMENT */}
                            <div className="flex bg-[#FAFAF8] border border-[#E8EAE3] rounded-lg p-1">
                                <button onClick={() => editor.chain().focus().setTextAlign('left').run()} className={`px-2.5 py-1 rounded-md text-sm font-medium transition-colors ${editor.isActive({ textAlign: 'left' }) ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>Kiri</button>
                                <button onClick={() => editor.chain().focus().setTextAlign('center').run()} className={`px-2.5 py-1 rounded-md text-sm font-medium transition-colors ${editor.isActive({ textAlign: 'center' }) ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>Tengah</button>
                                <button onClick={() => editor.chain().focus().setTextAlign('right').run()} className={`px-2.5 py-1 rounded-md text-sm font-medium transition-colors ${editor.isActive({ textAlign: 'right' }) ? 'bg-[#8CA875]/20 text-[#3F4E35]' : 'text-[#5A6D4B] hover:bg-white hover:text-[#3F4E35]'}`}>Kanan</button>
                            </div>
                        </>
                    )}
                </div>

                <div className="flex items-center gap-3 ml-auto">
                    <span className="text-xs text-[#A6B29C] italic mr-2">{saveStatus}</span>
                    <button onClick={exportPDF} className="bg-red-50 hover:bg-red-100 text-red-600 border border-red-100 transition-colors text-xs font-bold py-2 px-4 rounded-lg">PDF</button>
                    <button onClick={exportWord} className="bg-blue-50 hover:bg-blue-100 text-blue-600 border border-blue-100 transition-colors text-xs font-bold py-2 px-4 rounded-lg">Word</button>
                </div>
            </div>
            
            <style>{`
                .collaboration-cursor__caret { border-left: 2px solid #3F4E35; border-right: 2px solid #3F4E35; margin-left: -2px; margin-right: -2px; pointer-events: none; position: relative; word-break: normal; }
                .collaboration-cursor__label { border-radius: 4px 4px 4px 0; color: #FFFFFF; font-size: 11px; font-style: normal; font-weight: 600; left: -1px; line-height: normal; padding: 0.2rem 0.4rem; position: absolute; top: -1.5em; user-select: none; white-space: nowrap; box-shadow: 0 1px 3px rgba(0,0,0,0.1); }
                .ProseMirror { min-height: 100%; outline: none; color: #2C3326; line-height: 1.6; }
                .ProseMirror p { margin-bottom: 0.75rem; }
                .ProseMirror ::selection { background-color: rgba(140, 168, 117, 0.3); }
                .document-paper img { max-width: 100%; height: auto; display: block; margin: 16px 0; border-radius: 8px; }
            `}</style>

            <div className="editor-container bg-[#F4F5F0] p-4 sm:p-8 overflow-auto flex justify-center flex-1 h-[75vh]">
                <div className="document-paper bg-white shadow-xl border border-[#E8EAE3] p-10 sm:p-16 transition-all duration-300" style={getPaperStyles()}>
                    <EditorContent editor={editor} />
                </div>
            </div>
        </div>
    );
};

export default function EditorPage({ auth, document, collaborators = [] }) {
    const [status, setStatus] = useState('connecting');
    const [isSynced, setIsSynced] = useState(false);
    const [title, setTitle] = useState(document.title);
    
    const [ydoc, setYdoc] = useState(null);
    const [provider, setProvider] = useState(null);

    const [isShareOpen, setIsShareOpen] = useState(false);
    const [isHistoryOpen, setIsHistoryOpen] = useState(false);
    const [isPresenceOpen, setIsPresenceOpen] = useState(false);

    const [isPublic, setIsPublic] = useState(document.is_public === 1 || document.is_public === true);

    const [activeUsers, setActiveUsers] = useState([]);
    const [versions, setVersions] = useState([]);
    const [versionName, setVersionName] = useState('');

    const currentUser = useMemo(() => ({
        id: auth?.user?.id || Math.random().toString(36).substring(7),
        name: auth?.user?.name || 'Anonim',
        color: '#' + Math.floor(Math.random()*16777215).toString(16).padStart(6, '0'),
    }), [auth?.user?.id]);

    const idleTimerRef = useRef(null);

    const handleEditorTyping = () => {
        if (idleTimerRef.current) clearTimeout(idleTimerRef.current);
        idleTimerRef.current = setTimeout(() => {
            const currentHTML = window.document.querySelector('.ProseMirror').innerHTML;
            axios.post(`/document/${document.id}/version`, { content: currentHTML, version_name: 'Penyimpanan Otomatis' }).then(() => fetchVersions()); 
        }, 120000); 
    };

    const handleTogglePublic = () => {
        const newValue = !isPublic;
        setIsPublic(newValue);
        axios.put(`/document/${document.id}/public`, { is_public: newValue }).catch(() => setIsPublic(!newValue)); 
    };

    const copyToClipboard = () => {
        navigator.clipboard.writeText(window.location.href);
        alert('📋 Tautan berhasil disalin!');
    };

    const fetchVersions = () => axios.get(`/document/${document.id}/versions`).then(res => setVersions(res.data));

    const handleSaveVersion = (e) => {
        e.preventDefault();
        const currentHTML = window.document.querySelector('.ProseMirror').innerHTML;
        axios.post(`/document/${document.id}/version`, {
            content: currentHTML,
            version_name: versionName || 'Versi ' + new Date().toLocaleTimeString('id-ID')
        }).then(() => { setVersionName(''); fetchVersions(); });
    };

    const handleRestore = (versionId) => {
        const currentHTML = window.document.querySelector('.ProseMirror').innerHTML;
        axios.post(`/document/${document.id}/version`, { content: currentHTML, version_name: 'Cadangan Sistem (Pra-Pemulihan)' }).then(() => {
            axios.post(`/document/${document.id}/version/${versionId}/restore`).then(res => {
                window.dispatchEvent(new CustomEvent('restore-version', { detail: res.data.content }));
                fetchVersions(); 
                alert('Berhasil dipulihkan.');
            });
        });
    };

    useEffect(() => {
        const doc = new Y.Doc();
        const wsUrl = `ws://${window.location.hostname}:1234`;
        const prov = new HocuspocusProvider({ url: wsUrl, name: `document-${document.id}`, document: doc });
        setYdoc(doc); setProvider(prov);
        prov.on('synced', () => { setStatus('connected'); setIsSynced(true); prov.awareness.setLocalStateField('user', currentUser); });
        prov.awareness.on('change', () => {
            const users = Array.from(prov.awareness.getStates().values()).map(s => s.user).filter(Boolean);
            const uniqueUsers = Array.from(new Map(users.map(u => [u.id, u])).values());
            setActiveUsers(uniqueUsers);
        });
        return () => { prov.destroy(); doc.destroy(); };
    }, [document.id, currentUser]);

    return (
        <AuthenticatedLayout
            user={auth?.user}
            header={
                <div className="flex justify-between items-center relative">
                    <input 
                        type="text" 
                        value={title} 
                        onChange={(e) => setTitle(e.target.value)} 
                        onBlur={() => axios.put(`/document/${document.id}`, { title })} 
                        className="font-bold text-2xl text-[#3F4E35] border-none bg-transparent hover:bg-white focus:bg-white focus:ring-2 focus:ring-[#8CA875]/30 rounded-lg p-1 w-1/3 transition-colors tracking-tight" 
                    />

                    <div className="flex items-center gap-4">
                        <div className="flex items-center">
                            <div className="flex -space-x-2 cursor-pointer hover:scale-105 transition-transform" onClick={() => setIsPresenceOpen(true)}>
                                {activeUsers.slice(0, 3).map((u, i) => (
                                    <div key={i} className="w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold text-white shadow-sm" style={{ backgroundColor: u.color }}>
                                        {u.name.charAt(0).toUpperCase()}
                                    </div>
                                ))}
                                {activeUsers.length > 3 && (
                                    <div className="w-9 h-9 rounded-full border-2 border-white bg-[#FAFAF8] flex items-center justify-center text-xs font-bold text-[#5A6D4B] shadow-sm">
                                        +{activeUsers.length - 3}
                                    </div>
                                )}
                            </div>
                            <button onClick={() => setIsPresenceOpen(true)} className="ml-3 text-sm font-semibold text-[#8CA875] hover:text-[#6B8556] transition-colors hover:underline">Kelola Akses</button>
                        </div>

                        <div className="w-px h-6 bg-[#E8EAE3]"></div>

                        <span className={`px-3 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 shadow-sm border ${status === 'connected' ? 'bg-[#8CA875]/10 text-[#5A6D4B] border-[#8CA875]/20' : 'bg-red-50 text-red-600 border-red-100'}`}>
                            {status === 'connected' ? (
                                <><span className="w-2 h-2 rounded-full bg-[#8CA875] animate-pulse"></span> Online</>
                            ) : (
                                <><span className="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> Menghubungkan...</>
                            )}
                        </span>

                        <button onClick={() => { setIsHistoryOpen(!isHistoryOpen); setIsShareOpen(false); fetchVersions(); }} className="bg-white hover:bg-[#FAFAF8] text-[#5A6D4B] hover:text-[#3F4E35] border border-[#E8EAE3] font-bold py-2 px-4 rounded-xl text-sm transition-colors shadow-sm flex items-center gap-2">
                             Riwayat
                        </button>

                        {document.user_id === auth.user.id && (
                            <button onClick={() => { setIsShareOpen(!isShareOpen); setIsHistoryOpen(false); }} className="bg-[#8CA875] hover:bg-[#789361] text-white font-bold py-2 px-5 rounded-xl text-sm shadow-md shadow-[#8CA875]/20 transition-all transform hover:-translate-y-0.5 flex items-center gap-2">
                                 Bagikan
                            </button>
                        )}
                    </div>

                    {/* MODAL KELOLA AKSES */}
                    {isPresenceOpen && (
                        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-[100]">
                            <div className="bg-white rounded-2xl shadow-2xl w-[400px] p-7 border border-[#E8EAE3]">
                                <div className="flex justify-between items-center mb-6 border-b border-[#E8EAE3] pb-4">
                                    <h3 className="font-bold text-xl text-[#3F4E35]">Akses Dokumen</h3>
                                    <button onClick={() => setIsPresenceOpen(false)} className="text-[#A6B29C] hover:text-red-500 bg-gray-50 hover:bg-red-50 rounded-full p-1.5 transition-colors">
                                        <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-5 h-5"><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                                    </button>
                                </div>

                                <div className="space-y-3 max-h-[400px] overflow-y-auto pr-2">
                                    {collaborators.length > 0 ? collaborators.map(collab => {
                                        const isOnline = activeUsers.some(au => au.id === collab.id);
                                        return (
                                            <div key={collab.id} className="flex items-center justify-between p-3 bg-[#FAFAF8] hover:bg-[#F4F5F0] border border-[#E8EAE3] rounded-xl transition-colors">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-10 h-10 rounded-full bg-white flex items-center justify-center font-bold text-[#8CA875] border border-[#E8EAE3] shadow-sm">
                                                        {collab.name.charAt(0).toUpperCase()}
                                                    </div>
                                                    <div>
                                                        <p className="font-bold text-[#3F4E35] text-sm">{collab.name}</p>
                                                        <p className="text-[11px] text-[#A6B29C] font-medium uppercase tracking-wider mt-0.5">{collab.id === document.user_id ? 'Pemilik' : 'Editor'}</p>
                                                    </div>
                                                </div>
                                                {isOnline ? (
                                                    <span className="flex items-center gap-1.5 text-[10px] font-bold text-[#8CA875] bg-[#8CA875]/10 px-2.5 py-1 rounded-full border border-[#8CA875]/20">
                                                        <span className="w-1.5 h-1.5 bg-[#8CA875] rounded-full animate-pulse"></span>
                                                        Online
                                                    </span>
                                                ) : (
                                                    <span className="text-[10px] font-semibold text-[#A6B29C] px-2.5 py-1">Offline</span>
                                                )}
                                            </div>
                                        );
                                    }) : (
                                        <p className="text-center text-[#A6B29C] py-6 italic text-sm">Belum ada kolaborator.</p>
                                    )}
                                </div>
                                
                                <button onClick={() => setIsPresenceOpen(false)} className="w-full mt-6 bg-[#FAFAF8] hover:bg-[#E8EAE3] text-[#3F4E35] font-bold py-3 rounded-xl transition-colors border border-[#E8EAE3]">Tutup Panel</button>
                            </div>
                        </div>
                    )}

                    {/* POPUP BAGIKAN */}
                    {isShareOpen && (
                        <div className="absolute right-0 top-14 mt-2 w-[320px] bg-white rounded-2xl shadow-xl border border-[#E8EAE3] z-50 p-5">
                            <h4 className="font-bold text-[#3F4E35] mb-4">Bagikan Dokumen</h4>
                            <div className="flex items-center justify-between mb-5 bg-[#FAFAF8] p-3 rounded-xl border border-[#E8EAE3]">
                                <div>
                                    <p className="text-sm font-bold text-[#3F4E35]">Akses Umum</p>
                                    <p className="text-xs text-[#5A6D4B] mt-0.5">{isPublic ? 'Tautan terbuka untuk umum' : 'Terkunci (Hanya pemilik)'}</p>
                                </div>
                                <button onClick={handleTogglePublic} className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors ${isPublic ? 'bg-[#8CA875]' : 'bg-[#E8EAE3]'}`}>
                                    <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${isPublic ? 'translate-x-6' : 'translate-x-1'} shadow-sm`} />
                                </button>
                            </div>
                            <button onClick={copyToClipboard} disabled={!isPublic} className={`w-full font-bold py-2.5 rounded-xl text-sm transition-all flex justify-center items-center gap-2 ${isPublic ? 'bg-[#8CA875]/10 hover:bg-[#8CA875]/20 text-[#5A6D4B] border border-[#8CA875]/30' : 'bg-[#FAFAF8] text-[#A6B29C] cursor-not-allowed border border-[#E8EAE3]'}`}>
                                📋 Salin Tautan
                            </button>
                        </div>
                    )}
                </div>
            }
        >
            <Head title={title} />
            <div className="py-6 relative flex overflow-hidden max-h-[85vh]">
                <div className={`w-full transition-all duration-300 ${isHistoryOpen ? 'pr-[340px]' : ''}`}>
                    <div className="max-w-7xl mx-auto sm:px-6 lg:px-8 h-full">
                        <div className="bg-white shadow-sm sm:rounded-xl border border-[#E8EAE3] h-full overflow-hidden">
                            {isSynced && ydoc && provider ? (
                                <CollaborationEditor user={currentUser} ydoc={ydoc} provider={provider} document={document} title={title} onEditorTyping={handleEditorTyping} />
                            ) : (
                                <div className="text-center flex flex-col items-center justify-center h-[75vh] text-[#8CA875] bg-[#FAFAF8]">
                                    <svg className="animate-spin h-8 w-8 mb-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path></svg>
                                    <p className="font-medium animate-pulse">Memasuki Ruangan Kolaborasi...</p>
                                </div>
                            )}
                        </div>
                    </div>
                </div>

                {/* SIDEBAR RIWAYAT */}
                <div className={`absolute top-0 right-0 h-full bg-[#FAFAF8] border-l border-[#E8EAE3] shadow-2xl w-[340px] p-6 transition-transform duration-300 overflow-y-auto z-30 ${isHistoryOpen ? 'translate-x-0' : 'translate-x-full'}`}>
                    <div className="flex justify-between items-center mb-6 border-b border-[#E8EAE3] pb-4">
                        <h3 className="font-bold text-[#3F4E35] text-lg">Riwayat Versi</h3>
                        <button onClick={() => setIsHistoryOpen(false)} className="text-[#A6B29C] hover:text-[#3F4E35] transition-colors p-1 bg-white border border-[#E8EAE3] rounded-md">✕</button>
                    </div>
                    
                    <form onSubmit={handleSaveVersion} className="mb-8 bg-white p-4 rounded-xl border border-[#E8EAE3] shadow-sm">
                        <p className="text-xs font-bold text-[#5A6D4B] mb-2 uppercase tracking-wide">Simpan Status Saat Ini</p>
                        <input type="text" placeholder="Beri nama versi ini..." value={versionName} onChange={(e) => setVersionName(e.target.value)} className="w-full text-sm border-[#E8EAE3] focus:border-[#8CA875] focus:ring-[#8CA875] rounded-lg mb-3 bg-[#FAFAF8]"/>
                        <button type="submit" className="w-full bg-[#3F4E35] hover:bg-[#2C3326] text-white text-xs font-bold py-2.5 rounded-lg transition-colors shadow-sm">💾 Simpan Versi</button>
                    </form>

                    <div className="space-y-4">
                        <p className="text-xs font-bold text-[#5A6D4B] uppercase tracking-wide">Riwayat Tersimpan</p>
                        {versions.map(v => (
                            <div key={v.id} className="bg-white border border-[#E8EAE3] p-4 rounded-xl shadow-sm hover:shadow-md hover:border-[#8CA875]/30 transition-all relative group">
                                <h4 className="font-bold text-sm text-[#3F4E35] mb-1">{v.version_name}</h4>
                                <p className="text-[11px] text-[#5A6D4B]">Disimpan oleh <span className="font-bold">{v.user?.name}</span></p>
                                <p className="text-[10px] text-[#A6B29C] mt-1 flex items-center gap-1">
                                    <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-3 h-3"><path strokeLinecap="round" strokeLinejoin="round" d="M12 6v6h4.5m4.5 0a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                                    {new Date(v.created_at).toLocaleString('id-ID')}
                                </p>
                                <button onClick={() => handleRestore(v.id)} className="mt-3 w-full bg-[#FAFAF8] hover:bg-[#8CA875] text-[#5A6D4B] hover:text-white border border-[#E8EAE3] hover:border-[#8CA875] text-[11px] font-bold py-2 rounded-lg transition-all flex justify-center items-center gap-1">
                                    🔄 Pulihkan ke Versi Ini
                                </button>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </AuthenticatedLayout>
    );
}