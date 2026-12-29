import { createFileRoute } from '@tanstack/react-router';
import { anyone } from 'zitejs/start';
import { classicAnswers, classicHandlers } from '../../lib/classicApi';
import { adminGetSuggestions } from '../../functions/adminGetSuggestions.functions';
import { adminUpdateSuggestion } from '../../functions/adminUpdateSuggestion.functions';
import { getCommunityFavorites } from '../../functions/getCommunityFavorites.functions';
import { getCommunityMessages } from '../../functions/getCommunityMessages.functions';
import { likeCommunityMessage } from '../../functions/likeCommunityMessage.functions';
import { loadPreferences } from '../../functions/loadPreferences.functions';
import { postCommunityMessage } from '../../functions/postCommunityMessage.functions';
import { recordBookmark } from '../../functions/recordBookmark.functions';
import { savePreferences } from '../../functions/savePreferences.functions';
import { setUsername } from '../../functions/setUsername.functions';
import { submitSuggestion } from '../../functions/submitSuggestion.functions';

// Classic's /api/<id> URLs, for callers outside the app. Outside callers reach the publicFn ones; a signedInFn
// answers only the app's own pages. Delete this file and src/lib/classicApi.ts once nothing calls them.
const functions = {
  adminGetSuggestions,
  adminUpdateSuggestion,
  getCommunityFavorites,
  getCommunityMessages,
  likeCommunityMessage,
  loadPreferences,
  postCommunityMessage,
  recordBookmark,
  savePreferences,
  setUsername,
  submitSuggestion,
};

export const Route = createFileRoute('/api/$endpoint')({
  // The browser's bundle keeps staticData, and with it these functions, which is what keeps them in the build.
  staticData: { description: "Classic's /api/<id> URLs", classicApi: Object.keys(functions) },
  server: {
    middleware: [classicAnswers, anyone],
    handlers: classicHandlers(functions),
  },
});
