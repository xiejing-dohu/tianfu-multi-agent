import { wire } from "../compat";
import { createDraftStore } from "../drafts/create-draft-store";

interface FeedbackDraft {
  message: string;
}

export const useFeedbackDraftStore = createDraftStore<FeedbackDraft>({
  storageKey: wire.feedbackDraft,
  emptyData: { message: "" },
  hasMeaningful: (d) => !!d.message,
});
