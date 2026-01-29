import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.reseller2.paginate, 'failed to get reseller list!'));
router.post('/create', errorWrap(ctrls.admin.reseller2.create, 'failed to create a reseller'));
router.post('/update', errorWrap(ctrls.admin.reseller2.update, 'failed to update a reseller'));

export default router;
