import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../../lib/drive';
import Whiteboard from '../../../pages/Whiteboard';

export const Route = createFileRoute('/_app/studio/whiteboard')({ validateSearch: projectSearch, component: Whiteboard });
