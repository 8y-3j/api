import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.reseller.paginate, 'failed to get reseller list!'));
router.post('/create', errorWrap(ctrls.admin.reseller.create, 'failed to create a reseller'));
router.post('/update', errorWrap(ctrls.admin.reseller.update, 'failed to update a reseller'));
router.post('/delete', errorWrap(ctrls.admin.reseller.delete, 'failed to delete a reseller'));

export default router;
