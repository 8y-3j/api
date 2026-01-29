import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.news.paginate, 'failed to get news list!'));
router.post('/create', errorWrap(ctrls.admin.news.create, 'failed to create a news'));
router.post('/update', errorWrap(ctrls.admin.news.update, 'failed to update a news'));
router.post('/delete', errorWrap(ctrls.admin.news.delete, 'failed to delete a news'));
router.post('/get', errorWrap(ctrls.admin.news.getById, 'failed to get a news'));

export default router;
