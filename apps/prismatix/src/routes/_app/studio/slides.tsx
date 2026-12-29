import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../../lib/drive';
import Slides from '../../../pages/Slides';

export const Route = createFileRoute('/_app/studio/slides')({ validateSearch: projectSearch, component: Slides });
