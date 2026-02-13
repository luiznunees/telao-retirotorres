import Link from 'next/link';
import { redirect } from 'next/navigation';
import { ArrowLeft } from 'lucide-react';
import Gallery from '@/components/Gallery';
import { getStatusData, getFotosData } from '@/lib/data-service';
import { StatusData, FotosData } from '@/app/types';

interface DayPageProps {
    dayId: string; // "dia1", "dia2", etc.
}

export default async function DayPage({ dayId }: DayPageProps) {
    const statusData = await getStatusData();
    const fotosData = await getFotosData();

    const status = (statusData as StatusData).dias[dayId];
    const fotos = (fotosData as FotosData)[dayId];

    // Security check: if not released, redirect to home
    if (!status || !status.liberado) {
        redirect('/');
    }

    return (
        <main className="min-h-screen w-full bg-retiro text-white p-4 md:p-8">
            <div className="mx-auto max-w-6xl space-y-8">

                {/* Navbar / Header */}
                <header className="flex flex-col md:flex-row md:items-start md:justify-between gap-6">
                    <div className="space-y-4">
                        <Link
                            href="/"
                            className="inline-flex items-center gap-2 text-sm text-white/60 hover:text-white transition-colors text-white"
                        >
                            <ArrowLeft size={16} />
                            Voltar para o início
                        </Link>

                        <div className="space-y-1 text-white">
                            <h1 className="font-display text-3xl font-bold uppercase tracking-wide md:text-4xl text-fogo-laranja">
                                {status.titulo}
                            </h1>
                            <p className="text-lg text-white/80">{status.subtitulo}</p>
                        </div>

                        <p className="text-sm text-white/60 max-w-xl leading-relaxed">
                            Revive o que foi vivido aqui. Compartilha e marca a gente! 🔥
                        </p>
                    </div>
                </header>

                {/* Gallery Grid */}
                <section className="min-h-[50vh]">
                    <Gallery fotos={fotos.fotos} driveLink={fotos.pasta} />
                </section>

                {/* Footer */}
                <footer className="border-t border-white/10 pt-8 text-center md:text-left text-white/40 text-sm flex flex-col md:flex-row justify-between items-center gap-4">
                    <p>© 2026 Missão Maranata</p>
                    <div className="flex gap-4">
                        <span>📷 Fotos: Equipe de Comunicação</span>
                        <span>📱 @retirodecarnaval.rs</span>
                    </div>
                </footer>

            </div>
        </main>
    );
}
