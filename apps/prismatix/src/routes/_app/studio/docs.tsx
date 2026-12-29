import { createFileRoute } from '@tanstack/react-router';
import Docs from '../../../pages/Docs';

export const Route = createFileRoute('/_app/studio/docs')({ component: Docs });
