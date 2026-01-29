import { Request, Response, NextFunction } from 'express';
import { SecurityUtils } from '../utils/security.utils';
import { CDN_DOMAIN } from '../config/constants';

const securityUtils = new SecurityUtils();

export const CDNRequired = async (req: Request, res: Response, next: NextFunction) => {
  next();
  // try {
  //   const amICdn = req.get('host')!.includes(CDN_DOMAIN);
  //   if (amICdn) {
  //     // console.log('[DEBUG] I am CDN', req.originalUrl);
  //     next();
  //   } else {
  //     // console.log('[DEBUG] redirecting to CDN host...');
  //     return res.redirect(`https://${CDN_DOMAIN}${req.originalUrl}`);
  //   }
  // } catch (error) {
  //   return res.status(400).json({
  //     status: false,
  //     message: securityUtils.getErrorMessage(error),
  //   });
  // }
};
