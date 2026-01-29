import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.domain.paginate, 'failed to get domain list!'));
router.post('/create', errorWrap(ctrls.admin.domain.add, 'failed to add a domain'));
router.post('/update', errorWrap(ctrls.admin.domain.update, 'failed to update a domain'));
router.post('/delete', errorWrap(ctrls.admin.domain.delete, 'failed to delete a domain'));
router.post('/list-active', errorWrap(ctrls.admin.domain.getActiveDomains, 'failed to get active domains'));

export default router;