'use client'

import { useState } from 'react';
import { StatusData, FotosData } from '@/app/types';
import { toggleDayStatus, importPhotosAction, updateFolderLink, updateSiteUrl } from '@/app/actions/admin';
import { logoutAction } from '@/app/actions/auth';
import { Lock, Unlock, Upload, Link as LinkIcon, RefreshCw, Check, AlertCircle, Camera, Globe, LogOut, Shield } from 'lucide-react';

interface AdminUIProps {
    initialStatus: StatusData;
    initialFotos: FotosData;
}

export default function AdminUI({ initialStatus, initialFotos }: AdminUIProps) {
    const [status, setStatus] = useState(initialStatus);
    const [fotos, setFotos] = useState(initialFotos);
    const [loading, setLoading] = useState<string | null>(null);
    const [links, setLinks] = useState<{ [key: string]: string }>({});
    const [message, setMessage] = useState<{ type: 'success' | 'error', text: string } | null>(null);
    const [siteUrl, setSiteUrl] = useState(initialStatus.metadata.urlSite);

    const handleToggleStatus = async (dia: string, current: boolean) => {
        setLoading(dia + '-toggle');
        const res = await toggleDayStatus(dia, !current);
        if (res.success) {
            setStatus(prev => ({
                ...prev,
                dias: {
                    ...prev.dias,
                    [dia]: { ...prev.dias[dia], liberado: !current }
                }
            }));
            setMessage({ type: 'success', text: `Dia ${dia.replace('dia', '')} ${!current ? 'liberado' : 'voltou para EM BREVE'} com sucesso!` });
        } else {
            setMessage({ type: 'error', text: 'Erro ao atualizar status: ' + res.error });
        }
        setLoading(null);
    };

    const handleImportPhotos = async (dia: string) => {
        const content = links[dia];
        if (!content) {
            setMessage({ type: 'error', text: 'Cole os links antes de importar.' });
            return;
        }

        setLoading(dia + '-import');
        const res = await importPhotosAction(dia, content);
        if (res.success) {
            setMessage({ type: 'success', text: `${res.count} fotos importadas com sucesso para o Dia ${dia.replace('dia', '')}!` });
            setLinks(prev => ({ ...prev, [dia]: '' }));
        } else {
            setMessage({ type: 'error', text: 'Erro ao importar: ' + res.error });
        }
        setLoading(null);
    };

    const handleUpdateSiteUrl = async () => {
        setLoading('site-url');
        const res = await updateSiteUrl(siteUrl);
        if (res.success) {
            setMessage({ type: 'success', text: 'Domínio do site atualizado com sucesso!' });
        } else {
            setMessage({ type: 'error', text: 'Erro ao atualizar domínio: ' + res.error });
        }
        setLoading(null);
    };

    const handleLogout = async () => {
        await logoutAction();
    };

    return (
        <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
            {message && (
                <div className={`p-4 rounded-lg flex items-center gap-3 border ${message.type === 'success' ? 'bg-green-500/10 border-green-500/20 text-green-400' : 'bg-red-500/10 border-red-500/20 text-red-400'}`}>
                    {message.type === 'success' ? <Check size={20} /> : <AlertCircle size={20} />}
                    <p className="text-sm font-medium">{message.text}</p>
                    <button onClick={() => setMessage(null)} className="ml-auto opacity-50 hover:opacity-100 transition-opacity">×</button>
                </div>
            )}

            {/* Configurações Globais */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="md:col-span-2 bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 space-y-4">
                    <div className="flex items-center gap-2 text-white/60 text-xs font-bold uppercase tracking-wider">
                        <Globe size={14} />
                        <span>Configuração do QR Code</span>
                    </div>
                    <div className="flex gap-3">
                        <div className="relative flex-1">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-white/30 text-sm">https://</span>
                            <input
                                type="text"
                                value={siteUrl}
                                onChange={(e) => setSiteUrl(e.target.value)}
                                placeholder="exemplo.com"
                                className="w-full h-12 bg-white/5 border border-white/10 rounded-xl pl-16 pr-3 text-sm text-white focus:outline-none focus:border-fogo-laranja/50 transition-colors"
                            />
                        </div>
                        <button
                            onClick={handleUpdateSiteUrl}
                            disabled={!!loading || siteUrl === initialStatus.metadata.urlSite}
                            className="h-12 px-6 rounded-xl bg-fogo-laranja text-white font-bold text-xs uppercase tracking-widest shadow-[0_0_20px_rgba(255,107,53,0.3)] disabled:opacity-30 transition-all hover:scale-[1.02] active:scale-95 flex items-center gap-2"
                        >
                            {loading === 'site-url' ? <RefreshCw className="animate-spin" size={16} /> : <Check size={16} />}
                            Salvar
                        </button>
                    </div>
                </div>

                <div className="bg-black/40 backdrop-blur-md border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-4">
                    <div className="flex items-center gap-2 text-white/60 text-xs font-bold uppercase tracking-wider">
                        <Shield size={14} />
                        <span>Sessão</span>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="h-12 w-full rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 font-bold text-white/60 hover:text-red-400 hover:bg-red-500/10 hover:border-red-500/20 transition-all font-sans"
                    >
                        <LogOut size={16} />
                        Sair do Painel
                    </button>
                </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {Object.keys(status.dias).sort().map((diaKey) => {
                    const diaStatus = status.dias[diaKey];
                    const diaFotos = fotos[diaKey];
                    const isToggling = loading === diaKey + '-toggle';
                    const isImporting = loading === diaKey + '-import';

                    return (
                        <div key={diaKey} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-black/40 backdrop-blur-md p-6 space-y-6">
                            <div className="flex items-center justify-between">
                                <div>
                                    <h3 className="text-xl font-bold text-white uppercase tracking-tight">{diaStatus.titulo}</h3>
                                    <p className="text-white/40 text-sm">{diaStatus.subtitulo}</p>
                                </div>
                                <button
                                    onClick={() => handleToggleStatus(diaKey, diaStatus.liberado)}
                                    disabled={!!loading}
                                    className={`relative inline-flex h-12 w-28 items-center justify-center rounded-xl font-bold text-xs uppercase tracking-widest transition-all ${diaStatus.liberado
                                        ? 'bg-fogo-laranja text-white shadow-[0_0_20px_rgba(255,107,53,0.3)]'
                                        : 'bg-white/5 text-white/50 border border-white/10 hover:bg-white/10'
                                        } disabled:opacity-50`}
                                >
                                    {isToggling ? (
                                        <RefreshCw className="animate-spin" size={16} />
                                    ) : (
                                        <div className="flex items-center gap-2">
                                            {diaStatus.liberado ? <Unlock size={14} /> : <Lock size={14} />}
                                            {diaStatus.liberado ? 'Aberto' : 'Em Breve'}
                                        </div>
                                    )}
                                </button>
                            </div>

                            <div className="space-y-4 pt-4 border-t border-white/5">
                                <div className="flex items-center gap-2 text-white/60 text-xs font-bold uppercase tracking-wider">
                                    <Camera size={14} />
                                    <span>Importar Fotos (Links do Drive)</span>
                                </div>

                                <textarea
                                    value={links[diaKey] || ''}
                                    onChange={(e) => setLinks(prev => ({ ...prev, [diaKey]: e.target.value }))}
                                    placeholder="Cole aqui os links das fotos..."
                                    className="w-full h-24 bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-white/20 focus:outline-none focus:border-fogo-laranja/50 transition-colors resize-none"
                                />

                                <button
                                    onClick={() => handleImportPhotos(diaKey)}
                                    disabled={!!loading || !links[diaKey]}
                                    className="w-full h-12 rounded-xl bg-white/5 border border-white/10 flex items-center justify-center gap-2 font-bold text-white/80 hover:bg-white/10 active:scale-95 transition-all disabled:opacity-30 disabled:pointer-events-none"
                                >
                                    {isImporting ? <RefreshCw className="animate-spin" size={18} /> : <Upload size={18} />}
                                    Importar e Atualizar
                                </button>

                                <div className="flex justify-between items-center px-1">
                                    <span className="text-[10px] text-white/30 uppercase tracking-widest font-bold">
                                        Atual: {diaFotos.fotos.length} fotos
                                    </span>
                                    <a
                                        href={diaFotos.pasta}
                                        target="_blank"
                                        className="text-[10px] text-fogo-laranja/60 hover:text-fogo-laranja flex items-center gap-1 transition-colors uppercase tracking-widest font-bold"
                                    >
                                        <LinkIcon size={10} />
                                        Ver Pasta
                                    </a>
                                </div>
                            </div>
                        </div>
                    );
                })}
            </div>
        </div>
    );
}
