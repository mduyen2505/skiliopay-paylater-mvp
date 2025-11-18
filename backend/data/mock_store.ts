// backend/data/mock_store.ts
import * as fs from 'fs';
import * as path from 'path';

// Đọc file JSON gốc từ BTC
const dataPath = path.join(__dirname, 'paylater_seed_fixtures.json');
const rawData = fs.readFileSync(dataPath, 'utf-8');
const fixtures = JSON.parse(rawData);

// Định nghĩa type tương thích
export type User = {
  user_id: string;
  name: string;
  verified: boolean;
  prior_successful_txns: number;
  has_payment_method: boolean;
  default_pm_last4: string | null;
  timezone: string;
  locale: string;
  suspended?: boolean;
};

export type Cart = {
  cart_id: string;
  user_id: string;
  total_amount: number;
  currency: string;
  eligible_threshold: number;
  item_count: number;
  notes: string;
};

export type Scenario = {
  scenario_id: string;
  user_id: string;
  cart_id: string;
  instalment1_outcome: string;
  instalment2_outcome: string;
  instalment3_outcome: string;
  description: string;
};

// Định nghĩa type Agreement và Instalment
export type Instalment = {
  idx: number;
  due: string;
  amount: number;
  status: "PAID" | "UPCOMING" | "FAILED";
};

export type Agreement = {
  agreementId: string;
  userId: string;
  cartId: string;
  total: number;
  schedule: Instalment[];
};

// Khởi tạo object agreements rỗng để lưu hợp đồng mới
const agreements: Record<string, Agreement> = {};

// Chuyển danh sách thành object để truy vấn nhanh
const users: Record<string, User> = {};
for (const u of fixtures.users) {
  users[u.user_id] = u;
}

const carts: Record<string, Cart> = {};
for (const c of fixtures.carts) {
  carts[c.cart_id] = c;
}

const scenarios: Scenario[] = fixtures.scenarios;

// Export mock_store chứa đầy đủ dữ liệu và agreements cho các service sử dụng
export default {
  users,
  carts,
  agreements,      
  scenarios,
  meta: fixtures.meta
};
