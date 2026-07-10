import { db } from '../db/database';
import type { Account, CreditCard, InstallmentPlan, RecurringRule, Transaction } from '../types/models';
import { addMonthsToKey, calculateBillingMonth, calculatePaymentMonth, currentMonthKey } from '../utils/date';
import { createId, nowIso } from '../utils/id';
import { calculateInstallmentEndMonth, generateInstallmentSchedules } from './installmentService';

export async function loadSampleData(): Promise<void> {
  const now = nowIso();
  const month = currentMonthKey();
  const categories = await db.categories.toArray();
  const findCategory = (name: string) => categories.find((item) => item.name === name)?.id;
  const bank: Account = { id: createId(), name: 'บัญชีเงินเดือน', type: 'BANK', bank: 'KBank', initialBalanceCents: 2500000, isActive: true, createdAt: now, updatedAt: now };
  const cash: Account = { id: createId(), name: 'เงินสด', type: 'CASH', initialBalanceCents: 300000, isActive: true, createdAt: now, updatedAt: now };
  const kbank: CreditCard = { id: createId(), name: 'KBank Platinum', issuer: 'KBank', last4: '1234', limitCents: 8000000, statementDay: 20, dueDay: 10, dueMonthOffset: 1, color: '#16a34a', isActive: true, createdAt: now, updatedAt: now };
  const scb: CreditCard = { id: createId(), name: 'SCB UP2ME', issuer: 'SCB', last4: '5678', limitCents: 5000000, statementDay: 25, dueDay: 15, dueMonthOffset: 1, color: '#7e22ce', isActive: true, createdAt: now, updatedAt: now };
  const rules: RecurringRule[] = [
    { id: createId(), name: 'เงินเดือน', type: 'INCOME', estimatedAmountCents: 3500000, dayOfMonth: 28, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('รายได้'), paymentMethod: 'BANK', accountId: bank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าอินเทอร์เน็ต', type: 'EXPENSE', estimatedAmountCents: 65000, dayOfMonth: 5, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('บ้าน'), paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าโทรศัพท์', type: 'EXPENSE', estimatedAmountCents: 59900, dayOfMonth: 10, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('Subscription'), paymentMethod: 'CREDIT_CARD', creditCardId: scb.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าไฟ', type: 'EXPENSE', estimatedAmountCents: 120000, dayOfMonth: 18, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('บ้าน'), paymentMethod: 'BANK', accountId: bank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now },
    { id: createId(), name: 'ค่าอาหารแมว', type: 'EXPENSE', estimatedAmountCents: 180000, dayOfMonth: 3, startDate: `${month}-01`, frequency: 'MONTHLY', categoryId: findCategory('สัตว์เลี้ยง'), paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, isActive: true, necessity: 'ESSENTIAL', createdAt: now, updatedAt: now }
  ];
  const purchaseDate = `${month}-07`;
  const billingMonth = calculateBillingMonth(purchaseDate, kbank.statementDay);
  const transactions: Transaction[] = [{
    id: createId(), name: 'ของใช้ในบ้าน', type: 'EXPENSE', amountCents: 129900, date: purchaseDate, monthKey: month,
    billingMonth, paymentMonth: calculatePaymentMonth(billingMonth, kbank.dueMonthOffset), categoryId: findCategory('บ้าน'),
    paymentMethod: 'CREDIT_CARD', creditCardId: kbank.id, status: 'PENDING', necessity: 'SHOULD_PAY', merchant: 'ห้างสรรพสินค้า', createdAt: now, updatedAt: now
  }];
  const makePlan = (name: string, cardId: string, total: number, terms: number, startOffset: number): { plan: InstallmentPlan; schedules: ReturnType<typeof generateInstallmentSchedules> } => {
    const id = createId(); const startMonth = addMonthsToKey(month, startOffset); const endMonth = calculateInstallmentEndMonth(startMonth, terms);
    const plan: InstallmentPlan = { id, name, fullPriceCents: total, financedAmountCents: total, downPaymentCents: 0, purchaseDate: `${month}-05`, creditCardId: cardId, categoryId: findCategory('ช้อปปิ้ง'), totalInstallments: terms, standardInstallmentCents: Math.floor(total / terms), startMonth, endMonth, interestCents: 0, feeCents: 0, status: 'ACTIVE', createdAt: now, updatedAt: now };
    return { plan, schedules: generateInstallmentSchedules({ installmentPlanId: id, totalAmountCents: total, totalInstallments: terms, startMonth }) };
  };
  const plan6 = makePlan('เครื่องใช้ไฟฟ้า', kbank.id, 1200000, 6, 0);
  const plan10 = makePlan('โทรศัพท์มือถือ', scb.id, 2599000, 10, 0);
  await db.transaction('rw', [db.accounts, db.creditCards, db.recurringRules, db.transactions, db.installmentPlans, db.installmentSchedules], async () => {
    await db.accounts.bulkAdd([bank, cash]); await db.creditCards.bulkAdd([kbank, scb]); await db.recurringRules.bulkAdd(rules); await db.transactions.bulkAdd(transactions);
    await db.installmentPlans.bulkAdd([plan6.plan, plan10.plan]); await db.installmentSchedules.bulkAdd([...plan6.schedules, ...plan10.schedules]);
  });
}
