import { Request } from 'express';

export class CommonUtils {
  availableChars = () => {
    return 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ1234567890';
  };

  getRandomNumber = (from: number = 0, to: number = 1) => {
    return Math.floor(Math.random() * (to - from) + from);
  };

  getRandomString = (length: number, ALLOWED_CHARACTERS?: string) => {
    if (!ALLOWED_CHARACTERS) {
      ALLOWED_CHARACTERS = this.availableChars();
    }
    let str = '';

    for (let i = 0; i < length; i++) {
      const pos = this.getRandomNumber(0, ALLOWED_CHARACTERS.length - 1);
      str += ALLOWED_CHARACTERS[pos];
    }
    return str;
  };

  base64Encode = (src: string) => {
    return Buffer.from(src).toString('base64');
  };

  base64Decode = (src: string) => {
    try {
      return Buffer.from(src, 'base64').toString();
    } catch (e) {
      return '';
    }
  };

  asBoolean = (val: any) => {
    if (typeof val === 'string') {
      if (val === 'true' || val === '1') return true;
      // else return !!val;
      else return false;
    }
    return !!val;
  };

  asTimestamp = (ms: number) => {
    return Math.floor(ms / 1000);
  };

  formatTime = (format: string = 'Y-m-d H:i:s', dt?: Date) => {
    if (!dt) {
      dt = new Date();
    }
    const year = dt.getUTCFullYear().toString();
    const month = (dt.getUTCMonth() + 1).toString().padStart(2, '0');
    const day = dt.getUTCDate().toString().padStart(2, '0');
    const hours = dt.getUTCHours().toString().padStart(2, '0');
    const minutes = dt.getUTCMinutes().toString().padStart(2, '0');
    const seconds = dt.getUTCSeconds().toString().padStart(2, '0');

    return format
      .replace('Y', year)
      .replace('m', month)
      .replace('d', day)
      .replace('H', hours)
      .replace('i', minutes)
      .replace('s', seconds);
  };

  /**
   * @param {number} offset - offset in seconds
   */
  formatOffsetTime = (offset: number, format: string = 'Y-m-d H:i:s', dt?: Date) => {
    if (!dt) {
      dt = new Date();
    }
    dt = new Date(dt.getTime() + offset * 1000);
    return this.formatTime(format, dt);
  };

  getErrorMessage = (error: any, defaultMessage?: string) => {
    let message = 'unknown error';

    if (defaultMessage) {
      message = defaultMessage;
    }

    if (error instanceof Error) {
      message = error.message;
    }
    return message;
  };

  getTimestamp = (dt?: Date) => {
    if (!dt) {
      dt = new Date();
    }
    const time = dt.getTime();
    return Math.floor(time / 1000);
  };

  stringToTimestamp = (val: string, defaultValue?: number) => {
    try {
      let dt = new Date();
      if (!!val) {
        dt = new Date(val);
      }
      return this.getTimestamp(dt);
    } catch (error) {
      if (defaultValue) return defaultValue;
      return this.getTimestamp(new Date());
    }
  };

  getRequestOrigin = (req: Request) => {
    return req.get('origin');
  };
}
