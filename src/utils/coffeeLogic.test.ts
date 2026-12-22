import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calculateCartSummary,
  calculateSatisfactionStats,
  canTransitionOrder,
  DELIVERY_FEE_THB,
  formatBaht,
  FREE_DELIVERY_THRESHOLD_THB,
  generateOrderNumber,
  getNextStaffStatus,
  isValidGmail,
  validatePassword,
  validateSatisfactionScore,
} from './coffeeLogic';
import type { CartItem, SatisfactionRating } from '../types/coffee';

test('isValidGmail accepts valid @gmail.com addresses and rejects others', () => {
  assert.equal(isValidGmail('zuzacoffee@gmail.com'), true);
  assert.equal(isValidGmail('USER+1@GMAIL.COM'), true);
  assert.equal(isValidGmail('user@yahoo.com'), false);
  assert.equal(isValidGmail('user@gmail.co.th'), false);
  assert.equal(isValidGmail('not-an-email'), false);
  assert.equal(isValidGmail(''), false);
});

test('validatePassword enforces minimum length and confirmation matching', () => {
  assert.equal(validatePassword('12345').valid, false);
  assert.equal(validatePassword('secret12', 'secret99').valid, false);
  assert.equal(validatePassword('secret12', 'secret12').valid, true);
  assert.equal(validatePassword('secret12').valid, true);
});

test('calculateCartSummary computes pickup vs delivery totals and free delivery threshold', () => {
  const sampleItems: CartItem[] = [
    {
      id: '1',
      productId: 'cof-1',
      type: 'coffee',
      name: 'Dirty',
      price: 150,
      quantity: 2,
      imageUrl: '',
    },
  ];

  const pickup = calculateCartSummary(sampleItems, 'pickup');
  assert.equal(pickup.itemCount, 2);
  assert.equal(pickup.subtotal, 300);
  assert.equal(pickup.deliveryFee, 0);
  assert.equal(pickup.total, 300);

  const deliveryBelow = calculateCartSummary(sampleItems, 'delivery');
  assert.equal(deliveryBelow.deliveryFee, DELIVERY_FEE_THB);
  assert.equal(deliveryBelow.total, 300 + DELIVERY_FEE_THB);
  assert.equal(deliveryBelow.freeDeliveryRemaining, FREE_DELIVERY_THRESHOLD_THB - 300);

  const deliveryFree = calculateCartSummary(
    [{ ...sampleItems[0], quantity: 4 }],
    'delivery'
  );
  assert.equal(deliveryFree.subtotal, 600);
  assert.equal(deliveryFree.deliveryFee, 0);
  assert.equal(deliveryFree.total, 600);
  assert.equal(deliveryFree.freeDeliveryRemaining, 0);
});

test('order state machine transitions match pickup and delivery business rules', () => {
  assert.equal(canTransitionOrder('pending_payment', 'confirmed', 'pickup'), true);
  assert.equal(canTransitionOrder('confirmed', 'preparing', 'pickup'), true);
  assert.equal(canTransitionOrder('preparing', 'ready_pickup', 'pickup'), true);
  assert.equal(canTransitionOrder('preparing', 'out_for_delivery', 'pickup'), false);
  assert.equal(canTransitionOrder('preparing', 'out_for_delivery', 'delivery'), true);
  assert.equal(canTransitionOrder('preparing', 'ready_pickup', 'delivery'), false);
  assert.equal(canTransitionOrder('ready_pickup', 'completed', 'pickup'), true);
  assert.equal(canTransitionOrder('out_for_delivery', 'completed', 'delivery'), true);
  assert.equal(canTransitionOrder('pending_payment', 'completed', 'pickup'), false);

  assert.equal(getNextStaffStatus('confirmed', 'pickup'), 'preparing');
  assert.equal(getNextStaffStatus('preparing', 'pickup'), 'ready_pickup');
  assert.equal(getNextStaffStatus('preparing', 'delivery'), 'out_for_delivery');
  assert.equal(getNextStaffStatus('completed', 'delivery'), null);
});

test('generateOrderNumber creates sequential ZUZA-XXXX numbers', () => {
  assert.equal(generateOrderNumber(1), 'ZUZA-1001');
  assert.equal(generateOrderNumber(42), 'ZUZA-1042');
});

test('satisfaction 0-10 validation and aggregate stats calculation', () => {
  assert.equal(validateSatisfactionScore(0), true);
  assert.equal(validateSatisfactionScore(10), true);
  assert.equal(validateSatisfactionScore(-1), false);
  assert.equal(validateSatisfactionScore(11), false);
  assert.equal(validateSatisfactionScore(8.5), false);

  const ratings: SatisfactionRating[] = [
    {
      id: '1',
      orderId: 'o1',
      orderNumber: 'ZUZA-1001',
      customerEmail: 'a@gmail.com',
      customerName: 'A',
      score: 10,
      comment: 'Great',
      createdAt: '',
    },
    {
      id: '2',
      orderId: 'o2',
      orderNumber: 'ZUZA-1002',
      customerEmail: 'b@gmail.com',
      customerName: 'B',
      score: 8,
      comment: 'Good',
      createdAt: '',
    },
    {
      id: '3',
      orderId: 'o3',
      orderNumber: 'ZUZA-1003',
      customerEmail: 'c@gmail.com',
      customerName: 'C',
      score: 6,
      comment: 'Okay',
      createdAt: '',
    },
  ];

  const stats = calculateSatisfactionStats(ratings);
  assert.equal(stats.count, 3);
  assert.equal(stats.average, 8);
  assert.equal(stats.distribution[10], 1);
  assert.equal(stats.distribution[8], 1);
  assert.equal(stats.distribution[6], 1);
  assert.equal(stats.highSatisfactionRate, 67);
});

test('formatBaht renders Thai Baht currency cleanly', () => {
  assert.equal(formatBaht(145), '฿145');
  assert.equal(formatBaht(1250), '฿1,250');
});
