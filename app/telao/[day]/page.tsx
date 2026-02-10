import TelaoDisplay from '@/components/TelaoDisplay';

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
    return <TelaoDisplay specificDay={day} />;
}
