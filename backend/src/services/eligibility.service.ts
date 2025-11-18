import store, { User, Cart } from "../../data/mock_store";

export const EligibilityService = {
  check(userId: string, cartId: string) {
    const user: User | undefined = store.users[userId];
    const cart: Cart | undefined = store.carts[cartId];

    // Validate user + cart
    if (!user) {
      return { eligible: false, reason: "User not found", show_paylater_button: false };
    }

    if (!cart) {
      return { eligible: false, reason: "Cart not found", show_paylater_button: false };
    }

    // Business rules
    if (!user.verified) {
      return { eligible: false, reason: "User not verified", show_paylater_button: false };
    }

    if (!user.has_payment_method) {
      return { eligible: false, reason: "User has no payment method", show_paylater_button: false };
    }

    if (user.prior_successful_txns < 1) {
      return { eligible: false, reason: "No successful PayLater history", show_paylater_button: false };
    }

    if (cart.total_amount < cart.eligible_threshold) {
      return { eligible: false, reason: "Cart below PayLater threshold", show_paylater_button: false };
    }

    // Passed all conditions
    return { eligible: true, reason: null, show_paylater_button: true };
  }
};
