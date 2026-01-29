import { Request, Response, NextFunction } from 'express';
import { SecurityUtils } from '../utils/security.utils';

const securityUtils = new SecurityUtils();

export const MacTokenRequired = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const encryptedMac = securityUtils.getHeaderValue(req, 'x-token-3');
        // const mac = securityUtils.decryptToken(encryptedMac);
        const mac = encryptedMac;
        // const isTokenValid = await securityUtils.validateXHash(req, 'x-token-2', mac);
        // if (!isTokenValid) throw new Error("Invalid request!");

        next();
    } catch (error) {
        return res.status(401).json({
            status: false,
            message: securityUtils.getErrorMessage(error),
        });
    }
}