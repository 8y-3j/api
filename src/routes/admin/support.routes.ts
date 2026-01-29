import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/recover-mac', errorWrap(ctrls.admin.support.recoverMacAddress, 'failed to recover mac address'));
router.post('/find-parent-control', errorWrap(ctrls.admin.support.findParentControl, 'failed to find parent control'));
router.post('/find-orders', errorWrap(ctrls.admin.support.findOrdersByEmail, 'failed to find parent control'));
router.post('/change-device-key', errorWrap(ctrls.admin.support.changeDeviceKey, 'failed to change the device key'));
router.post('/check-paid-status', errorWrap(ctrls.admin.support.checkPaidStatus, 'failed to check the paid status'));
router.post('/dispute-overview', errorWrap(ctrls.admin.support.getDisputeOverview, 'failed to get disputes overview'));
router.post('/transfer-reseller', errorWrap(ctrls.admin.support.transferReseller, 'failed to transfer reseller!'));

export default router;
