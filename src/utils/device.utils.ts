import { ISiteConfig, IUserDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';
import { DeviceUtilsBase } from './device.utils.base';

export class DeviceUtils extends DeviceUtilsBase {
  commonUtils = new CommonUtils();

  getDeviceType = (user: IUserDoc) => {
    const { app_type } = user;
    let device_type = app_type;
    if (this.isRokuApp(user)) {
      device_type = this.DT_ROKU;
    } else if (user.app_type === this.DT_FIRESTICK) {
      device_type = this.DT_FIRESTICK;
    } else if (app_type === this.DT_SAMSUNG) {
      device_type = this.DT_SAMSUNG;
    } else if (app_type === this.DT_LG) {
      device_type = this.DT_LG;
    }
    return device_type;
  };

  getCustomExpiration = (user: IUserDoc, setting: ISiteConfig) => {
    const expire_date = user.expire_date.substring(0, 10);
    let isCoolTrial = false;

    if (user.is_paid) {
      return { expiration: expire_date, isCoolTrial };
    }

    const device_type = this.getDeviceType(user);

    let expiration = expire_date;
    const coolTrial = this.commonUtils.formatOffsetTime(30 * 86400, 'Y-m-d');
    switch (device_type) {
      case this.DT_LG:
        isCoolTrial = !setting.lg.isMsx && setting.lg.version < user.version;
        break;
      case this.DT_SAMSUNG:
        isCoolTrial = setting.samsung.version < user.version;
        break;
      case this.DT_ZEASN:
        isCoolTrial = setting.zeasn.version < user.version
        break;
      case this.DT_ROKU:
        isCoolTrial = setting.roku.version < user.version;
        break;
      case this.DT_FIRESTICK:
        isCoolTrial = setting.amazon.version < user.version;
        break;
      default:
        isCoolTrial = false;
    }

    expiration = isCoolTrial ? coolTrial : expire_date;
    return { expiration, isCoolTrial };
  };
}
