import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../../lib/drive';
import Poster from '../../../pages/Poster';

export const Route = createFileRoute('/_app/studio/poster')({ validateSearch: projectSearch, component: Poster });
