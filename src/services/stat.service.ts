import { FilterQuery, LeanDocument, _AllowStringsForIds } from 'mongoose';
import { BaseService } from './base.service';
import { ADMIN_MANAGER, ADMIN_RESELLER, ADMIN_SUPER, DISPUTE_TYPE, PAYMENT_APPLE } from '../config';
import { OrderModel, UserModel } from '../models';
import { IAdminDoc, IOrderDoc, IUserDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';
import { DeviceUtils } from '../utils/device.utils';

export class StatService extends BaseService {
  commonUtils = new CommonUtils();
  deviceUtils = new DeviceUtils();

  constructor() {
    super();
  }

  getDashboardData = async (admin: IAdminDoc, tz: number = 0, site: string = 'all') => {
    const data: any = {};
    try {
      data['users'] = {
        total: await this.getTotalUsers(admin, site),
        activated: await this.getTotalActivatedUsers(admin, site),
      };
      data['orders'] = {
        total: await this.getTotalOrders(admin, site),
        completed: await this.getTotalCompletedOrders(admin, site),
      };
      data['weekly'] = {
        registration: await this.lastWeekRegistration(admin, tz, site),
        orders: await this.lastWeekOrders(admin, tz, site),
      };
      return data;
    } catch (error) {
      console.log('[Warning] Libraries/Stats/getDashboardData:', this.commonUtils.getErrorMessage(error));
      return data;
    }
  };

  getTotalUsers = async (admin: IAdminDoc, site: string = 'all') => {
    const query: any = {
      $and: [{ created_at: { $ne: null } }],
    };

    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) {
      query.$and.push({ admin: admin._id.toString() });
    }
    if (admin.role === ADMIN_MANAGER) {
      const platforms = admin.platforms.split(',');
      query.$and.push({ app_type: { $in: platforms } });
    }
    if (site !== 'all') query.$and.push({ site });

    return UserModel.countDocuments(query);
  };

  getTotalActivatedUsers = async (admin: IAdminDoc, site: string = 'all') => {
    const query: any = { $and: [{ is_paid: true }] };
    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) {
      query.$and.push({ admin: admin._id.toString() });
    }
    if (admin.role === ADMIN_MANAGER) {
      const platforms = admin.platforms.split(',');
      query.$and.push({ app_type: { $in: platforms } });
    }
    if (site !== 'all') query.$and.push({ site });
    return UserModel.countDocuments(query);
  };

  getTotalOrders = async (admin: IAdminDoc, site: string = 'all') => {
    if (admin.role === ADMIN_RESELLER) return 0;
    const query: any = { $and: [{ payment: { $ne: PAYMENT_APPLE } }] };
    if (admin.role === ADMIN_MANAGER) {
      const platforms = admin.platforms.split(',');
      query.$and.push({ app_type: { $in: platforms } });
    }
    if (site !== 'all') query.$and.push({ site });
    return OrderModel.countDocuments(query);
  };

  getTotalCompletedOrders = async (admin: IAdminDoc, site: string = 'all') => {
    if (admin.role === ADMIN_RESELLER) return 0;
    const query: any = { $and: [{ verified: { $gte: 1 } }, { payment: { $ne: PAYMENT_APPLE } }] };
    if (admin.role === ADMIN_MANAGER) {
      const platforms = admin.platforms.split(',');
      query.$and.push({ app_type: { $in: platforms } });
    }
    if (site !== 'all') query.$and.push({ site });
    return OrderModel.countDocuments(query);
  };

  lastWeekRegistration = async (admin: IAdminDoc, tz: number, site: string = 'all') => {
    if (admin.role === ADMIN_RESELLER) return [];
    const days = this.getLast7Days(tz);

    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IUserDoc>>>[] = [];
    if (admin.role === ADMIN_MANAGER) {
      const platforms = admin.platforms.split(',');
      baseQueries.push({ app_type: { $in: platforms } });
    }
    if (site !== 'all') baseQueries.push({ site });

    return Promise.all(
      Array(7)
        .fill(null)
        .map(async (_, i) => {
          return Promise.all([
            UserModel.countDocuments({
              $and: [{ created_at: { $gte: days[i] } }, { created_at: { $lte: days[i + 1] } }, ...baseQueries],
            }),
            UserModel.countDocuments({
              $and: [
                { activated_at: { $gte: days[i] } },
                { activated_at: { $lte: days[i + 1] } },
                { is_paid: true },
                ...baseQueries,
              ],
            }),
          ]);
        })
    ).then((dayStats) => {
      const total = dayStats.map((it) => it[0]);
      const activated = dayStats.map((it) => it[1]);
      return { total, activated };
    });
  };

  lastWeekOrders = async (admin: IAdminDoc, tz: number, site: string = 'all') => {
    if (admin.role === ADMIN_RESELLER) return [];
    const days = this.getLast7Days(tz);
    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IOrderDoc>>>[] = [{ payment: { $ne: PAYMENT_APPLE } }];
    if (admin.role === ADMIN_MANAGER) {
      baseQueries.push({ app_type: { $in: (admin.platforms || '').split(',') } });
    }
    if (site !== 'all') baseQueries.push({ site });

    return Promise.all(
      Array(7)
        .fill(null)
        .map((_, i) => {
          return Promise.all([
            OrderModel.countDocuments({
              $and: [...baseQueries, { created_at: { $gte: days[i] } }, { created_at: { $lte: days[i + 1] } }],
            }),
            OrderModel.countDocuments({
              $and: [
                ...baseQueries,
                { created_at: { $gte: days[i] } },
                { created_at: { $lte: days[i + 1] } },
                { verified: 2 },
              ],
            }),
          ]);
        })
    ).then((dayStats) => {
      const total = dayStats.map((it) => it[0]);
      const completed = dayStats.map((it) => it[1]);
      return { total, completed };
    });
  };

  getLast7Days = (tz: number) => {
    const lastWeek = [];

    let dt = new Date();
    // console.log('[UTC]', dt.toUTCString());
    dt.setUTCMinutes(dt.getUTCMinutes() - tz); // UTC -> client time
    const month = dt.getUTCMonth();
    const date = dt.getUTCDate();
    // console.log('[date]', date, dt.getUTCMinutes());
    // console.log('[UTC]', dt.toUTCString());
    dt.setUTCHours(24, 0, 0);
    dt.setMonth(month);
    dt.setDate(date);
    dt.setUTCMinutes(dt.getUTCMinutes() + tz); // UTC -> client time
    dt.setUTCHours(dt.getUTCHours() + 24); // start from tomorrow

    for (let i = -1; i < 7; i++) {
      lastWeek.push(this.commonUtils.formatTime('Y-m-d H:00:00', dt));
      dt.setUTCHours(dt.getUTCHours() - 24);
    }
    return lastWeek.reverse();
  };

  getTotalPayments = async (dateFrom: string, dateTo: string, app_type: string, paymentType = 'all') => {
    try {
      const query: any = {
        $and: [
          { payment: { $ne: PAYMENT_APPLE } },
          { created_at: { $gte: dateFrom } },
          { created_at: { $lte: dateTo } },
          { verified: 2 },
        ],
      };
      if (app_type !== 'all') query.$and.push({ app_type });
      if (paymentType !== 'all') query.$and.push({ payment: paymentType });
      return OrderModel.countDocuments(query);
    } catch (error) {
      return 0;
    }
  };

  countDisputes = async (dateFrom: string, dateTo: string, app_type: string, paymentType = 'all', disputeType = 0) => {
    try {
      const query: any = {
        $and: [
          { disputed_at: { $gte: dateFrom } },
          { disputed_at: { $lte: dateTo } },
          { is_disputed: true },
        ]
      };
      if (app_type !== 'all') query.$and.push({ app_type });
      if (paymentType !== 'all') query.$and.push({ payment: paymentType });
      if (disputeType !== DISPUTE_TYPE.ALL) query.$and.push({ dispute_same_month: disputeType === DISPUTE_TYPE.IN_SAME_MONTH });
      return OrderModel.countDocuments(query);
    } catch (error) {
      return 0;
    }
  }
}

export const statService = new StatService();
