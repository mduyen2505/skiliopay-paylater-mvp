import store, { User } from "../../data/mock_store";

export const AccountService = {
  /**
   * Suspend user by setting the 'suspended' flag to true.
   * Returns updated user object, or null if user not found.
   */
  suspend(userId: string): User | null {
    const user = store.users[userId];
    if (!user) return null;
    user.suspended = true;
    return user;
  },

  /**
   * Unsuspend user by setting the 'suspended' flag to false.
   * Returns updated user object, or null if user not found.
   */
  unsuspend(userId: string): User | null {
    const user = store.users[userId];
    if (!user) return null;
    user.suspended = false;
    return user;
  },

  /**
   * Check if user is currently suspended.
   * Returns true if suspended, false otherwise. Returns null if user does not exist.
   */
  isSuspended(userId: string): boolean | null {
    const user = store.users[userId];
    if (!user) return null;
    return !!user.suspended;
  }
};
