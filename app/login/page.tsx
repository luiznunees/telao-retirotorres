'use client'

import { useState } from 'react';
import { loginAction } from '@/app/actions/auth';
import { useRouter } from 'next/navigation';
import { Lock, Shield, ArrowRight, AlertCircle, RefreshCw } from 'lucide-react';

export default function LoginPage() {
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const router = useRouter();

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const res = await loginAction(password);
        if (res.success) {
            router.push('/admin');
        } else {
            setError(res.error || 'Erro ao entrar');
            setLoading(false);
        }
    };

    return (
        <main className="min-h-screen w-full bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-fogo-vermelho/10 via-black to-black flex items-center justify-center p-6">
            <div className="w-full max-w-sm space-y-8 animate-in fade-in zoom-in-95 duration-500">

                <header className="text-center space-y-4">
                    <div className="inline-flex h-16 w-16 items-center justify-center rounded-2xl bg-gradient-to-br from-fogo-laranja to-fogo-vermelho shadow-[0_0_30px_rgba(255,107,53,0.3)]">
                        <Shield className="text-white h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-2xl font-bold text-white uppercase tracking-wider">Acesso Restrito</h1>
                        <p className="text-white/40 text-sm italic">"O meu sopro como fogo vos consumirá"</p>
                    </div>
                </header>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div className="relative group">
                        <div className="absolute left-4 top-1/2 -translate-y-1/2 text-white/30 group-focus-within:text-fogo-laranja transition-colors">
                            <Lock size={18} />
                        </div>
                        <input
                            type="password"
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            placeholder="Digite a senha de administrador"
                            className="w-full h-14 bg-white/5 border border-white/10 rounded-2xl pl-12 pr-4 text-white placeholder:text-white/20 focus:outline-none focus:border-fogo-laranja/50 focus:ring-1 focus:ring-fogo-laranja/50 transition-all"
                            required
                        />
                    </div>

                    {error && (
                        <div className="flex items-center gap-2 px-4 py-3 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 text-sm animate-in shake duration-300">
                            <AlertCircle size={16} />
                            <p>{error}</p>
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full h-14 bg-gradient-to-r from-fogo-laranja to-fogo-vermelho rounded-2xl text-white font-bold uppercase tracking-widest shadow-[0_10px_30px_rgba(255,107,53,0.3)] hover:scale-[1.02] active:scale-95 transition-all flex items-center justify-center gap-2 group disabled:opacity-50 disabled:pointer-events-none"
                    >
                        {loading ? (
                            <RefreshCw className="animate-spin" size={20} />
                        ) : (
                            <>
                                Entrar no Painel
                                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
                            </>
                        )}
                    </button>
                </form>

                <footer className="text-center pt-8">
                    <button
                        onClick={() => router.push('/')}
                        className="text-[10px] text-white/20 uppercase tracking-[0.2em] hover:text-white/40 transition-colors"
                    >
                        Voltar para o Início
                    </button>
                </footer>
            </div>
        </main>
    );
}
