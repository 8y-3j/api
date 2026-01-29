import { Request } from 'express';
import axios from 'axios';
import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import { sha3, sha512 } from "hash-wasm";
import { config } from '../config';
import { IAdminDoc, IUserDoc } from '../types';
import { CommonUtils } from './common.utils';
import { DeviceUtilsBase } from './device.utils.base';

const PREFIX = "iBo";
const SUFFIX = "PrO";
const delta = 15; // 0: vu, 15: 9x4k

export class SecurityUtils extends CommonUtils {
  device = new DeviceUtilsBase();

  encode = (src: object) => {
    const CHARS = this.availableChars();
    const base64 = this.base64Encode(JSON.stringify(src));

    const pos = this.getRandomNumber(2, Math.min(43, base64.length));
    const length = this.getRandomNumber(0, CHARS.length);

    const char1 = CHARS[pos + delta];
    const char2 = CHARS[length];

    return base64.substring(0, pos) + this.getRandomString(length) + base64.substring(pos) + char1 + char2;
  };

  decode = (encoded: string) => {
    try {
      const CHARS = this.availableChars();
      const LEN = encoded.length;
      const pos = CHARS.indexOf(encoded[LEN - 2]) - delta;
      const length = CHARS.indexOf(encoded[LEN - 1]);
      const raw = encoded.substring(0, LEN - 2);

      const part1 = raw.substring(0, pos);
      const part2 = raw.substring(pos + length);
      if (!part1 || !part2) return false;
      return JSON.parse(this.base64Decode(part1 + part2));
    } catch (error) {
      return false;
    }
  };

  getDeviceKey = () => {
    return this.getRandomString(6, '0123456789');
  };

  getUserJWT = (user: IUserDoc) => {
    const tokenData = {
      iss: config.jwtIssuer,
      aud: user.mac_address,
      iat: this.getTimestamp(),
      exp: this.getTimestamp() + 10 * 24 * 3600, // 10 days.
      act: user.is_paid,
      exp2: this.getTimestamp(new Date(user.expire_date)),
      sec: this.encryptDeviceKey(user.password),
    };
    return jwt.sign(tokenData, config.jwtPrivateKey!);
  };

  getAdminJWT = async (admin: IAdminDoc) => {
    const tokenData = {
      iss: config.jwtIssuer,
      aud: admin.username,
      iat: Date.now(),
      exp: Date.now() + 100 * 86400,
      act: admin.active,
      role: admin.role,
      sec: await this.getAdminJWTSec(admin),
    };
    return jwt.sign(tokenData, config.jwtPrivateKey!);
  };

  getAdminJWTSec = async (admin: IAdminDoc) => {
    return sha3(admin.password.substring(0, Math.min(15, admin.password.length)));
  }

  getAdminRefreshToken = (admin: IAdminDoc) => {
    const data = {
      iss: config.jwtIssuer,
      aud: admin.username,
      exp: Date.now() + 15 * 86400,
    };
    return jwt.sign(data, config.jwtPrivateKey!);
  };

  parseJWT = (token: string) => {
    try {
      return jwt.verify(token, config.jwtPrivateKey!);
    } catch (error) {
      return false;
    }
  };

  encryptPassword = (password: string) => {
    const saltRounds = 10;
    return new Promise((resolve, reject) => {
      bcrypt.hash(password, saltRounds, (error, hash) => {
        if (error) reject(error);
        resolve(hash);
      });
    });
  };

  verifyPassword = (hash: string, password: string) => {
    hash = hash.replace(/^\$2y(.+)$/i, '$2a$1');
    return new Promise((resolve, reject) => {
      bcrypt.compare(password, hash, (error, result) => {
        if (error) reject(error);
        resolve(result);
      });
    });
  };

  encryptDeviceKey = (deviceKey: string) => {
    const seed = Math.floor(Math.random() * 10);
    let encrypted = '';
    for (let i = 0; i < 6; i++) {
      const src = deviceKey.charAt(i);
      const nSrc = parseInt(src, 10);
      const nDest = (Math.pow(i + seed, 2) + nSrc) % 10;
      encrypted += nDest.toString();
    }

    return seed.toString() + encrypted;
  };

  decryptDeviceKey = (encrypted: string) => {
    if (encrypted.length !== 7) throw new Error('Invalid request!');
    const seed = parseInt(encrypted[0], 10);
    let decrypted = '';
    for (let i = 0; i < 6; i++) {
      const enc = parseInt(encrypted[1 + i]);
      let dec = (((enc - Math.pow(i + seed, 2)) % 10) + 10) % 10;
      decrypted += dec.toString();
    }
    return decrypted;
  };

  private addSymbol = (token: string, prefix = '', suffix = '') => {
    if (!prefix) prefix = PREFIX;
    if (!suffix) suffix = SUFFIX;

    if (token.length >= 6) {
      return (
        token.substring(0, 3) +
        prefix +
        token.substring(3, token.length - 3) +
        suffix +
        token.substring(token.length - 3, token.length)
      );
    } else if (token.length >= 3) {
      return token.substring(0, 3) + prefix + token.substring(3);
    } else {
      return token + suffix;
    }
  };

  private removeSymbol = (token: string, prefix = '', suffix = '') => {
    if (!prefix) prefix = PREFIX;
    if (!suffix) suffix = SUFFIX;
    try {
      if (token.length < prefix.length + 3) {
        if (token.substring(token.length - suffix.length) !== suffix)
          throw new Error("Invalid token!");
        return token.substring(0, token.length - suffix.length);
      } else if (token.length >= prefix.length + 3 && token.length < prefix.length + 6) {
        if (token.substring(3, 3 + prefix.length) !== prefix)
          throw new Error("Invalid token!");
        return token.substring(0, 3) + token.substring(3 + prefix.length);
      } else {
        if (token.substring(3, 3 + prefix.length) !== prefix)
          throw new Error("Invalid token!");
        if (
          token.substring(token.length - 3 - suffix.length, token.length - 3) !==
          suffix
        )
          throw new Error("Invalid token!");
        return (
          token.substring(0, 3) +
          token.substring(3 + prefix.length, token.length - 3 - suffix.length) +
          token.substring(token.length - 3)
        );
      }
    } catch (e) {
      throw new Error("Invalid token!");
    }
  };

  /**
   * @used for encrypting auth/recaptcha tokens
   */
  encryptToken = (token: string, prefix = '', suffix = '') => {
    if (!prefix) prefix = PREFIX;
    if (!suffix) suffix = SUFFIX;
    return this.addSymbol(this.base64Encode(this.addSymbol(token, prefix, suffix)), prefix, suffix);
  };

  /**
   * @used for decrypting auth/recaptcha tokens
   */
  decryptToken = (token: string, prefix = '', suffix = '') => {
    return this.removeSymbol(this.base64Decode(this.removeSymbol(token, prefix, suffix)), prefix, suffix);
  };

  getReCaptchaKey = (req: Request) => {
    const gcToken = req.headers['x-gc-token'] || '';
    return Array.isArray(gcToken) ? gcToken[0] : gcToken;
  }

  getHeaderValue = (req: Request, key: string) => {
    const value = req.headers[key] || '';
    return Array.isArray(value) ? value[0] : value;
  }

  validateXHash = async (req: Request, headerKey: string, origin: string) => {
    try {
      const timeMargin = 30; // seconds
      const xHash = this.getHeaderValue(req, headerKey);
      const parse1 = this.decryptToken(xHash);
      const timestamp = parseInt(parse1.substring(parse1.length - 13, parse1.length), 10); // 13 is the length of a timestamp
      const hash = parse1.substring(0, parse1.length - 13);

      // check timestamp
      const currentTs = new Date().getTime();
      if (currentTs - timestamp > timeMargin * 1000) {
        throw new Error("Timestamp doesn't match");
      }

      // generate hash
      const encStr = this.encryptToken(origin + timestamp.toString());
      const hashOrigin = await sha3(encStr.normalize());
      return hash === hashOrigin;
    } catch (e) {
      return false;
    }
  }

  validateXHashApp = async (req: Request, headerKey: string, origin: string, appType: string, version: string) => {
    try {
      const timeMargin = 30; // seconds
      const xHash = this.getHeaderValue(req, headerKey);
      // check app type and pass/unpass
      // get valid prefix & suffix
      const fixes = this.device.getIdentifiersForHeaderCheck(appType, version);
      if (fixes === true) return true;
      const prefix = fixes.prefix;
      const suffix = fixes.suffix;

      const parse1 = this.decryptToken(xHash, prefix, suffix);
      const timestamp = parseInt(parse1.substring(parse1.length - 13, parse1.length), 10); // 13 is the length of a timestamp
      const hash = parse1.substring(0, parse1.length - 13);

      // check timestamp
      const currentTs = new Date().getTime();
      if (currentTs - timestamp > timeMargin * 1000) {
        throw new Error("Timestamp doesn't match");
      }

      // generate hash
      const encStr = this.encryptToken(origin + timestamp.toString(), prefix, suffix);
      let hashOrigin = '';
      if (
        appType === this.device.DT_WINDOWS ||
        appType === this.device.DT_ANDROID_TV ||
        appType === this.device.DT_ANDROID_MOBILE ||
        appType === this.device.DT_FIRESTICK ||
        this.device.isRokuApp({ app_type: appType } as any)
      ) { // windows, android, roku
        hashOrigin = await sha512(encStr.normalize());
      } else {
        hashOrigin = await sha3(encStr.normalize(), 512);
      }
      return hash === hashOrigin;
    } catch (e) {
      return false;
    }
  }

  validateReCaptchaToken = async (token: string) => {
    try {
      if (!token) throw new Error("Invalid reCaptcha token submitted!");
      const response = await axios.post(`https://www.google.com/recaptcha/api/siteverify?secret=${config.recaptchaKey}&response=${token}`);
      if (response.data.success) {
        return true;
      } else {
        return false;
      }
    } catch (e: any) {
      return false;
    }
  }

  getIpAddress = (req: Request) => {
    return (this.getHeaderValue(req, 'x-forwarded-for') || req.connection.remoteAddress || '').split(',')[0].trim();
  }
}
