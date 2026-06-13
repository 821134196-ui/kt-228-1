import { Router } from 'express';
import {
  createProduct,
  updateProduct,
  getProduct,
  listProducts,
  getRemainingQuota,
  purchaseTickets,
  confirmPayment,
  redeemTicket,
  getTicketRedemptions,
  refundTicket,
  getTicket,
  listTickets,
} from './ticket.controller';
import { authenticate, authorize, validateRequest } from '@shared';
import {
  createTicketProductSchema,
  updateTicketProductSchema,
  purchaseTicketSchema,
  redeemTicketSchema,
  refundTicketSchema,
  listTicketsSchema,
  listProductsSchema,
} from './schemas';

const router = Router();

router.get(
  '/products',
  validateRequest(listProductsSchema, 'query'),
  listProducts
);

router.get('/products/:id', getProduct);

router.get('/products/:productId/quota/:date', getRemainingQuota);

router.get(
  '/',
  authenticate,
  validateRequest(listTicketsSchema, 'query'),
  listTickets
);

router.get('/:id', authenticate, getTicket);

router.get('/:id/redemptions', authenticate, getTicketRedemptions);

router.post(
  '/products',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(createTicketProductSchema),
  createProduct
);

router.put(
  '/products/:id',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(updateTicketProductSchema),
  updateProduct
);

router.post(
  '/purchase',
  authenticate,
  validateRequest(purchaseTicketSchema),
  purchaseTickets
);

router.post(
  '/confirm/:orderNo',
  authenticate,
  confirmPayment
);

router.post(
  '/redeem',
  authenticate,
  authorize('admin', 'super_admin'),
  validateRequest(redeemTicketSchema),
  redeemTicket
);

router.post(
  '/:id/refund',
  authenticate,
  validateRequest(refundTicketSchema),
  refundTicket
);

export default router;
