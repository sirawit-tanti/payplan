import type { NecessityLevel, PaymentMethod, TransactionStatus, TransactionType } from '../types/models';

export const transactionTypeLabels: Record<TransactionType, string> = {
  INCOME: 'รายรับ', EXPENSE: 'ค่าใช้จ่าย', SAVING: 'เงินออม', INVESTMENT: 'เงินลงทุน'
};
export const statusLabels: Record<TransactionStatus, string> = {
  PLANNED: 'วางแผนไว้', PENDING: 'รอชำระ', PAID: 'ชำระแล้ว', PARTIAL: 'ชำระบางส่วน', OVERDUE: 'เกินกำหนด', SKIPPED: 'ข้ามเดือนนี้', CANCELLED: 'ยกเลิก'
};
export const paymentMethodLabels: Record<PaymentMethod, string> = {
  CASH: 'เงินสด', BANK: 'บัญชีธนาคาร', EWALLET: 'E-Wallet', CREDIT_CARD: 'บัตรเครดิต'
};
export const necessityLabels: Record<NecessityLevel, string> = {
  ESSENTIAL: 'จำเป็น', SHOULD_PAY: 'ควรจ่าย', REDUCIBLE: 'ลดได้', NON_ESSENTIAL: 'ไม่จำเป็น'
};
