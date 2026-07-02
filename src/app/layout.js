import './globals.css';
import Sidebar from '@/components/layout/Sidebar';

export const metadata = {
  title: 'TechStore - Sistema de Gestión de Inventario y Ventas',
  description: 'Sistema integral para gestionar inventario, ventas y clientes de una tienda de productos electrónicos. Desarrollado con Next.js y MongoDB.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="es">
      <body>
        <div className="app-layout">
          <Sidebar />
          <main className="main-content">
            <div className="page-content">
              {children}
            </div>
          </main>
        </div>
      </body>
    </html>
  );
}
