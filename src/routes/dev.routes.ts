import express from 'express';
import { devController as controller } from '../controllers/dev.controller';
import { backupController } from '../controllers/backup.controller';
import stripeDevRoutes from './dev.stripe.routes';
import { errorWrap } from '../utils/errors.util';

const router = express.Router();

router.post('/encode', errorWrap(controller.encode, 'Could not encode the data!'));
router.post('/decode', errorWrap(controller.decode, 'Could not decode the data!'));
router.post('/discord-webhook', errorWrap(controller.testDiscoardWebhook, 'Could not send a Discord notification!'));
router.post('/enc-password', errorWrap(controller.encryptPassword, 'failed to encrypt password'));
router.post('/verify-password', errorWrap(controller.verifyPassword, 'failed to verify password'));
router.get('/proxy/get', errorWrap(controller.getProxy, 'failed to proxy request'));
router.post('/run-backup', errorWrap(backupController.runMongoDBBackup, 'failed to run backup'));
router.post('/user-agent', errorWrap(controller.userAgent, 'failed to get user agent controller!'));
router.post('/encrypt-device-key', errorWrap(controller.encryptDeviceKey, 'failed to encrypt the device key!'));
router.post('/decrypt-device-key', errorWrap(controller.decryptDeviceKey, 'failed to decrypt the device key!'));
router.post('/find-duplicated-admin', errorWrap(controller.findDuplicatedAdmin, 'failed to find duplicated admins'));
router.get('/test-ip', errorWrap(controller.getIpAddress, 'failed to get ip address'));
router.get('/test-email', errorWrap(controller.testEmail, 'failed to test email'));

router.use('/stripe', stripeDevRoutes);

export default router;
