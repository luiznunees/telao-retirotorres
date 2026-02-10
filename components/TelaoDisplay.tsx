'use client';

import { useState, useEffect } from 'react';
import QRCodeDisplay from '@/components/QRCodeDisplay';
import statusData from '@/data/status.json';
import fotosData from '@/data/fotos.json';
import { StatusData, FotosData, Foto } from '@/app/types';

interface TelaoDisplayProps {
    specificDay?: string; // Optional: If provided, only shows photos from this day
}

export default function TelaoDisplay({ specificDay }: TelaoDisplayProps) {
    const { evento, metadata } = statusData as StatusData;
    const fotosByDay = fotosData as FotosData;
    const [currentSlide, setCurrentSlide] = useState(0);
    const [allPhotos, setAllPhotos] = useState<Foto[]>([]);

    // Calculate photos to show
    useEffect(() => {
        let photos: Foto[] = [];

        if (specificDay) {
            // Specific Day Mode: Show photos from this day if they exist
            if (fotosByDay[specificDay] && fotosByDay[specificDay].fotos) {
                photos = fotosByDay[specificDay].fotos;
            }
        } else {
            // "All Released" Mode (Default): Show photos from released days
            const releasedDays = Object.keys(statusData.dias).filter(
                (key) => (statusData.dias as any)[key].liberado
            );
            releasedDays.forEach((day) => {
                photos.push(...fotosByDay[day].fotos);
            });
        }

        // Shuffle filter or just sorting? Usually sequential is fine for specific day, 
        // but for "all" maybe we want mixed? For now, we stick to sequential day order.
        setAllPhotos(photos);
        setCurrentSlide(0); // Reset slide on change
    }, [specificDay]);

    // Slideshow
    useEffect(() => {
        if (allPhotos.length === 0) return;
        const interval = setInterval(() => {
            setCurrentSlide((prev) => (prev + 1) % allPhotos.length);
        }, 20000); // 20 seconds
        return () => clearInterval(interval);
    }, [allPhotos]);

    // Use specific day URL if available, otherwise generic site URL
    const siteUrl = specificDay
        ? `https://${metadata.urlSite}/${specificDay.replace('dia', 'dia-')}`
        : `https://${metadata.urlSite}`;

    const titlePrefix = specificDay
        ? `FOTOS DO ${specificDay.toUpperCase().replace('DIA', 'DIA ')} LIBERADAS`
        : 'FOTOS LIBERADAS';

    return (
        <main className="min-h-screen w-full bg-retiro text-white flex flex-col items-center justify-between p-8 overflow-hidden">

            {/* Top Header */}
            <header className="text-center space-y-4 pt-4 z-10 w-full">
                <div className="inline-flex items-center justify-center h-20 w-20 rounded-full bg-gradient-to-tr from-fogo-laranja to-fogo-vermelho shadow-[0_0_40px_rgba(255,107,53,0.5)] mb-2 animate-pulse">
                    <span className="text-4xl">🔥</span>
                </div>
                <h1 className="font-display text-5xl font-extrabold uppercase tracking-wide">
                    {evento.nome}
                </h1>
                <p className="text-2xl text-white/70 font-serif italic">"{evento.tema}"</p>
            </header>

            {/* Content Split: QR Code vs Slideshow */}
            <div className="flex-1 w-full flex items-center justify-center gap-16 py-8">

                {/* Left: Call to Action + QR */}
                <div className="flex flex-col items-center gap-6 animate-slide-in-left">
                    <div className="text-center space-y-2">
                        <h2 className="text-4xl font-bold text-fogo-laranja">{titlePrefix}</h2>
                        <p className="text-xl text-white/80">
                            Aponte para o QR ou acesse nosso Instagram: <br />
                            <span className="text-fogo-amarelo font-bold">@retirodecarnaval.rs</span>
                        </p>
                    </div>

                    <div className="bg-white p-6 rounded-3xl shadow-[0_0_60px_rgba(255,255,255,0.2)]">
                        <QRCodeDisplay url={siteUrl} size={350} />
                    </div>

                    <p className="text-2xl font-bold tracking-widest bg-white/10 px-6 py-2 rounded-lg">
                        {metadata.urlSite}{specificDay ? `/${specificDay.replace('dia', 'dia-')}` : ''}
                    </p>
                </div>

                {/* Right: Slideshow */}
                <div className="hidden lg:flex w-[600px] h-[450px] relative rounded-3xl overflow-hidden border-4 border-white/10 shadow-2xl bg-black/50 animate-slide-in-right">
                    {allPhotos.length > 0 ? (
                        <>
                            {/* Background: Blurred & Zoomed (Ambiance) */}
                            <div key={`bg-${currentSlide}`} className="absolute inset-0 z-0 animate-fade-in">
                                <img
                                    src={allPhotos[currentSlide].url}
                                    alt="Background"
                                    className="w-full h-full object-cover blur-xl opacity-60 scale-110"
                                />
                            </div>

                            {/* Foreground: Full Image (No Cropping) */}
                            <div key={`fg-${currentSlide}`} className="absolute inset-0 z-10 flex items-center justify-center animate-fade-in-scale p-4">
                                <img
                                    src={allPhotos[currentSlide].url}
                                    alt="Current Slide"
                                    className="w-full h-full object-contain drop-shadow-2xl animate-ken-burns"
                                />
                                <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent">
                                    <p className="text-white font-medium text-lg border-l-4 border-fogo-laranja pl-3 drop-shadow-md">
                                        {allPhotos[currentSlide].titulo}
                                    </p>
                                </div>
                            </div>

                            {/* Preload Next Image */}
                            <div className="hidden">
                                <img src={allPhotos[(currentSlide + 1) % allPhotos.length].url} alt="preload" />
                            </div>
                        </>
                    ) : (
                        <div className="absolute inset-0 flex flex-col items-center justify-center text-white/30 gap-4">
                            <span className="text-6xl">📸</span>
                            <p className="text-xl font-medium">Aguardando fotos...</p>
                        </div>
                    )}

                    {/* Decorative Overlay */}
                    <div className="absolute inset-0 ring-1 ring-inset ring-white/10 pointer-events-none rounded-3xl z-20"></div>
                </div>

            </div>

            {/* Footer */}
            <footer className="w-full flex justify-between items-center text-white/40 text-sm border-t border-white/5 pt-6">
                <p>Missão Maranata • Torres/RS</p>
                <p>Acesse agora: {metadata.urlSite}</p>
            </footer>

        </main>
    );
}
