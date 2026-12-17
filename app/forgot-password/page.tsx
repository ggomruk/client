'use client';

import { useState } from 'react';
import authService from '../services/authService';
import AuthCard, { buttonClass, inputClass } from '../_components/AuthCard';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [loading, setLoading] = useState(false);
  const [sent, setSent] = useState(false);
  const [error, setError] = useState('');

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await authService.forgotPassword(email.trim());
    setLoading(false);
    if (res.isOk) setSent(true);
    else setError(res.message);
  };

  if (sent) {
    return (
      <AuthCard title="Check your email" subtitle={`If an account with a password uses ${email.trim()}, we sent it a reset link.`}>
        <p className="text-sm text-[#a1a1aa]">
          The link works for 30 minutes. If nothing arrives, check spam. Accounts that sign in with Google
          have no password to reset; use &quot;Continue with Google&quot; instead.
        </p>
      </AuthCard>
    );
  }

  return (
    <AuthCard title="Forgot password" subtitle="Enter the email on your account and we'll send you a reset link.">
      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm" role="alert">
          {error}
        </div>
      )}
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="email" className="block text-sm font-medium text-[#fafafa] mb-2">
            Email
          </label>
          <input
            id="email"
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            disabled={loading}
            className={inputClass}
          />
        </div>
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
    </AuthCard>
  );
}
