'use client';

import { useEffect, useCallback } from 'react';
import { X, ChevronLeft, ChevronRight, Download, Share2, ExternalLink } from 'lucide-react';
import { Foto } from '@/app/types';

interface PhotoModalProps {
    foto: Foto;
    isOpen: boolean;
    onClose: () => void;
    onNext: () => void;
    onPrev: () => void;
    hasNext: boolean;
    hasPrev: boolean;
}

export default function PhotoModal({
    foto,
    isOpen,
    onClose,
    onNext,
    onPrev,
    hasNext,
    hasPrev,
}: PhotoModalProps) {

    // Handle keyboard events
    const handleKeyDown = useCallback((e: KeyboardEvent) => {
        if (!isOpen) return;

        switch (e.key) {
            case 'Escape':
                onClose();
                break;
            case 'ArrowLeft':
                if (hasPrev) onPrev();
                break;
            case 'ArrowRight':
                if (hasNext) onNext();
                break;
        }
    }, [isOpen, hasNext, hasPrev, onClose, onNext, onPrev]);

    useEffect(() => {
        window.addEventListener('keydown', handleKeyDown);
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        }
        return () => {
            window.removeEventListener('keydown', handleKeyDown);
            document.body.style.overflow = 'unset';
        };
    }, [handleKeyDown, isOpen]);

    if (!isOpen) return null;

    const handleDownload = async () => {
        try {
            const response = await fetch(foto.url);
            const blob = await response.blob();
            const blobUrl = window.URL.createObjectURL(blob);
            const link = document.createElement('a');
            link.href = blobUrl;
            link.download = `retiro-2026-${foto.id}.jpg`;
            document.body.appendChild(link);
            link.click();
            document.body.removeChild(link);
        } catch (error) {
            console.error('Download failed', error);
            window.open(foto.url, '_blank');
        }
    };

    const handleShare = async () => {
        if (navigator.share) {
            try {
                await navigator.share({
                    title: foto.titulo,
                    text: `Olha essa foto do Retiro de Carnaval 2026!`,
                    url: foto.url,
                });
            } catch (err) {
                console.error('Share failed', err);
            }
        } else {
            // Fallback: Check if clipboard API is available (it might not be in HTTP/insecure contexts)
            if (navigator.clipboard && navigator.clipboard.writeText) {
                navigator.clipboard.writeText(foto.url)
                    .then(() => alert('Link copiado para a área de transferência!'))
                    .catch((err) => console.error('Clipboard write failed', err));
            } else {
                // Secondary Fallback: Use legacy execCommand for older browsers or insecure contexts
                try {
                    const textArea = document.createElement("textarea");
                    textArea.value = foto.url;

                    // Avoid scrolling to bottom
                    textArea.style.top = "0";
                    textArea.style.left = "0";
                    textArea.style.position = "fixed";

                    document.body.appendChild(textArea);
                    textArea.focus();
                    textArea.select();

                    const successful = document.execCommand('copy');
                    document.body.removeChild(textArea);

                    if (successful) {
                        alert('Link copiado para a área de transferência!');
                    } else {
                        alert('Não foi possível copiar o link automaticamente. Por favor, copie manualmente da barra de endereço.');
                    }
                } catch (err) {
                    console.error('Fallback copy failed', err);
                    alert('Erro ao copiar link.');
                }
            }
        }
    };

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/95 backdrop-blur-sm transition-opacity">
            {/* Top Controls */}
            <div className="absolute top-0 left-0 right-0 z-10 flex items-center justify-between p-4 bg-gradient-to-b from-black/80 to-transparent">
                <h3 className="text-white/90 font-medium truncate max-w-[70%]">{foto.titulo}</h3>
                <button
                    onClick={onClose}
                    className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20 transition-colors"
                >
                    <X size={24} />
                </button>
            </div>

            {/* Main Image */}
            <div className="relative h-full w-full flex items-center justify-center p-4 md:p-10">
                <img
                    src={foto.url}
                    alt={foto.titulo}
                    className="max-h-[85vh] max-w-full rounded shadow-2xl object-contain"
                />
            </div>

            {/* Navigation Buttons */}
            {hasPrev && (
                <button
                    onClick={onPrev}
                    className="absolute left-2 md:left-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white backdrop-blur-sm hover:bg-white/20 transition-all"
                >
                    <ChevronLeft size={32} />
                </button>
            )}

            {hasNext && (
                <button
                    onClick={onNext}
                    className="absolute right-2 md:right-4 top-1/2 -translate-y-1/2 rounded-full bg-black/50 p-3 text-white backdrop-blur-sm hover:bg-white/20 transition-all"
                >
                    <ChevronRight size={32} />
                </button>
            )}

            {/* Bottom Actions */}
            <div className="absolute bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-black/90 to-transparent flex items-center justify-between md:justify-center gap-4">

                <button
                    onClick={handleDownload}
                    className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 backdrop-blur-sm border border-white/10 transition-colors"
                >
                    <Download size={18} />
                    <span>Baixar</span>
                </button>

                <button
                    onClick={handleShare}
                    className="flex items-center gap-2 rounded-lg bg-fogo px-4 py-2 text-sm font-bold text-white shadow-lg shadow-orange-500/20 hover:brightness-110 transition-all"
                >
                    <Share2 size={18} />
                    <span>Compartilhar</span>
                </button>

                <a
                    href={foto.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="md:hidden flex items-center justify-center rounded-lg bg-white/10 p-2 text-white"
                >
                    <ExternalLink size={20} />
                </a>
            </div>
        </div>
    );
}
