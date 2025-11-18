import { EligibilityService } from "../services/eligibility.service";
import { AgreementService } from "../services/agreement.service";
import { ActivityLog } from "../services/activity-log.service";
import { AccountService } from "../services/account.service";
import store from "../../data/mock_store";
import { Request, Response } from "express";

export default class PayLaterController {

  /* -----------------------------------------
   * 1. Eligibility
   * -----------------------------------------*/
  static checkEligibility(req: Request, res: Response): void {
    const { user_id, cart_id } = req.body;

    if (!user_id || !cart_id) {
      res.status(400).json({ error: "user_id and cart_id are required" });
      return;
    }

    const result = EligibilityService.check(user_id, cart_id);
    res.status(200).json(result);
  }

  /* -----------------------------------------
   * 2. Agreement
   * -----------------------------------------*/
  static createAgreement(req: Request, res: Response): void {
    const { user_id, cart_id } = req.body;

    if (!user_id || !cart_id) {
      res.status(400).json({ error: "user_id and cart_id are required" });
      return;
    }

    const agreement = AgreementService.createAgreement(user_id, cart_id);

    if (!agreement) {
      res.status(400).json({
        error: "Failed to create agreement. User or cart not found.",
      });
      return;
    }

    res.status(201).json(agreement);
  }

  static getAgreement(req: Request, res: Response): void {
    const { agreementId } = req.params;

    if (!agreementId) {
      res.status(400).json({ error: "agreementId is required" });
      return;
    }

    const agreement = store.agreements[agreementId];

    if (!agreement) {
      res.status(404).json({ error: "Agreement not found" });
      return;
    }

    res.status(200).json(agreement);
  }

  static updateInstalment(req: Request, res: Response): void {
    const { agreementId, idx } = req.params;
    const { status } = req.body;

    if (!agreementId || !idx || !status) {
      res.status(400).json({
        error: "agreementId, idx, and status are required",
      });
      return;
    }

    const agreement = store.agreements[agreementId];
    if (!agreement) {
      res.status(404).json({ error: "Agreement not found" });
      return;
    }

    const instalment = agreement.schedule.find(
      (s) => s.idx === parseInt(idx)
    );

    if (!instalment) {
      res.status(404).json({ error: "Instalment not found" });
      return;
    }

    instalment.status = status;
    ActivityLog.log("instalment_updated", { agreementId, idx, status });

    res.status(200).json(agreement);
  }

  /* -----------------------------------------
   * 3. Retry
   * -----------------------------------------*/
 static retryCharge(req: Request, res: Response): void {
  const { agreementId } = req.params;
  const { idx } = req.body; // nhận đúng instalment idx từ frontend

  if (!agreementId || idx === undefined) {
    res.status(400).json({ error: "agreementId and idx are required" });
    return;
  }

  const agreement = store.agreements[agreementId];
  if (!agreement) {
    res.status(404).json({ error: "Agreement not found" });
    return;
  }

  const instalment = agreement.schedule.find(s => s.idx === idx);
  if (!instalment || instalment.status !== "FAILED") {
    res.status(400).json({ error: "No FAILED instalment found for this idx" });
    return;
  }

  // Lấy scenario cho cart/user
  const scenario = store.scenarios.find(
    s => s.cart_id === agreement.cartId && s.user_id === agreement.userId
  );

  if (!scenario) {
    res.status(500).json({ error: "Scenario not found" });
    return;
  }

  // Map idx -> outcome field
  const outcomeField = `instalment${idx}_outcome` as keyof typeof scenario;
  const outcome = scenario[outcomeField];

  // Chuyển outcome thành status
  if (outcome === "success" || outcome === "fail_then_retry_success") {
    instalment.status = "PAID";
  } else if (outcome === "fail" || outcome === "fail_then_retry_fail") {
    instalment.status = "FAILED";
  } else {
    instalment.status = "UPCOMING"; // fallback
  }

  ActivityLog.log("charge_retry_processed", {
    agreementId,
    idx,
    newStatus: instalment.status,
  });

  res.status(200).json(agreement);
}


  /* -----------------------------------------
   * 4. Simulate Failure
   * -----------------------------------------*/
 static simulateFailure(req: Request, res: Response): Response {
    const { agreementId, idx } = req.body;
    if (!agreementId || idx === undefined) {
      return res.status(400).json({ error: "agreementId and idx are required" });
    }

    const agreement = store.agreements[agreementId];
    if (!agreement) {
      return res.status(404).json({ error: "Agreement not found" });
    }

    const instalment = agreement.schedule.find(s => s.idx === idx);
    if (!instalment) {
      return res.status(404).json({ error: "Instalment not found" });
    }

    instalment.status = "FAILED";

    const scenario = store.scenarios.find(s => s.cart_id === agreement.cartId && s.user_id === agreement.userId);
    if (scenario) {
      const field = `instalment${idx}_outcome` as keyof typeof scenario;
      scenario[field] = "fail_then_retry_success";
    }

    ActivityLog.log("charge_failed", { agreementId, idx });

    return res.status(200).json({ message: "Failure simulated", agreement });
  }

  /* -----------------------------------------
   * 5. Activity Log
   * -----------------------------------------*/
  static getActivityLog(req: Request, res: Response): void {
    const logs = ActivityLog.getAll();
    res.status(200).json(logs);
  }

  /* -----------------------------------------
   * 6. NEW - User Suspension (BTC REQUIRED)
   * -----------------------------------------*/
  static suspendUser(req: Request, res: Response): void {
    const { userId } = req.params;

    if (!userId) {
      res.status(400).json({ error: "userId is required" });
      return;
    }

    const user = AccountService.suspend(userId);

    if (!user) {
      res.status(404).json({ error: "User not found" });
      return;
    }

    ActivityLog.log("account_suspended", { userId });

    res.status(200).json({
      message: "User suspended successfully",
      user,
    });
  }
}
