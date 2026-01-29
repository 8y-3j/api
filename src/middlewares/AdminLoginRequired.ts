import { Request, Response, NextFunction } from 'express';
import { AdminService } from '../services/admin.service';
import { SecurityUtils } from '../utils/security.utils';

const securityUtils = new SecurityUtils();
const adminService = new AdminService();

export const AdminLoginRequired = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jwtToken = (req.headers.authorization || '').split(' ')[1] || '';
    const token: any = securityUtils.parseJWT(jwtToken);
    if (!token) throw new Error('Authentication error!');
    if (!token.iss || !token.aud || !token.iat || !token.exp || !token.sec) {
      throw new Error('Invalid token format!');
    }
    if (token.exp < securityUtils.getTimestamp()) throw new Error('Token has been expired!');
    const admin = await adminService.findOne({ username: token.aud });
    if (!admin) throw new Error('Not found the account!');

    // validate token security
    const secSrc = await securityUtils.getAdminJWTSec(admin);
    if (token.sec !== secSrc) throw new Error('Invalid token!');

    res.locals.admin = admin;
    next();
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: securityUtils.getErrorMessage(error),
    });
  }
};
