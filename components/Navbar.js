'use client';

import Link from 'next/link';
import { useSession, signOut } from 'next-auth/react';
import { useCart } from '@/hooks/useCart';

export default function Navbar() {
  const { data: session } = useSession();
  const { totalItems } = useCart();

  return (
    <nav className="navbar navbar-expand-lg navbar-light bg-white shadow-sm sticky-top">
      <div className="container">
        <Link href="/" className="navbar-brand fw-bold text-primary">
          🛍️ ShopEase
        </Link>

        <button
          className="navbar-toggler"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNav"
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className="collapse navbar-collapse" id="mainNav">
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <Link href="/products" className="nav-link">Shop</Link>
            </li>
            <li className="nav-item">
              <Link href="/categories" className="nav-link">Categories</Link>
            </li>
          </ul>

          <ul className="navbar-nav ms-auto align-items-lg-center">
            <li className="nav-item">
              <Link href="/cart" className="nav-link position-relative">
                🛒 Cart
                {totalItems > 0 && (
                  <span className="badge bg-danger rounded-pill cart-badge">
                    {totalItems}
                  </span>
                )}
              </Link>
            </li>

            {session ? (
              <li className="nav-item dropdown">
                <a
                  className="nav-link dropdown-toggle"
                  href="#"
                  role="button"
                  data-bs-toggle="dropdown"
                >
                  {session.user.name}
                </a>
                <ul className="dropdown-menu dropdown-menu-end">
                  <li><Link className="dropdown-item" href="/profile">Profile</Link></li>
                  <li><Link className="dropdown-item" href="/orders">Orders</Link></li>
                  <li><Link className="dropdown-item" href="/wishlist">Wishlist</Link></li>
                  {session.user.role === 'admin' && (
                    <li><Link className="dropdown-item" href="/admin">Admin Panel</Link></li>
                  )}
                  {session.user.role === 'seller' && (
                    <li><Link className="dropdown-item" href="/seller">Seller Dashboard</Link></li>
                  )}
                  {session.user.role === 'customer' && (
                    <li><Link className="dropdown-item" href="/become-seller">Become a Seller</Link></li>
                  )}
                  <li><hr className="dropdown-divider" /></li>
                  <li>
                    <button
                      className="dropdown-item"
                      onClick={() => signOut({ callbackUrl: '/' })}
                    >
                      Sign Out
                    </button>
                  </li>
                </ul>
              </li>
            ) : (
              <>
                <li className="nav-item">
                  <Link href="/login" className="nav-link">Login</Link>
                </li>
                <li className="nav-item">
                  <Link href="/register" className="btn btn-primary btn-sm ms-2">Sign Up</Link>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}
