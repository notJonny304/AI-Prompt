import { createFileRoute, useLocation } from '@tanstack/react-router';
import App from '../App';

export const Route = createFileRoute('/_app')({ ssr: 'data-only', component: Layout });

function Layout() {
  const pathname = useLocation({ select: l => l.pathname });
  return <App pathname={pathname} />;
}
