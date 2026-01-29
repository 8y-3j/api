import axios from 'axios';
import qs from 'qs';
import { config } from '../config';
import { BaseService } from './base.service';
import { CommonUtils } from '../utils/common.utils';
import { DeviceUtils } from '../utils/device.utils';
import { OrderUtils } from '../utils/order.utils';
import { IUserDoc } from '../types';

export class PayPalService extends BaseService {
  commonUtils = new CommonUtils();
  deviceUtils = new DeviceUtils();
  orderUtils = new OrderUtils();

  constructor() {
    super();
  }

  getAuthToken = async (suffix: string = '') => {
    const sandbox = this.getUrlPrefix();
    const url = `https://api${sandbox}.paypal.com/v1/oauth2/token`;
    const params = qs.stringify({ grant_type: 'client_credentials' });
    const keys =
      suffix === this.orderUtils.PAYPAL_KEY_SUFFIX_LG
        ? config.payment.paypal.lg
        : suffix === this.orderUtils.PAYPAL_KEY_SUFFIX_SECOND
          ? config.payment.paypal.second
          : config.payment.paypal;
    const basicToken = this.commonUtils.base64Encode(`${keys.client}:${keys.secret}`);
    return axios
      .post(url, params, {
        headers: {
          Authorization: `Basic ${basicToken}`,
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      })
      .then((res) => res.data.access_token);
  };

  createSession = async (payload: any, keySuffix = '') => {
    const token = await this.getAuthToken(keySuffix);
    const sandbox = this.getUrlPrefix();
    const url = `https://api${sandbox}.paypal.com/v2/checkout/orders`;
    return axios
      .post(url, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          'Content-Type': 'application/json',
        },
      })
      .then((res) => res.data)
      .then((res) => {
        if (res.hasOwnProperty('status') && res.status === 'CREATED') {
          const approve = this.extractLinkFromPayPalArray(res.links, 'approve');
          return {
            status: true,
            id: res.id,
            approve,
          };
        } else {
          return {
            status: false,
            message: 'PayPal Error!',
            // error: res,
          };
        }
      })
      .catch((error) => ({
        status: false,
        message: this.commonUtils.getErrorMessage(error),
        error: error.response.data,
      }));
  };

  capturePayment = async (token: string, orderId: string) => {
    const sandbox = this.getUrlPrefix();
    const url = `https://api${sandbox}.paypal.com/v2/checkout/orders/${orderId}/capture`;

    return axios
      .post(
        url,
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        }
      )
      .then((res) => res.data)
      .then((res) => {
        if (res.hasOwnProperty('status') && res.status === 'COMPLETED') {
          return {
            status: true,
            message: 'success',
            net_amount: res.purchase_units[0].payments.captures[0].seller_receivable_breakdown.net_amount.value,
            fee: res.purchase_units[0].payments.captures[0].seller_receivable_breakdown.paypal_fee.value,
            payer: res.payer,
          };
        } else if (res.hasOwnProperty('details')) {
          if ((res.details[0].issue = 'ORDER_ALREADY_CAPTURED')) {
            return {
              status: true,
              message: 'already captured!',
            };
          }
          return {
            status: false,
            message: res.datails[0].issue,
          };
        } else {
          return {
            status: false,
            message: 'error',
            details: res,
          };
        }
      })
      .catch((error) => ({ status: false, error: error.message }));
  };

  getWebhookById = async (webhookId: string, token: string) => {
    try {
      if (!token) throw new Error('Authentication token is invalid');
      const sandbox = this.getUrlPrefix();
      const url = `https://api${sandbox}.paypal.com/v1/notifications/webhooks-events/${webhookId}`;
      return axios
        .get(url, {
          headers: {
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
          },
        })
        .then((res) => res.data)
        .catch((error) => false);
    } catch (error) {
      return false;
    }
  };

  getUrlPrefix = () => {
    const mode = config.payment.paypal.mode;
    return mode === 'live' ? '' : '.sandbox';
  };

  getKeySuffix = (user: IUserDoc) => {
    // const appTypeForSecond = [
    //   this.deviceUtils.DT_ANDROID_TV_IB,
    //   this.deviceUtils.DT_FIRESTICK_IB,
    //   this.deviceUtils.DT_IOS,
    //   this.deviceUtils.DT_IOS_IB,
    //   this.deviceUtils.DT_TVOS_IB,
    //   this.deviceUtils.DT_WINDOWS,
    // ];
    // if (appTypeForSecond.includes(user.app_type)) {
    //   return this.orderUtils.PAYPAL_KEY_SUFFIX_SECOND;
    // }
    return this.orderUtils.PAYPAL_KEY_SUFFIX_DEFAULT;
  };

  extractLinkFromPayPalArray = (links: any[], rel: string): string => {
    return links.find((link) => link.rel === rel)?.href || '';
  };
}
