import * as actions from '@/lib/api/reward-actions';
import { unwrapAction, type ActionResult } from '@/lib/api/action-result';

// Browser-side face of lib/api/reward-actions.ts: same names and arguments,
// but each call resolves to the value or throws a plain Error carrying the
// backend's message, which (unlike a thrown Server Action error) survives
// production builds.

const wrap =
  <A extends unknown[], T>(fn: (...args: A) => Promise<ActionResult<T>>) =>
  async (...args: A): Promise<T> =>
    unwrapAction(await fn(...args));

export const createReward = wrap(actions.createReward);
export const deleteReward = wrap(actions.deleteReward);
export const setRewardActive = wrap(actions.setRewardActive);
export const renameReward = wrap(actions.renameReward);
export const setRewardActivation = wrap(actions.setRewardActivation);
export const changeRewardValue = wrap(actions.changeRewardValue);
export const createRewardCoupon = wrap(actions.createRewardCoupon);
export const updateRewardCoupon = wrap(actions.updateRewardCoupon);
export const setRewardCouponActive = wrap(actions.setRewardCouponActive);
export const deleteRewardCoupon = wrap(actions.deleteRewardCoupon);
export const setRewardCouponChances = wrap(actions.setRewardCouponChances);
