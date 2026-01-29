import { Router } from 'express';
import ctrls from '../../controllers';
import { AdminLoginRequired } from '../../middlewares';
import { errorWrap } from '../../utils/errors.util';
import configRoutes from './config.routes';
import creditHistoryRoutes from './credit-history.routes';
import deviceRoutes from './device.routes';
import domainRoutes from './domain.routes';
import newsRoutes from './news.routes';
import orderRoutes from './order.routes';
import playlistRoutes from './playlist.routes';
import resellerRoutes from './reseller.routes';
import reseller2Routes from './reseller2.routes';
import supportRoutes from './support.routes';

const router = Router();

router.post('/login', errorWrap(ctrls.admin.basic.login, 'failed to login'));
router.post(
  '/me/update-password',
  AdminLoginRequired,
  errorWrap(ctrls.admin.basic.updatePassword, 'failed to update password')
);
router.get('/me', AdminLoginRequired, errorWrap(ctrls.admin.basic.getMyProfile, 'failed to get profile'));
router.post('/overview', AdminLoginRequired, errorWrap(ctrls.admin.stat.getOverview, 'failed to overview'));
router.post('/statistics', AdminLoginRequired, errorWrap(ctrls.admin.stat.dashboardStat, 'failed to get dashboard stats'));
router.post('/analytics', AdminLoginRequired, errorWrap(ctrls.admin.stat.getAnalytics, 'failed to get analytics'));
router.post('/world-distribution', AdminLoginRequired, errorWrap(ctrls.admin.stat.getWorldDistribution, 'failed to get world distribution!'))
router.post('/upload-apk', AdminLoginRequired, errorWrap(ctrls.admin.config.uploadApk, 'failed to upload apk'));
router.post(
  '/upload-windows',
  AdminLoginRequired,
  errorWrap(ctrls.admin.config.uploadWindows, 'failed to upload windows .exe')
);

router.use('/config', AdminLoginRequired, configRoutes);
router.use('/credit-history', AdminLoginRequired, creditHistoryRoutes);
router.use('/devices', AdminLoginRequired, deviceRoutes);
router.use('/domains', AdminLoginRequired, domainRoutes);
router.use('/news', AdminLoginRequired, newsRoutes);
router.use('/orders', AdminLoginRequired, orderRoutes);
router.use('/playlists', AdminLoginRequired, playlistRoutes);
router.use('/resellers', AdminLoginRequired, resellerRoutes);
router.use('/resellers-2', AdminLoginRequired, reseller2Routes);
router.use('/support', AdminLoginRequired, supportRoutes);

export default router;
