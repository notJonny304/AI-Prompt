import { createFileRoute } from '@tanstack/react-router';
import { projectSearch } from '../../../lib/drive';
import VideoStudio from '../../../pages/VideoStudio';

export const Route = createFileRoute('/_app/studio/video')({ validateSearch: projectSearch, component: VideoStudio });
