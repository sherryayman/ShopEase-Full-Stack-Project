'use client';

import { Suspense, useState } from 'react';
import { signIn } from 'next-auth/react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import toast from 'react-hot-toast';

function LoginForm() {
  const router = useRouter();
  const params = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [showResend, setShowResend] = useState(false);
  const [resending, setResending] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setShowResend(false);

    const res = await signIn('credentials', {
      email: form.email,
      password: form.password,
      redirect: false,
    });

    setLoading(false);

    if (res?.error) {
      toast.error(res.error);
      // If the error is about email verification, show resend button
      if (res.error.toLowerCase().includes('verify')) {
        setShowResend(true);
      }
    } else {
      toast.success('Welcome back!');
      const callbackUrl = params.get('callbackUrl') || '/';
      router.push(callbackUrl);
      router.refresh();
    }
  };

  const handleResend = async () => {
    if (!form.email) {
      toast.error('Please enter your email first');
      return;
    }
    setResending(true);
    try {
      const res = await fetch('/api/auth/resend-verification', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: form.email }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      toast.success(data.message);
      setShowResend(false);
    } catch (err) {
      toast.error(err.message || 'Failed to resend');
    } finally {
      setResending(false);
    }
  };

  return (
    <div className="container py-5">
      <div className="row justify-content-center">
        <div className="col-md-5">
          <div className="card shadow-sm">
            <div className="card-body p-4">
              <h3 className="text-center mb-4">Login</h3>

              {params.get('verified') === 'true' && (
                <div className="alert alert-success">
                  Email verified! You can now sign in.
                </div>
              )}

              {showResend && (
                <div className="alert alert-warning">
                  <p className="mb-2">
                    📧 Your email isn&apos;t verified yet. Didn&apos;t receive the link?
                  </p>
                  <button
                    onClick={handleResend}
                    disabled={resending}
                    className="btn btn-sm btn-warning"
                  >
                    {resending ? 'Sending...' : 'Resend verification email'}
                  </button>
                </div>
              )}

              <form onSubmit={handleSubmit}>
                <div className="mb-3">
                  <label className="form-label">Email</label>
                  <input
                    type="email"
                    className="form-control"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                  />
                </div>

                <div className="mb-3">
                  <label className="form-label">Password</label>
                  <input
                    type="password"
                    className="form-control"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                  />
                </div>

                <button
                  type="submit"
                  className="btn btn-primary w-100 mb-3"
                  disabled={loading}
                >
                  {loading ? 'Signing in...' : 'Sign In'}
                </button>
              </form>

              <div className="text-center mb-3">
                <small className="text-muted">OR</small>
              </div>

              <button
                onClick={() => signIn('google', { callbackUrl: '/' })}
                className="btn btn-outline-dark w-100 mb-3"
              >
                Continue with Google
              </button>

              <p className="text-center mb-0">
                Don&apos;t have an account?{' '}
                <Link href="/register">Register</Link>
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <Suspense fallback={<div className="container py-5 text-center"><div className="spinner-border text-primary" /></div>}>
      <LoginForm />
    </Suspense>
  );
}