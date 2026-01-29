import { Router } from 'express';
import { migrationController as ctrl } from '../controllers/migration.controller';
import { errorWrap } from '../utils/errors.util';

const router = Router();

router.post(
  '/credit-change-app-type',
  errorWrap(ctrl.updateAppTypeOfCreditChangeV2, 'failed to update app type of credit changes')
);
router.post('/fix-prev-apple-pay', errorWrap(ctrl.fixPrevApplePay, 'failed to fix previous apple pays'));
router.post('/merge-support-resellers', errorWrap(ctrl.mergeSupportReseller, 'failed to merge support resellers'));
router.post('/move-resellers-to-brazil', errorWrap(ctrl.moveResellersToBrazil, 'failed to move resellers to brazil'));
router.post('/revert-activation-media-vision', errorWrap(ctrl.revertActivationForMediaVision, 'failed to revert activation!'));
router.post('/deactivate-macs-241216', errorWrap(ctrl.revertActivationByMacs_241216, 'failed to deactivate macs'));

export default router;
