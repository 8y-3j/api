import express from 'express';
import { StripeService } from '../services/stripe.service';

const router = express.Router();
const service = new StripeService();

router.post('/payment-intent', async (req, res) => {
    const pi = await service.stripe.paymentIntents.retrieve(req.body.id);
    return res.json(pi);
});

router.post('/charge', async (req, res) => {
    const charge = await service.stripe.charges.retrieve(req.body.id);
    return res.json(charge);
});

export default router;