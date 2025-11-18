import store from "../../data/mock_store";
import { ActivityLog } from "./activity-log.service";

type Status = "PAID" | "UPCOMING" | "FAILED";

export const PaymentService = {
  // Attempt payment for instalment (first attempt)
  attemptPayment(agreementId: string, instalmentIdx: number) {
    const agreement = store.agreements[agreementId];
    if (!agreement) return { error: "Agreement not found" };

    // find instalment by idx (1-based)
    const instalment = agreement.schedule.find((s: any) => Number(s.idx) === Number(instalmentIdx));
    if (!instalment) return { error: "Instalment not found" };

    const scenario = store.scenarios.find(
      (s: any) => s.user_id === agreement.userId && s.cart_id === agreement.cartId
    );
    if (!scenario) return { error: "Scenario not found" };

    const outcome = this._getOutcomeFromScenario(scenario, instalmentIdx); // returns string
    const resultStatus = this._mapOutcomeToStatus(outcome);

    // Set status according to first-attempt mapping
    instalment.status = resultStatus;

    ActivityLog.log("attempt_payment", {
      agreementId,
      instalmentIdx,
      outcome,
      status: resultStatus,
    });

    return { status: resultStatus, instalment };
  },

  // Retry an already FAILED instalment
  retryPayment(agreementId: string, instalmentIdx: number) {
    const agreement = store.agreements[agreementId];
    if (!agreement) return { error: "Agreement not found" };

    const instalment = agreement.schedule.find((s: any) => Number(s.idx) === Number(instalmentIdx));
    if (!instalment) return { error: "Instalment not found" };

    const scenario = store.scenarios.find(
      (s: any) => s.user_id === agreement.userId && s.cart_id === agreement.cartId
    );
    if (!scenario) return { error: "Scenario not found" };

    const outcome = this._getOutcomeFromScenario(scenario, instalmentIdx);

    // Retry mapping: if scenario says fail_then_retry_success => PAID; if fail_then_retry_fail => FAILED
    let resultStatus: Status = "UPCOMING";
    switch (outcome) {
      case "fail_then_retry_success":
        resultStatus = "PAID";
        break;
      case "fail_then_retry_fail":
        resultStatus = "FAILED";
        break;
      case "fail":
        resultStatus = "FAILED";
        break;
      case "success":
        resultStatus = "PAID";
        break;
      case "upcoming":
      case "skip":
      default:
        resultStatus = "UPCOMING";
        break;
    }

    instalment.status = resultStatus;

    ActivityLog.log("retry_payment", {
      agreementId,
      instalmentIdx,
      outcome,
      status: resultStatus,
    });

    return { status: resultStatus, instalment };
  },

  // Return the scenario outcome field by human idx (1-based)
  _getOutcomeFromScenario(scenario: any, idx: number): string {
    if (idx === 1) return scenario.instalment1_outcome;
    if (idx === 2) return scenario.instalment2_outcome;
    return scenario.instalment3_outcome;
  },

  // First-attempt mapping
  _mapOutcomeToStatus(outcome: string): Status {
    switch (outcome) {
      case "success":
        return "PAID";
      case "fail":
        return "FAILED";
      case "skip":
        return "UPCOMING"; // skip => do not attempt
      case "fail_then_retry_success":
      case "fail_then_retry_fail":
        // first attempt in these two is FAIL
        return "FAILED";
      case "upcoming":
      default:
        return "UPCOMING";
    }
  },
};
