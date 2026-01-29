import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/mass-change', errorWrap(ctrls.admin.playlist.massChangeHostname, 'failed to mass change hostname!'));
router.post('/mass-change-port', errorWrap(ctrls.admin.playlist.massChangePort, 'failed to mass change port!'));
export default router;
