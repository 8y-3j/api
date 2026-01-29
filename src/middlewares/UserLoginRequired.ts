import { Request, Response, NextFunction } from 'express';
import { UserService } from '../services/user.service';
import { SecurityUtils } from '../utils/security.utils';

const securityUtils = new SecurityUtils();
const userService = new UserService();

export const UserLoginRequired = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const jwtToken = (req.headers.authorization || '').split(' ')[1] || '';
    const token: any = securityUtils.parseJWT(jwtToken);
    if (!token) throw new Error('Authentication error!');
    if (!token.iss || !token.aud || !token.iat || !token.exp) {
      throw new Error('Invalid token format!');
    }
    if (token.exp < securityUtils.getTimestamp()) throw new Error('Token has been expired!');
    const user = await userService.getByMacAddress(token.aud);
    if (!user) throw new Error('Not found the user!');
    // check user password(device key)
    if (!token.sec) throw new Error('Token is invalid!');
    if (!securityUtils.decryptDeviceKey(token.sec)) throw new Error('Invalid token!');

    res.locals.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      status: false,
      message: securityUtils.getErrorMessage(error),
    });
  }
};
