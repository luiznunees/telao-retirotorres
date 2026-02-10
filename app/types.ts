export interface EventoData {
    nome: string;
    tema: string;
    local: string;
    datas: {
        dia1: string;
        dia2: string;
        dia3: string;
        dia4: string;
    };
}

export interface DiaStatus {
    liberado: boolean;
    titulo: string;
    subtitulo: string;
    textoBotao: string;
    textoLiberado: string;
}

export interface StatusData {
    evento: EventoData;
    dias: {
        dia1: DiaStatus;
        dia2: DiaStatus;
        dia3: DiaStatus;
        dia4: DiaStatus;
        [key: string]: DiaStatus;
    };
    metadata: {
        ultimaAtualizacao: string;
        totalFotos: number;
        instagram: string;
        urlSite: string;
    };
}

export interface Foto {
    id: string;
    url: string;
    thumbnail: string;
    titulo: string;
    credito: string;
}

export interface DiaFotos {
    pasta: string;
    fotos: Foto[];
}

export interface FotosData {
    dia1: DiaFotos;
    dia2: DiaFotos;
    dia3: DiaFotos;
    dia4: DiaFotos;
    [key: string]: DiaFotos;
}
