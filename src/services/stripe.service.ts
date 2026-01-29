import Stripe from 'stripe';
import { config } from '../config';
import { BaseService } from './base.service';

export class StripeService extends BaseService {
  stripe = new Stripe(config.payment.stripe.secret);
  stripe2 = new Stripe(config.payment.stripe.secondary.secret);

  selectStripe = (useSecond: boolean = false) => {
    return useSecond ? this.stripe2 : this.stripe;
  }

  createSession = async (payload: any, useSecond: boolean = false) => {
    return this.selectStripe(useSecond).checkout.sessions.create(payload);
  };

  verifyEvent = async (eventId: string, useSecond: boolean = false) => {
    return this.selectStripe(useSecond).events.retrieve(eventId);
  };

  getPaymentIntent = async (payment_intent_id: string, useSecond: boolean = false) => {
    return this.selectStripe(useSecond).paymentIntents.retrieve(payment_intent_id);
  };

  getCharge = async (charge_id: string, useSecond: boolean = false) => {
    return this.selectStripe(useSecond).charges.retrieve(charge_id);
  };

  getCheckoutSessionByPaymentIntent = async (payment_intent: string, useSecond: boolean = false) => {
    return this.selectStripe(useSecond).checkout.sessions.list({ payment_intent }).then((checkouts) => checkouts.data[0]);
  };

  shouldUseSecondary = (appType: string) => {
    return config.payment.stripe.secondary.appTypes.includes(appType);
  }
}
