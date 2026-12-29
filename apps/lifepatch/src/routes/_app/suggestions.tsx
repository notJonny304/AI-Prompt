import { createFileRoute } from '@tanstack/react-router';

// The layout renders the app and opens this view.
export const Route = createFileRoute('/_app/suggestions')({ component: () => null });
