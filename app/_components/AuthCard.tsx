import Link from 'next/link';
import Image from 'next/image';

/** Centered card used by the forgot / reset password pages. */
export default function AuthCard({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-screen bg-[#09090b] flex items-center justify-center p-4">
      <div className="w-full max-w-md">
        <Link href="/" className="flex items-center gap-3 mb-6 justify-center">
          <Image src="/logo/logo_256_256.svg" alt="Stratyix Logo" width={40} height={40} />
          <span className="text-xl font-bold text-[#fafafa]">stratyix</span>
        </Link>
        <div className="bg-[#18181b]/80 border border-[#3f3f46] rounded-2xl p-8">
          <h1 className="text-2xl font-bold text-[#fafafa] mb-2">{title}</h1>
          <p className="text-sm text-[#a1a1aa] mb-6">{subtitle}</p>
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-[#a1a1aa]">
          <Link href="/login" className="text-[#7c3aed] hover:text-[#06b6d4] transition-colors">
            Back to sign in
          </Link>
        </p>
      </div>
    </div>
  );
}

export const inputClass =
  'block w-full px-3 py-3 bg-[#27272a] border border-[#3f3f46] rounded-lg text-[#fafafa] placeholder-[#71717a] focus:outline-none focus:ring-2 focus:ring-[#7c3aed] focus:border-transparent transition-all disabled:opacity-50';

export const buttonClass =
  'w-full bg-linear-to-r from-[#7c3aed] to-[#06b6d4] text-white py-3 rounded-lg font-medium transition-all disabled:opacity-50 disabled:cursor-not-allowed';
