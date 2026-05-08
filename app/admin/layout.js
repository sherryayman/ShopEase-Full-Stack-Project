'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV = [
  { href: '/admin', label: '📊 Dashboard', exact: true },
  { href: '/admin/users', label: '👥 Users' },
  { href: '/admin/products', label: '📦 Products' },
  { href: '/admin/categories', label: '🏷️ Categories' },
  { href: '/admin/orders', label: '📋 Orders' },
  { href: '/admin/banners', label: '🖼️ Banners' },
];

export default function AdminLayout({ children }) {
  const pathname = usePathname();

  return (
    <div className="container-fluid">
      <div className="row">
        <aside className="col-md-3 col-lg-2 bg-dark text-white p-0 min-vh-100">
          <div className="p-3 border-bottom border-secondary">
            <h5 className="mb-0">Admin Panel</h5>
            <small className="text-muted">ShopEase</small>
          </div>
          <ul className="nav flex-column p-2">
            {NAV.map((item) => {
              const active = item.exact
                ? pathname === item.href
                : pathname.startsWith(item.href);
              return (
                <li key={item.href} className="nav-item">
                  <Link
                    href={item.href}
                    className={`nav-link ${active ? 'bg-primary text-white' : 'text-light'} rounded mb-1`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
            <li className="nav-item mt-3">
              <Link href="/" className="nav-link text-light">
                ← Back to Store
              </Link>
            </li>
          </ul>
        </aside>

        <main className="col-md-9 col-lg-10 py-4">
          {children}
        </main>
      </div>
    </div>
  );
}
