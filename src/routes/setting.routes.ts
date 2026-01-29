import express from 'express';
import { settingController as controller } from '../controllers/setting.controller';
import { errorWrap } from '../utils/errors.util';

const router = express.Router();

router.post('/', errorWrap(controller.create, 'Could not create a setting item'));
router.patch('/', errorWrap(controller.update, 'Could not update a seting item'));

export default router;
