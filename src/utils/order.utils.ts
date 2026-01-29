import md5 from 'md5';
import { CommonUtils } from './common.utils';
import { IOrderDoc } from '../types';
import { PAYMENT_PAYPAL, PAYMENT_STRIPE } from '../config';

export class OrderUtils extends CommonUtils {
  PAYPAL_KEY_SUFFIX_DEFAULT = '';
  PAYPAL_KEY_SUFFIX_LG = 'LG';
  PAYPAL_KEY_SUFFIX_SECOND = 'SECOND';

  getOrderToken = (user_id: string, checkoutId: string, amount: number) => {
    const CHARS = this.availableChars();
    amount *= 100;
    const pos = amount % CHARS.length;
    const key = CHARS[pos];
    return md5(`${user_id}${checkoutId}${key}`);
  };

  pickPayPalLink = (links: Array<any>, type: string) => {
    const link = links.find((lnk) => lnk.rel === type);
    return link.href;
  };

  getPayerName = (order: IOrderDoc) => {
    if (order.verified !== 2) return "";
    if (order.payment === PAYMENT_STRIPE) return order.payer?.name || "";
    if (order.payment === PAYMENT_PAYPAL) return `${order.payer?.name.given_name} ${order.payer?.name.surname}`
    return "";
  }
}
