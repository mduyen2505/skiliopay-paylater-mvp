import { Router } from "express";
import PayLaterController from "../controllers/paylaterCtr";
import store from "../../data/mock_store";

const router = Router();

router.get(
  "/users",
  (req, res) => {
    const users = Object.values(store.users).map(u => ({
      user_id: u.user_id,
      name: u.name,
      verified: u.verified,
      prior_successful_txns: u.prior_successful_txns,
      has_payment_method: u.has_payment_method,
      timezone: u.timezone,
      locale: u.locale,
      default_pm_last4: u.default_pm_last4
    }));
    res.status(200).json(users);
  }
);

// API trả về danh sách cart của 1 user
router.get(
  "/users/:userId/carts",
  (req, res) => {
    const { userId } = req.params;
    const carts = Object.values(store.carts).filter(c => c.user_id === userId);
    res.status(200).json(carts);
  }
);

router.post(
  "/eligibility",
  PayLaterController.checkEligibility
); // Kiểm tra điều kiện sử dụng PayLater



// Create PayLater agreement
router.post(
  "/agreement",
  PayLaterController.createAgreement
);

// Get agreement details + schedule DASBOARd
router.get(
  "/agreement/:agreementId",
  PayLaterController.getAgreement
);

// Update instalment status (PAID / FAILED / DUE / UPCOMING)
router.patch(
  "/agreement/:agreementId/instalment/:idx",
  PayLaterController.updateInstalment
);




// Simulate payment failure (developer test toggle)
router.post(
  "/charge/simulate-failure",
  PayLaterController.simulateFailure
);

// Retry failed charge
router.post(
  "/agreement/:agreementId/retry",
  PayLaterController.retryCharge
);




// Suspend user after 2 failed retries (NEW)
router.post(
  "/account/:userId/suspend",
  PayLaterController.suspendUser
);



router.get(
  "/activity-log",
  PayLaterController.getActivityLog
);

export default router;
