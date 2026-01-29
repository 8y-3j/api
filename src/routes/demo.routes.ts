import express from 'express';
import { demoController } from '../controllers/demo.controller';
import { errorWrap } from '../utils/errors.util';

const router = express.Router();

router.post('/tz-test', errorWrap(demoController.timeZoneTest, 'failed to get 7 days'));
router.post('/:id', errorWrap(demoController.getById, 'Could not get a demo'));
router.post('/', errorWrap(demoController.create, 'Could not create a demo'));

export default router;
