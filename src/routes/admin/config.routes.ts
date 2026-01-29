import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/get', errorWrap(ctrls.admin.config.getConfig, 'failed to get config'));
router.post('/update', errorWrap(ctrls.admin.config.updateConfig, 'failed to update config'));

export default router;
