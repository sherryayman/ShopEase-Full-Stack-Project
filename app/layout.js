import 'bootstrap/dist/css/bootstrap.min.css';
import './globals.css';
import BootstrapClient from '@/components/BootstrapClient';
import { Toaster } from 'react-hot-toast';
import Providers from '@/components/Providers';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

export const metadata = {
  title: 'ShopEase - Your Online Store',
  description: 'A simple e-commerce store built with Next.js',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <Providers>
          <Navbar />
          <main className="min-vh-100">{children}</main>
          <Footer />
          <Toaster position="top-right" />
          <BootstrapClient />
        </Providers>
      </body>
    </html>
  );
}
