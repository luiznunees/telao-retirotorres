import { getAdminData } from '@/app/actions/admin';
import { isAuthenticated } from '@/app/actions/auth';
import { redirect } from 'next/navigation';
import AdminUI from './AdminUI';
import { Shield } from 'lucide-react';

export const metadata = {
    title: 'Admin — Retiro 2026',
};

export default async function AdminPage() {
    const auth = await isAuthenticated();
    if (!auth) {
        redirect('/login');
    }

    const { status, fotos } = await getAdminData();

    return (
        <main className="min-h-screen w-full bg-[#0a0a0a] bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-fogo-vermelho/5 via-black to-black py-16 px-6">
            <div className="max-w-4xl mx-auto space-y-12">

                {/* Header */}
                <header className="flex flex-col items-center text-center space-y-4">
                    <div className="h-16 w-16 rounded-2xl bg-gradient-to-br from-fogo-laranja to-fogo-vermelho flex items-center justify-center shadow-[0_0_30px_rgba(255,107,53,0.2)] mb-2">
                        <Shield className="text-white h-8 w-8" />
                    </div>
                    <div className="space-y-1">
                        <h1 className="text-3xl font-extrabold uppercase tracking-widest text-white">Painel de Controle</h1>
                        <p className="text-fogo-laranja font-medium text-sm brightness-125 tracking-wider uppercase">Gerenciamento do Retiro 2026</p>
                    </div>
                </header>

                <AdminUI initialStatus={status} initialFotos={fotos} />

                <footer className="text-center pt-8 border-t border-white/5">
                    <p className="text-[10px] text-white/20 uppercase tracking-[0.2em]">
                        Missão Maranata • Comunicação
                    </p>
                </footer>
            </div>
        </main>
    );
}
