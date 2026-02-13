import TelaoDisplay from '@/components/TelaoDisplay';
import { getStatusData, getFotosData } from '@/lib/data-service';

export default async function TelaoPage() {
    const statusData = await getStatusData();
    const fotosData = await getFotosData();

    return <TelaoDisplay statusData={statusData} fotosData={fotosData} />;
}
