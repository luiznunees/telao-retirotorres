import TelaoDisplay from '@/components/TelaoDisplay';
import { getStatusData, getFotosData } from '@/lib/data-service';

export function generateStaticParams() {
    return [
        { day: 'dia1' },
        { day: 'dia2' },
        { day: 'dia3' },
        { day: 'dia4' },
    ];
}

export default async function TelaoDiaPage({
    params,
}: {
    params: Promise<{ day: string }>;
}) {
    const { day } = await params;
    const statusData = await getStatusData();
    const fotosData = await getFotosData();

    return <TelaoDisplay statusData={statusData} fotosData={fotosData} specificDay={day} />;
}
