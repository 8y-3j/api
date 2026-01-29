import axios from 'axios';
import fs from 'fs';
import path from 'path';
import sendgrid from "@sendgrid/mail";
import { config } from '../config';
import { SettingService } from '../services';
import { IOrderDoc, IUserDoc } from '../types';
import { OrderUtils } from '../utils/order.utils';

sendgrid.setApiKey(config.sendgridKey);

export class EmailService {
  settingService = new SettingService();
  orderUtils = new OrderUtils();

  thanksToPurchase = async (user: IUserDoc, order: IOrderDoc) => {
    try {
      const siteType = config.siteType;
      // let html = fs.readFileSync(path.resolve(`public/emails/${siteType}/purchase-normal.html`)).toString();
      let html = fs.readFileSync(path.resolve(`public/emails/reseller.html`)).toString();
      const setting = await this.settingService.getGeneral();
      const payerName = this.orderUtils.getPayerName(order);
      const toEmail = order.payer.email_address;

      const links = {
        help: `${setting!.website}/contact-us`,
        support: `https://t.me/ninextream4k`,
      }

      html = html.replace('[First Name]', payerName)
        .replace(/\[APP_NAME\]/g, setting!.appName)
        .replace("[MAC_ADDRESS]", user.mac_address)
        .replace("[DEVICE_KEY]", user.password)
        .replace("[EXPIRE_DATE]", `${user.expire_date} UTC`)
        .replace("[HELP_CENTER]", links.help)
        .replace("[SUPPORT]", links.support);
      return html;
      console.log(`sent from ${setting!.supportEmail} to ${toEmail}`);
      const res = await sendgrid.send({
        to: toEmail,
        from: { email: setting!.supportEmail },
        subject: `Subscription Activated - Your ${setting!.appName} is Ready!`,
        text: "test email",
        html,
      });

      return res;
    } catch (error) {
      console.log('[error]', error);
      return false;
    }
  }
}