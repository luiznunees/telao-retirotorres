import Link from 'next/link';
import { DiaStatus } from '@/app/types';
import { Lock, ChevronRight, Flame } from 'lucide-react';

interface DayButtonProps {
    id: string;
    status: DiaStatus;
}

export default function DayButton({ id, status }: DayButtonProps) {
    const isLiberado = status.liberado;
    // Convert 'dia1' to 'dia-1' for URL
    const href = `/${id.replace('dia', 'dia-')}`;

    if (isLiberado) {
        return (
            <Link
                href={href}
                className="group relative w-full overflow-hidden rounded-xl bg-fogo p-[1px] transition-transform active:scale-95 hover:scale-[1.02]"
            >
                <div className="relative flex items-center justify-between rounded-xl bg-gradient-to-r from-fogo-laranja to-fogo-vermelho px-6 py-5 text-texto-branco">
                    <div className="flex flex-col text-left">
                        <span className="font-display text-lg font-bold tracking-wide uppercase">{status.titulo}</span>
                        <span className="text-sm opacity-90">{status.subtitulo}</span>
                        <div className="mt-2 flex items-center gap-1.5 text-xs font-bold text-white/90">
                            <span>{status.textoLiberado}</span>
                        </div>
                    </div>
                    <ChevronRight className="h-6 w-6 text-white/80 transition-transform group-hover:translate-x-1" />
                </div>
            </Link>
        );
    }

    return (
        <div className="group relative w-full rounded-xl border border-white/10 bg-white/5 px-6 py-5 text-left transition-opacity hover:opacity-80">
            <div className="flex items-center justify-between opacity-50">
                <div className="flex flex-col">
                    <span className="font-display text-lg font-bold tracking-wide uppercase text-white/70">{status.titulo}</span>
                    <span className="text-sm text-white/50">{status.subtitulo}</span>
                    <div className="mt-2 flex items-center gap-1.5 text-xs font-medium text-fogo-laranja/80">
                        <Lock className="h-3 w-3" />
                        <span>{status.textoBotao}</span>
                    </div>
                </div>
            </div>
        </div>
    );
}
