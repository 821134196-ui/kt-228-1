import { Router } from 'express';
import {
  createItem,
  updateItem,
  getItem,
  listItems,
  getInventoryStats,
  getSizeAvailability,
  createOrder,
  pickupOrder,
  returnOrder,
  getOrder,
  listOrders,
} from './rental.controller';
import { authenticate, authorize, validateRequest } from '@shared';
import {
  createRentalItemSchema,
  updateRentalItemSchema,
  createRentalOrderSchema,
  listItemsSchema,
  listOrdersSchema,
  returnItemSchema,
} from './schemas';

const router = Router();

router.get('/items', validateRequest(listItemsSchema, 'query'), listItems);
router.get('/items/stats', getInventoryStats);
router.get('/items/sizes/:category', getSizeAvailability);
router.get('/items/:id', getItem);
router.get('/orders', authenticate, validateRequest(listOrdersSchema, 'query'), listOrders);
router.get('/orders/:id', authenticate, getOrder);

router.post(
  '/items',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(createRentalItemSchema),
  createItem
);

router.put(
  '/items/:id',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(updateRentalItemSchema),
  updateItem
);

router.post(
  '/orders',
  authenticate,
  validateRequest(createRentalOrderSchema),
  createOrder
);

router.post(
  '/orders/:id/pickup',
  authenticate,
  authorize('admin', 'super_admin'),
  pickupOrder
);

router.post(
  '/orders/:id/return',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(returnItemSchema),
  returnOrder
);

export default router;
