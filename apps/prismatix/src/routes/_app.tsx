import { createFileRoute } from '@tanstack/react-router';
import { useEffect } from 'react';
import Shell from '../components/Shell';

export const Route = createFileRoute('/_app')({
  ssr: 'data-only',
  head: () => ({ meta: [{ title: 'Prismatix by LifePatch' }] }),
  component: Layout,
});

function Layout() {
  useEffect(() => {
    document.documentElement.classList.toggle('dark', localStorage.getItem('pmx-theme') !== 'light');
  }, []);
  return <Shell />;
}
