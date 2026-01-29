import { BaseService } from './base.service';
import { config } from '../config';
import { SettingModel } from '../models';
import { ISiteConfig } from '../types';

export class SettingService extends BaseService {
  constructor() {
    super();
    this.setModel(SettingModel);
  }

  create = (key: string, value: string) => {
    const item = new SettingModel({
      key,
      value,
    });
    return item.save();
  };

  update = async (key: string, value: string) => {
    const item = await this.model?.findOne({ key });
    if (item) {
      item.value = value;
      return item.save();
    }
  };

  getByKey = (key: string) => {
    return this.model?.findOne({ key });
  };

  getAppPrice = () => {
    return this.model?.findOne({ key: 'activation_price' }).then((res) => res.value);
  };

  getGeneral = async () => {
    return this.model?.findOne({ key: config.siteType }).then(res => res.value as ISiteConfig)
  }

  getTMDBKey = async () => {
    return this.model?.findOne({ key: 'tmdb_key' }).then((res) => res.value);
  }

  getDemoUrl = () => {
    return this.model?.findOne({ key: 'demo_url' }).then((res) => res.value);
  };

  getAllAsArray = async () => {
    const rows = await this.model?.find();
    const data: any = {};
    rows!.forEach((row) => {
      data[row.key] = row.value;
    });
    return data;
  };
}

export const settingService = new SettingService();
