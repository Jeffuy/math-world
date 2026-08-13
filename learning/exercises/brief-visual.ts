import type { LessonStepContent } from "@/learning/domain/types";

export const DEFAULT_BRIEF_VISUAL_EXPOSURE_MS = 1_500;

export function briefVisualExposureMs(content: LessonStepContent): number {
  return content.briefVisual?.exposureMs ?? DEFAULT_BRIEF_VISUAL_EXPOSURE_MS;
}

export function shouldHideBriefVisual(
  elapsedMs: number,
  exposureMs: number,
  persistent: boolean,
): boolean {
  return !persistent && elapsedMs >= exposureMs;
}
