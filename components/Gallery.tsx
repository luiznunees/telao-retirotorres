'use client';

import { useState } from 'react';
import { Foto } from '@/app/types';
import PhotoModal from './PhotoModal';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';

interface GalleryProps {
    fotos: Foto[];
    driveLink?: string;
}

export default function Gallery({ fotos, driveLink }: GalleryProps) {
    const [selectedPhotoIndex, setSelectedPhotoIndex] = useState<number>(-1);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const openModal = (index: number) => {
        setSelectedPhotoIndex(index);
        setIsModalOpen(true);
    };

    const closeModal = () => {
        setIsModalOpen(false);
    };

    const nextPhoto = () => {
        if (selectedPhotoIndex < fotos.length - 1) {
            setSelectedPhotoIndex(selectedPhotoIndex + 1);
        }
    };

    const prevPhoto = () => {
        if (selectedPhotoIndex > 0) {
            setSelectedPhotoIndex(selectedPhotoIndex - 1);
        }
    };

    const currentPhoto = selectedPhotoIndex >= 0 ? fotos[selectedPhotoIndex] : null;

    return (
        <>
            {/* Header Actions */}
            <div className="mb-6 flex flex-wrap gap-3">
                {driveLink && (
                    <a
                        href={driveLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 rounded-lg bg-white/10 px-4 py-2 text-sm font-medium text-white hover:bg-white/20 border border-white/10 transition-colors"
                    >
                        <ExternalLink size={16} />
                        Ver pasta no Drive
                    </a>
                )}
            </div>

            {/* Empty State */}
            {fotos.length === 0 && (
                <div className="flex flex-col items-center justify-center py-20 text-center opacity-60">
                    <ImageIcon size={48} className="mb-4 text-white/50" />
                    <p className="text-lg font-medium text-white">Nenhuma foto adicionada ainda.</p>
                    <p className="text-sm text-white/50">As fotos serão carregadas em breve.</p>
                </div>
            )}

            {/* Photo Grid */}
            <div className="grid grid-cols-2 gap-2 md:grid-cols-3 md:gap-4 lg:grid-cols-4">
                {fotos.map((foto, index) => (
                    <div
                        key={foto.id}
                        onClick={() => openModal(index)}
                        className="group relative aspect-square cursor-pointer overflow-hidden rounded-lg bg-white/5 transition-all hover:brightness-110"
                    >
                        <img
                            src={foto.thumbnail || foto.url}
                            alt={foto.titulo}
                            loading="lazy"
                            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-110"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent opacity-0 transition-opacity group-hover:opacity-100">
                            <div className="absolute bottom-0 left-0 p-3">
                                <p className="text-xs font-medium text-white line-clamp-1">{foto.titulo}</p>
                                {foto.credito && (
                                    <p className="text-[10px] text-white/70">{foto.credito}</p>
                                )}
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Modal */}
            {currentPhoto && (
                <PhotoModal
                    foto={currentPhoto}
                    isOpen={isModalOpen}
                    onClose={closeModal}
                    onNext={nextPhoto}
                    onPrev={prevPhoto}
                    hasNext={selectedPhotoIndex < fotos.length - 1}
                    hasPrev={selectedPhotoIndex > 0}
                />
            )}
        </>
    );
}
