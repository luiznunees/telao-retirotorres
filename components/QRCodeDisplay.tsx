import { QRCodeSVG } from 'qrcode.react';

interface QRCodeDisplayProps {
    url: string;
    size?: number;
    fgColor?: string;
    bgColor?: string;
}

export default function QRCodeDisplay({
    url,
    size = 256,
    fgColor = "#FFFFFF",
    bgColor = "transparent"
}: QRCodeDisplayProps) {
    return (
        <div className="rounded-xl border-4 border-white bg-white p-4 shadow-2xl">
            <QRCodeSVG
                value={url}
                size={size}
                fgColor="#000000" // Always black on white for maximum readability
                bgColor="#FFFFFF"
                level="H"
                marginSize={0}
            />
        </div>
    );
}
