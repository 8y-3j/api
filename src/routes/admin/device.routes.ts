import { Router } from 'express';
import ctrls from '../../controllers';
import { errorWrap } from '../../utils/errors.util';

const router = Router();

router.post('/paginate', errorWrap(ctrls.admin.device.paginate, 'failed to get device list!'));
router.post('/activate', errorWrap(ctrls.admin.device.activate, 'failed to activate a device'));
router.post('/deactivate', errorWrap(ctrls.admin.device.deactivate, 'failed to deactivate a device'));
router.post('/delete', errorWrap(ctrls.admin.device.deleteById, 'failed to delete a device'));
router.post('/playlists/paginate', errorWrap(ctrls.admin.device.paginatePlaylists, 'failed to get playlists'));
router.post('/info', errorWrap(ctrls.admin.device.getInfo, 'failed to get device info'));
router.post('/playlist', errorWrap(ctrls.admin.device.mutatePlaylist, 'failed to mutate playlist'));
router.post('/playlists/delete', errorWrap(ctrls.admin.device.deletePlaylist, 'failed to delete playlist'));
router.post('/recover-mac', errorWrap(ctrls.admin.device.recoverMacAddress, 'failed to recover mac address'));
router.post('/update-additional', errorWrap(ctrls.admin.device.updateAdditionalInfo, 'failed to update additional info'));
router.post('/add-paid-device', errorWrap(ctrls.admin.device.addPaidDevice, 'failed to add device!'));
router.delete('/expired', errorWrap(ctrls.admin.device.deleteExpiredDevices, 'failed to delete expired users'));

export default router;
