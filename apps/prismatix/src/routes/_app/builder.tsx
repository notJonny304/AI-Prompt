import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../lib/drive';
import Builder from '../../pages/Builder';

export const Route = createFileRoute('/_app/builder')({ validateSearch: projectSearch, component: Builder });
