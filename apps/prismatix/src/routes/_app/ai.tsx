import { createFileRoute } from '@tanstack/react-router';
import AiDesigner from '../../pages/AiDesigner';

export const Route = createFileRoute('/_app/ai')({ component: AiDesigner });
