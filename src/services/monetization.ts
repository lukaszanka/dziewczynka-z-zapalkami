/**
 * Clean monetization service interface for future AdMob & Google Play / App Store billing integration.
 * In this prototype, all ads and purchases are explicitly simulated.
 */

export type AdPlacement = 'minigame_double' | 'daily_bonus' | 'mission_bonus' | 'shop_free_coins';

export interface RewardedAdResult {
  completed: boolean;
  rewardGranted: boolean;
  simulated: true;
  placement: AdPlacement;
}

export interface PurchaseResult {
  success: boolean;
  packId: string;
  simulated: true;
  transactionId: string;
}

export interface MonetizationAdapter {
  isSimulated: boolean;
  showRewardedAd(placement: AdPlacement, onProgress?: (secondsLeft: number) => void): Promise<RewardedAdResult>;
  purchasePack(packId: string): Promise<PurchaseResult>;
}

class SimulatedMonetizationAdapter implements MonetizationAdapter {
  public readonly isSimulated = true;

  public showRewardedAd(
    placement: AdPlacement,
    onProgress?: (secondsLeft: number) => void
  ): Promise<RewardedAdResult> {
    return new Promise((resolve) => {
      let left = 3;
      onProgress?.(left);
      const timer = window.setInterval(() => {
        left -= 1;
        if (left <= 0) {
          window.clearInterval(timer);
          resolve({
            completed: true,
            rewardGranted: true,
            simulated: true,
            placement,
          });
        } else {
          onProgress?.(left);
        }
      }, 850);
    });
  }

  public async purchasePack(packId: string): Promise<PurchaseResult> {
    await new Promise((r) => window.setTimeout(r, 450));
    return {
      success: true,
      packId,
      simulated: true,
      transactionId: `SIM-${Date.now()}`,
    };
  }
}

export const monetizationService: MonetizationAdapter = new SimulatedMonetizationAdapter();
