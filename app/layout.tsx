import type { Metadata } from 'next';
import { Montserrat, Inter, Playfair_Display } from 'next/font/google';
import './globals.css';

const montserrat = Montserrat({
  subsets: ['latin'],
  variable: '--font-montserrat',
  weight: ['400', '700', '800'],
});

const inter = Inter({
  subsets: ['latin'],
  variable: '--font-inter',
});

const playfair = Playfair_Display({
  subsets: ['latin'],
  variable: '--font-playfair',
});

export const metadata: Metadata = {
  title: 'Retiro de Carnaval 2026 - Missão Maranata',
  description: 'Fotos oficiais do Retiro de Carnaval 2026 - O meu sopro como fogo vos consumirá!',
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="pt-BR">
      <body
        className={`${montserrat.variable} ${inter.variable} ${playfair.variable} antialiased bg-retiro min-h-screen text-texto-branco font-sans`}
      >
        {children}
      </body>
    </html>
  );
}
