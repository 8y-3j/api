import { FilterQuery, LeanDocument, _AllowStringsForIds } from 'mongoose';
import { StatService } from './stat.service';
import { ADMIN_MANAGER, ADMIN_SUPER, PAYMENT_APPLE, PAYMENT_GOOGLE } from '../config';
import { OrderModel, UserModel } from '../models';
import { IAdminDoc, IOrderDoc, IUserDoc } from '../types';

type IAnalyzeParams = {
  site: string;
  tz: number;
  isPaid?: boolean;
};

type IAnalyzeResult = Array<{
  app: string;
  data: number[]
}>;

type IAnalyzeSum = Array<{
  app: string;
  data: number;
}>;

export class AnalyticsService extends StatService {
  appTypes = [
    this.deviceUtils.DT_ANDROID_MOBILE,
    this.deviceUtils.DT_ANDROID_TV,
    this.deviceUtils.DT_FIRESTICK,
    this.deviceUtils.DT_ZEASN_TV,
    this.deviceUtils.DT_ZEASN_AMAZON,
    this.deviceUtils.DT_ZEASN_MOBILE,

    this.deviceUtils.DT_SAMSUNG,
    this.deviceUtils.DT_LG,
    this.deviceUtils.DT_ZEASN,
    // this.deviceUtils.DT_VIDAA,

    this.deviceUtils.DT_WINDOWS,

    this.deviceUtils.DT_ROKU,

    this.deviceUtils.DT_IOS,
    this.deviceUtils.DT_TVOS,
  ]

  constructor() {
    super();
  }

  getAnalytics = async (admin: IAdminDoc, params: IAnalyzeParams) => {
    const downloads = await this.analyzeDevice(admin, params);
    const activations = await this.analyzeDevice(admin, { ...params, isPaid: true }, 'activated_at');
    const payTries = await this.analyzeOrder(admin, params);
    const payments = await this.analyzeOrder(admin, { ...params, isPaid: true });

    return {
      downloads,
      activations,
      payTries,
      payments,
    };
  }

  getAnalyticsSum = async (admin: IAdminDoc, params: IAnalyzeParams) => {
    const downloads = await this.analyzeDeviceSum(admin, params);
    const activations = await this.analyzeDeviceSum(admin, { ...params, isPaid: true });
    const payTries = await this.analyzeOrderSum(admin, params);
    const payments = await this.analyzeOrderSum(admin, { ...params, isPaid: true });

    return {
      downloads,
      activations,
      payTries,
      payments,
    };
  }

  analyzeDevice = async (admin: IAdminDoc, params: IAnalyzeParams, timeField: string = 'created_at'): Promise<IAnalyzeResult> => {
    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) return [];
    const { site, tz, isPaid } = params;
    const days = this.getLast7Days(tz);

    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IUserDoc>>>[] = [];
    if (site !== 'all') baseQueries.push({ site });
    if (isPaid !== undefined && isPaid === true) baseQueries.push({ is_paid: true });

    let appTypes = this.appTypes;
    if (admin.role === ADMIN_MANAGER) {
      appTypes = admin.platforms.split(',').filter(it => !!it.trim());
    }

    return Promise.all(appTypes.map(appType => {
      return Promise.all(Array(7).fill(null).map(async (_, i) => UserModel.countDocuments({
        $and: [
          { [timeField]: { $gte: days[i] } },
          { [timeField]: { $lte: days[i + 1] } },
          { app_type: appType },
          ...baseQueries
        ]
      }))).then((downloads) => ({
        app: appType,
        data: downloads,
      }))
    }))
  }

  analyzeOrder = async (admin: IAdminDoc, params: IAnalyzeParams): Promise<IAnalyzeResult> => {
    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) return [];
    const { site, tz, isPaid } = params;
    const days = this.getLast7Days(tz);

    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IOrderDoc>>>[] = [];
    if (site !== 'all') baseQueries.push({ site });
    if (isPaid !== undefined && isPaid === true) baseQueries.push({ verified: 2 });

    let appTypes = this.appTypes;
    if (admin.role === ADMIN_MANAGER) {
      appTypes = admin.platforms.split(',').filter(it => !!it.trim());
    }

    return Promise.all(appTypes.map(appType => {
      return Promise.all(Array(7).fill(null).map(async (_, i) => OrderModel.countDocuments({
        $and: [
          { created_at: { $gte: days[i] } },
          { created_at: { $lte: days[i + 1] } },
          { app_type: appType },
          ...baseQueries
        ]
      }))).then((downloads) => ({
        app: appType,
        data: downloads,
      }))
    }))
  }

  analyzeDeviceSum = async (admin: IAdminDoc, params: IAnalyzeParams): Promise<IAnalyzeSum> => {
    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) return [];
    const { site, tz, isPaid } = params;
    // const days = this.getLast7Days(tz);

    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IUserDoc>>>[] = [];
    if (site !== 'all') baseQueries.push({ site });
    if (isPaid !== undefined && isPaid === true) baseQueries.push({ is_paid: true });

    let appTypes = this.appTypes;
    if (admin.role === ADMIN_MANAGER) {
      appTypes = admin.platforms.split(',').filter(it => !!it.trim());
    }

    return Promise.all(appTypes.map(appType => {
      return UserModel.countDocuments({
        $and: [
          // { created_at: { $gte: days[0] } },
          // { created_at: { $lte: days[7] } },
          { app_type: appType },
          ...baseQueries
        ]
      }).then((downloads) => ({
        app: appType,
        data: downloads,
      }))
    }))
  }

  analyzeOrderSum = async (admin: IAdminDoc, params: IAnalyzeParams): Promise<IAnalyzeSum> => {
    if (admin.role !== ADMIN_SUPER && admin.role !== ADMIN_MANAGER) return [];
    const { site, tz, isPaid } = params;
    // const days = this.getLast7Days(tz);

    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IOrderDoc>>>[] = [];
    if (site !== 'all') baseQueries.push({ site });
    if (isPaid !== undefined && isPaid === true) baseQueries.push({ verified: 2 });

    let appTypes = this.appTypes;
    if (admin.role === ADMIN_MANAGER) {
      appTypes = admin.platforms.split(',').filter(it => !!it.trim());
    }

    return Promise.all(appTypes.map(appType => {
      return OrderModel.countDocuments({
        $and: [
          // { created_at: { $gte: days[0] } },
          // { created_at: { $lte: days[7] } },
          { app_type: appType },
          ...baseQueries
        ]
      }).then((downloads) => ({
        app: appType,
        data: downloads,
      }))
    }))
  }

  analyzeDistribution = async (admin: IAdminDoc, { tz, site }: IAnalyzeParams) => {
    const countries = await OrderModel.distinct("payer.address.country_code");
    const baseQueries: FilterQuery<_AllowStringsForIds<LeanDocument<IOrderDoc>>>[] = [];
    // remove apple pay, google pay
    baseQueries.push({ payment: { $ne: PAYMENT_APPLE } });
    baseQueries.push({ payment: { $ne: PAYMENT_GOOGLE } });
    if (site !== 'all') baseQueries.push({ site });

    if (admin.role === ADMIN_MANAGER) {
      baseQueries.push({ app_type: { $in: admin.platforms.split(',') } })
    }

    return Promise.all(countries.filter(it => !!it).map(countryCode => OrderModel.countDocuments({ $and: [{ "payer.address.country_code": countryCode }, ...baseQueries] })
      .then((num) => ({ country: countryCode.toLowerCase(), value: num }))
    ));
  }
}

export const analyticsService = new StatService();
