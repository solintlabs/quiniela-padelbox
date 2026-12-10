import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Eliminar tu cuenta',
  description: 'Cómo eliminar tu cuenta de QuinielaBOX y todos tus datos, desde la web o desde la app.',
  alternates: { canonical: '/account/delete' },
  robots: { index: false, follow: true },
};

export default function DeleteAccountLayout({ children }: { children: React.ReactNode }) {
  return children;
}
