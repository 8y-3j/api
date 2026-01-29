import { UserModel } from '../models';
import { IUserDoc } from '../types';
import { BaseService } from './base.service';
import { CommonUtils } from '../utils/common.utils';

export class UserService extends BaseService {
  commonUtils = new CommonUtils();

  constructor() {
    super();
    this.setModel(UserModel);
  }

  generateMacAddress = () => {
    return 'XX:XX:XX:XX:XX:XX'.replace(/X/g, function () {
      return '0123456789abcdef'.charAt(Math.floor(Math.random() * 16));
    });
  };

  getNewMacAddress = async (): Promise<string> => {
    const mac = this.generateMacAddress();
    const user = await this.getByMacAddress(mac);
    if (!!user) return this.getNewMacAddress();
    return mac;
  };

  getByMacAddress = (mac_address: string): Promise<IUserDoc> | undefined => {
    return this.model?.findOne({ mac_address }) as any;
  };

  getByDeviceId = (device_id: string): Promise<IUserDoc> => {
    return this.model?.findOne({ device_id }) as any;
  };

  getByDeviceMac = (device_mac: string): Promise<IUserDoc> => {
    return this.model?.findOne({ device_mac }) as any;
  };

  getByDeviceMacWin11 = (device_mac_win11: string): Promise<IUserDoc> => {
    return this.model?.findOne({ device_mac_win11 }) as any;
  }

  deactivate = (user: IUserDoc) => {
    const currentTime = this.commonUtils.formatTime();
    user.expire_date = currentTime;
    user.is_paid = false;
    user.admin = "1";
    user.note = (user.note || "") + "reverted by Admin on 12/16,2024";
    user.updated_at = currentTime;
    return user.save();
  }

  asSQLFormat = (user: IUserDoc) => {
    return { ...user.toJSON(), is_paid: user.is_paid ? '1' : '0' };
  };
}
