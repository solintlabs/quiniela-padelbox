import Link from 'next/link';
import type { Metadata } from 'next';
import { BrandMark } from '@/components/BrandMark';

export const metadata: Metadata = {
  title: 'Página no encontrada',
  robots: { index: false, follow: true },
};

/**
 * 404 global. Un fuera de juego: la jugada no vale, pero el partido sigue.
 * Lleva a lo que buscan casi todos: crear su quiniela o entrar a la suya.
 */
export default function NotFound() {
  return (
    <main className="min-h-[100svh] flex items-center justify-center px-6 py-16">
      <div className="max-w-md w-full text-center">
        <BrandMark className="h-16 w-16 mx-auto text-accent" />
        <p className="mt-8 font-display text-7xl tabular-nums tracking-tight">
          4<span className="text-accent">0</span>4
        </p>
        <h1 className="mt-4 font-display text-2xl">Fuera de juego</h1>
        <p className="mt-3 text-muted leading-relaxed">
          Esta página no existe o la han movido. El balón sigue en juego: vuelve al inicio o
          monta tu quiniela en un par de minutos.
        </p>
        <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/saas/nueva"
            className="inline-flex items-center justify-center rounded-xl bg-accent px-5 py-3 font-semibold text-accent-fg hover:opacity-90 transition"
          >
            Crea tu quiniela gratis
          </Link>
          <Link
            href="/"
            className="inline-flex items-center justify-center rounded-xl border border-line px-5 py-3 font-semibold hover:border-accent transition"
          >
            Ir al inicio
          </Link>
        </div>
        <p className="mt-6 text-sm text-muted">
          ¿Ya juegas en una? <Link href="/login" className="text-accent underline-offset-4 hover:underline">Entra a tu quiniela</Link>
          {' · '}
          <Link href="/soporte" className="text-accent underline-offset-4 hover:underline">Soporte</Link>
        </p>
      </div>
    </main>
  );
}
