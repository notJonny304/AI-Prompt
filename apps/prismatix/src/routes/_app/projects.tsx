import { createFileRoute } from '@tanstack/react-router';
import ProjectHub from '../../pages/ProjectHub';
export const Route = createFileRoute('/_app/projects')({ component: ProjectHub });
