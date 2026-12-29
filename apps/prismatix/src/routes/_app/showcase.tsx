import { createFileRoute } from '@tanstack/react-router';
import Showcase from '../../pages/Showcase';

export const Route = createFileRoute('/_app/showcase')({ component: Showcase });
