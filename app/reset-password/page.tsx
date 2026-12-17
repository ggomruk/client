'use client';

import { Suspense, useState } from 'react';
import Link from 'next/link';
import { useSearchParams } from 'next/navigation';
import authService from '../services/authService';
import AuthCard, { buttonClass, inputClass } from '../_components/AuthCard';

// Same rule the API applies at signup and reset.
const PASSWORD_RULE = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{8,}$/;

function ResetPasswordForm() {
  const token = useSearchParams().get('token') ?? '';
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState('');

  if (!token) {
    return (
      <AuthCard title="Reset link missing" subtitle="Open the link from the email again, or ask for a new one.">
        <Link href="/forgot-password" className="text-sm text-[#7c3aed] hover:text-[#06b6d4]">
          Send a new reset link
        </Link>
      </AuthCard>
    );
  }

  if (done) {
    return (
      <AuthCard title="Password updated" subtitle="You can sign in with your new password now.">
        <Link href="/login" className={`${buttonClass} block text-center`}>
          Sign in
        </Link>
      </AuthCard>
    );
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!PASSWORD_RULE.test(password)) {
      setError('Use at least 8 characters with an uppercase letter, a lowercase letter, a number and a symbol.');
      return;
    }
    if (password !== confirm) {
      setError('The two passwords do not match.');
      return;
    }
    setLoading(true);
    const res = await authService.resetPassword(token, password);
    setLoading(false);
    if (res.isOk) setDone(true);
    else setError(res.message);
  };

  return (
    <AuthCard title="Choose a new password" subtitle="At least 8 characters, with an uppercase letter, a lowercase letter, a number and a symbol.">
      {error && (
        <div className="mb-4 bg-red-500/10 border border-red-500/20 text-red-500 px-4 py-3 rounded-lg text-sm" role="alert">
          {error}
          {/expired|invalid/i.test(error) && (
            <>
              {' '}
              <Link href="/forgot-password" className="underline">
                Send a new link
              </Link>
            </>
          )}
        </div>
      )}
      <form onSubmit={submit} className="space-y-5">
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-[#fafafa] mb-2">
            New password
          </label>
          <input id="password" type="password" required autoComplete="new-password" value={password}
            onChange={(e) => setPassword(e.target.value)} disabled={loading} className={inputClass} />
        </div>
        <div>
          <label htmlFor="confirm" className="block text-sm font-medium text-[#fafafa] mb-2">
            Repeat new password
          </label>
          <input id="confirm" type="password" required autoComplete="new-password" value={confirm}
            onChange={(e) => setConfirm(e.target.value)} disabled={loading} className={inputClass} />
        </div>
        <button type="submit" disabled={loading} className={buttonClass}>
          {loading ? 'Saving…' : 'Set new password'}
        </button>
      </form>
    </AuthCard>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
}
