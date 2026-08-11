import type { Attempt, LearnerProgress, SkillState } from "@/learning/domain/types";

export const GUEST_PROGRESS_KEY = "mathworld.guest-progress.v1";

export function createGuestProgress(now = new Date()): LearnerProgress {
  return {
    schemaVersion: 1,
    learnerId: "guest",
    totalXp: 0,
    currentStreak: 0,
    skillStates: {},
    attempts: [],
    rewards: [],
    updatedAt: now.toISOString(),
  };
}

export function addAttemptToProgress(
  progress: LearnerProgress,
  attempt: Attempt,
  skillState: SkillState,
): LearnerProgress {
  return {
    ...progress,
    totalXp: progress.totalXp + attempt.earnedXp,
    skillStates: { ...progress.skillStates, [skillState.skillId]: skillState },
    attempts: [...progress.attempts.slice(-49), attempt],
    updatedAt: attempt.attemptedAt,
  };
}

export function loadGuestProgress(storage: Pick<Storage, "getItem">): LearnerProgress {
  const raw = storage.getItem(GUEST_PROGRESS_KEY);
  if (!raw) return createGuestProgress();
  try {
    const progress = JSON.parse(raw) as LearnerProgress;
    return progress.schemaVersion === 1 ? progress : createGuestProgress();
  } catch {
    return createGuestProgress();
  }
}

export function saveGuestProgress(
  storage: Pick<Storage, "setItem">,
  progress: LearnerProgress,
): void {
  storage.setItem(GUEST_PROGRESS_KEY, JSON.stringify(progress));
}
