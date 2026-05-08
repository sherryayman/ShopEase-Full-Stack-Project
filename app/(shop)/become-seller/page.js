'use client';

import { useState } from 'react';
import { useSession, signOut } from 'next-auth/react';
import Link from 'next/link';
import toast from 'react-hot-toast';

export default function BecomeSellerPage() {
  const { data: session, status } = useSession();
  const [loading, setLoading] = useState(false);

  if (status === 'loading') {
    return <div className="container py-5 text-center"><div className="spinner-border" /></div>;
  }

  if (!session) {
    return (
      <div className="container py-5 text-center">
        <h3>Please log in to continue</h3>
        <Link href="/login" className="btn btn-primary mt-3">Log In</Link>
      </div>
    );
  }

  if (session.user.role === 'seller' || session.user.role === 'admin') {
    return (
      <div className="container py-5 text-center">
        <h3>You&apos;re already a seller!</h3>
        <Link href="/seller" className="btn btn-primary mt-3">Go to Seller Dashboard</Link>
      </div>
    );
  }

  const handleApply = async () => {
    setLoading(true);
    const res = await fetch('/api/sellers/apply', { method: 'POST' });
    const data = await res.json();
    setLoading(false);
    if (!res.ok) {
      toast.error(data.error);
      return;
    }
    toast.success(data.message);
    setTimeout(() => signOut({ callbackUrl: '/login' }), 1500);
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-6">
          <div className="card shadow-sm">
            <div className="card-body p-4 text-center">
              <h2>🛒 Become a Seller</h2>
              <p className="text-muted">
                Start selling your products on ShopEase today!
              </p>
              <ul className="text-start">
                <li>✅ List unlimited products</li>
                <li>✅ Manage inventory</li>
                <li>✅ Track orders</li>
                <li>✅ Reach customers globally</li>
              </ul>
              <button
                onClick={handleApply}
                disabled={loading}
                className="btn btn-primary btn-lg w-100 mt-3"
              >
                {loading ? 'Applying...' : 'Apply Now'}
              </button>
              <small className="text-muted d-block mt-2">
                You&apos;ll be logged out and asked to sign in again.
              </small>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
