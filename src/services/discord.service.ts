import axios from 'axios';
import { BaseService } from './base.service';

export class DiscordService extends BaseService {
  paypalWebhook =
    'https://discord.com/api/webhooks/1057761773320683531/ohWnPJWMITLYaC9vaDwpIadLtCsVVZNTRyPr5P3cRs5RjyrIUA48RIndfiJWOOiAB1nv';

  capturedPayPalOrder = async (data: any) => {
    const env = process.env.NODE_ENV;
    const payload = {
      username: 'Order',
      content: `New PayPal order captured(${env})`,
      embeds: [
        {
          color: 51678,
          fields: [
            {
              name: 'Order ID',
              value: data.orderId,
              inline: true,
            },
            {
              name: 'Mac Address',
              value: data.macAddress,
              inline: true,
            },
            {
              name: 'Expiration',
              value: data.expireDate.substring(0, 10),
              inline: true,
            },
            {
              name: 'Payment ID',
              value: data.paymentId,
              inline: true,
            },
            {
              name: 'Net Amount',
              value: data.netAmount || 0,
              inline: true,
            },
            {
              name: 'Fee',
              value: data.fee || 0,
              inline: true,
            },
            {
              name: 'PayPal Account',
              value: data.prefix,
              inline: true,
            },
          ],
        },
      ],
    };

    return axios
      .post(this.paypalWebhook, payload, {
        headers: {
          'Content-Type': 'application/json',
        },
      })
      .then((res) => res.data);
  };
}
