import { createFileRoute } from '@tanstack/react-router';
import UniversalCanvas from '../../pages/UniversalCanvas';

export const Route = createFileRoute('/_app/canvas')({ component: UniversalCanvas });
