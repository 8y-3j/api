import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.order.paginate, 'failed to get order list!'));
export default router;
