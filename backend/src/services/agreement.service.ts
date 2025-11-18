import { v4 as uuid } from "uuid";
import store, { User, Cart, Agreement, Instalment } from "../../data/mock_store";
import { addDaysWithTz } from "../utils/date";
import { ActivityLog } from "./activity-log.service";

export const AgreementService = {
  createAgreement(userId: string, cartId: string): Agreement | null {
    const user: User | undefined = store.users[userId];
    const cart: Cart | undefined = store.carts[cartId];

    if (!user || !cart) return null;

    const agreementId = uuid();
    const perInst = Number((cart.total_amount / 3).toFixed(2));

    const schedule: Instalment[] = [
  { idx: 1, due: addDaysWithTz(0, user.timezone), amount: perInst, status: "UPCOMING" },
  { idx: 2, due: addDaysWithTz(30, user.timezone), amount: perInst, status: "UPCOMING" },
  { idx: 3, due: addDaysWithTz(60, user.timezone), amount: perInst, status: "UPCOMING" }
];


    const agreement: Agreement = {
      agreementId,
      userId,
      cartId,
      total: cart.total_amount,
      schedule
    };

    store.agreements[agreementId] = agreement;

    ActivityLog.log("agreement_created", { agreementId, userId, cartId });

    return agreement;
  }
};
