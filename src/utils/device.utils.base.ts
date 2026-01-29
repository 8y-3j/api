import { IUserDoc } from '../types';

const APP_SPEC = {
  roku: {
    prefix: 'charles2Roku',
    suffix: 'ramos4sticks',
    version: '1.17.0',
  },
  apple: {
    prefix: 'Su6n59iO8S',
    suffix: 'Pooh4Apple',
    version: '1.8',
  },
  windows: {
    prefix: 'OniWindows128',
    suffix: 'Flutter4Angel',
    version: '1.6.0.0',
  },
  samsung: {
    prefix: 'L1GWa1ng8',
    suffix: 'Samsung4U',
    version: '',
  },
  lg: {
    prefix: 'L1GWa1ng8',
    suffix: 'Samsung4U',
    version: '1.3.1',
  },
  android: {
    prefix: 'jI9NanD1ro8id',
    suffix: 'Gold4Ibo1pRo0',
    version: '3.9',
  },
}

export class DeviceUtilsBase {
  DT_SAMSUNG = 'samsung';
  DT_LG = 'lgos';
  DT_ANDROID_MOBILE = 'mobile';
  DT_ANDROID_TV = 'tv';
  DT_FIRESTICK = 'amazon';
  DT_ZEASN_TV = 'tv_zeasn';
  DT_ZEASN_MOBILE = 'mobile_zeasn';
  DT_ZEASN_AMAZON = 'amazon_zeasn';
  DT_ROKU = 'roku';
  DT_IOS = 'iOS';
  DT_TVOS = 'tvOS';
  DT_MacOS = 'macOS';
  DT_WINDOWS = 'Windows';
  DT_ZEASN = 'zeasn';
  DT_VIDAA = 'vidaa';

  SITE_9X = '9x4k';
  SITE_ytv = 'ytv4k';

  getIdentifiersForHeaderCheck = (appType: string, version: string) => {
    if (
      appType === this.DT_SAMSUNG ||
      appType === this.DT_ZEASN ||
      appType === this.DT_VIDAA) {
      return true;
    } else if (appType === this.DT_WINDOWS) {
      const baseVersion = APP_SPEC.windows.version;
      if (baseVersion >= version) return true;
      return APP_SPEC.windows
    } else if (appType === this.DT_LG) {
      if (version <= APP_SPEC.lg.version) return true;
      return APP_SPEC.lg;
    } else if (
      appType === this.DT_ANDROID_TV ||
      appType === this.DT_ANDROID_MOBILE
    ) {
      const baseVersion = APP_SPEC.android.version;
      if (version <= baseVersion) return true;
      return APP_SPEC.android;
    } else if (
      appType === this.DT_IOS ||
      appType === this.DT_TVOS
    ) {
      const baseVersion = APP_SPEC.apple.version;
      if (version <= baseVersion) return true;
      return APP_SPEC.apple;
    } else if (appType === this.DT_ROKU) {
      if (version <= APP_SPEC.roku.version) return true;
      return APP_SPEC.roku;
    } else {
      return true;
    }
  }

  isRokuApp = (user: IUserDoc) => {
    return ['roku'].includes(user.app_type);
  };

  isAndroidApp = (app_type: string) => {
    return app_type === this.DT_ANDROID_TV ||
      app_type === this.DT_ANDROID_MOBILE
  }

  isAmazon = (app_type: string) => app_type === this.DT_FIRESTICK;

  isAppleApp = (app_type: string) => {
    return [
      this.DT_IOS,
      this.DT_TVOS,
      this.DT_MacOS,
    ].includes(app_type);
  }

  isZeasnApp = (app_type: string) => {
    return [
      this.DT_ZEASN_TV,
      this.DT_ZEASN_MOBILE,
      this.DT_ZEASN_AMAZON,
      this.DT_ZEASN,
    ].includes(app_type);
  }
}
