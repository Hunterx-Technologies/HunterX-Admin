'use server';

import type { ApiResponse } from '@/types/api';
import type { RewardTab } from '@/lib/reward-kinds';
import { apiClient, unwrap } from '@/lib/api/client';
import { toActionResult, type ActionResult } from '@/lib/api/action-result';

// Server Actions for the Rewards page. They return an ActionResult instead of
// throwing: production builds replace a thrown action error with React's
// generic "Minified React error #441", hiding the backend's reason. The
// browser unwraps them through lib/reward-actions-client.ts.

// tab picks the API group: /admin/rewards/streaks | levels | birthday.

/**
 * streaks: value = streak days; levels: value = level number; birthday: nothing (only one);
 * special: name (e.g. "Nike drop").
 */
export async function createReward(tab: RewardTab, value?: number, name?: string): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    const body = tab === 'birthday' ? {} : tab === 'special' ? { description: name } : { value };
    await unwrap(apiClient.post<ApiResponse<unknown>>(`/admin/rewards/${tab}`, body));
  }, 'Something went wrong. Try again.');
}

/** Only for a reward that has never given anyone a card; also deletes its coupons and their images. */
export async function deleteReward(tab: RewardTab, rewardId: string): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.delete<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}`));
  }, 'Something went wrong. Try again.');
}

/** Switch a reward off (no new cards) or back on. */
export async function setRewardActive(tab: RewardTab, rewardId: string, isActive: boolean): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}`, { is_active: isActive }));
  }, 'Something went wrong. Try again.');
}

/** Rename a special reward (only special rewards have an editable name). */
export async function renameReward(tab: RewardTab, rewardId: string, name: string): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}`, { description: name }));
  }, 'Something went wrong. Try again.');
}

/**
 * Move a reward's activation: only completions from `activatedAt` (ISO) on are considered.
 * Nothing already assigned changes, and hunters already considered aren't reconsidered.
 */
export async function setRewardActivation(tab: RewardTab, rewardId: string, activatedAt: string): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}`, { activated_at: activatedAt }));
  }, 'Something went wrong. Try again.');
}

/** Change a streak reward's days or a level-up reward's level (e.g. to fix a typo). */
export async function changeRewardValue(tab: RewardTab, rewardId: string, value: number): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}`, { value }));
  }, 'Something went wrong. Try again.');
}

/** form: built by buildCouponFormData (lib/reward-form.ts), so it can carry the image file. */
export async function createRewardCoupon(tab: RewardTab, rewardId: string, form: FormData): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.post<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}/coupons`, form));
  }, 'Something went wrong. Try again.');
}

export async function updateRewardCoupon(couponId: string, form: FormData): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/coupons/${couponId}`, form));
  }, 'Something went wrong. Try again.');
}

export async function setRewardCouponActive(couponId: string, isActive: boolean): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.patch<ApiResponse<unknown>>(`/admin/rewards/coupons/${couponId}`, { is_active: isActive }));
  }, 'Something went wrong. Try again.');
}

/** Returns true when deleted, false when it was already awarded and got deactivated instead. */
export async function deleteRewardCoupon(couponId: string): Promise<ActionResult<boolean>> {
  return toActionResult(async () => {
    const { deleted } = await unwrap(apiClient.delete<ApiResponse<{ deleted: boolean }>>(`/admin/rewards/coupons/${couponId}`));
    return deleted;
  }, 'Something went wrong. Try again.');
}

/**
 * "Set chances": every active coupon's chance (%) on this reward in one save.
 * They can add up to at most 100; the rest is unallocated (no coupon).
 */
export async function setRewardCouponChances(tab: RewardTab, rewardId: string, chances: { id: string; chance_percent: number }[]): Promise<ActionResult<void>> {
  return toActionResult(async () => {
    await unwrap(apiClient.put<ApiResponse<unknown>>(`/admin/rewards/${tab}/${rewardId}/chances`, { chances }));
  }, 'Something went wrong. Try again.');
}
