import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../lib/drive';
import SiteProject from '../../pages/SiteProject';

export const Route = createFileRoute('/_app/site')({ validateSearch: projectSearch, component: SiteProject });
