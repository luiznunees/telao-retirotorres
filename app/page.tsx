import Image from 'next/image';
import DayButton from '@/components/DayButton';
import { StatusData } from '@/app/types';
import { Camera, Instagram, MapPin, Shield } from 'lucide-react';
import { getStatusData } from '@/lib/data-service';

export default async function Home() {
  const statusData = await getStatusData();
  const { evento, dias, metadata } = statusData as StatusData;

  return (
    <main className="min-h-screen w-full flex flex-col items-center justify-center p-4 py-12 md:p-8">

      {/* Container Principal */}
      <div className="w-full max-w-md space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">

        {/* Header */}
        <header className="flex flex-col items-center text-center space-y-4">
          <div className="relative h-24 w-24 mb-2 overflow-hidden rounded-full border-2 border-fogo-laranja/50 shadow-[0_0_30px_rgba(255,107,53,0.3)]">
            <div className="absolute inset-0 bg-gradient-to-tr from-fogo-laranja to-fogo-vermelho flex items-center justify-center">
              <span className="text-4xl text-white">🔥</span>
            </div>
          </div>

          <div className="space-y-1">
            <h1 className="font-display text-2xl font-extrabold uppercase tracking-wider text-white">
              {evento.nome}
            </h1>
            <p className="text-white/60 text-sm font-medium">{evento.local}</p>
          </div>

          <div className="rounded-lg bg-white/5 px-4 py-3 border border-white/10 backdrop-blur-sm">
            <p className="font-serif italic text-texto-dourado text-center text-lg leading-relaxed">
              "{evento.tema}"
            </p>
          </div>
        </header>

        {/* Section Title */}
        <div className="flex items-center gap-3 text-white/80 px-2">
          <Camera size={20} />
          <h2 className="text-sm font-bold uppercase tracking-widest">Fotos Oficiais</h2>
          <div className="h-px flex-1 bg-white/10"></div>
        </div>

        {/* Buttons List */}
        <div className="space-y-3">
          <DayButton id="dia1" status={dias.dia1} />
          <DayButton id="dia2" status={dias.dia2} />
          <DayButton id="dia3" status={dias.dia3} />
          <DayButton id="dia4" status={dias.dia4} />
        </div>

        {/* Footer Info */}
        <div className="rounded-xl bg-black/20 p-6 text-center backdrop-blur-sm border border-white/5 space-y-4">
          <p className="text-sm text-white/70 leading-relaxed">
            Reviva os momentos que marcaram mais de 1.200 vidas 🔥
          </p>

          <div className="flex justify-center gap-4 text-xs font-medium text-white/50">
            <span className="flex items-center gap-1">
              <Camera size={12} />
              Equipe de Comunicação
            </span>
          </div>

          <a
            href={`https://instagram.com/${metadata.instagram.replace('@', '')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-sm text-fogo-laranja hover:text-white transition-colors"
          >
            <Instagram size={16} />
            {metadata.instagram}
          </a>
        </div>

        <footer className="text-center text-[10px] text-white/20 pt-8 flex flex-col items-center gap-2">
          <p>Desenvolvido para {evento.nome}</p>
          <a href="/admin" className="opacity-50 hover:opacity-100 transition-opacity flex items-center gap-1">
            <Shield size={8} />
            Acesso Restrito
          </a>
        </footer>

      </div>
    </main>
  );
}
