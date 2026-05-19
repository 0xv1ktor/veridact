import './globals.css';
import { WalletProvider } from '@/context/WalletContext';

export const metadata = {
  title: "Veridact",
  description: "A GenLayer mini-game powered by Optimistic Democracy",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="m-0 bg-slate-50 text-slate-900 antialiased">
        <WalletProvider>{children}</WalletProvider>
      </body>
    </html>
  );
}
