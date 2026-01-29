import { } from '../config';
import { IRecoverDoc } from '../types';
import { RecoverModel } from '../models';
import { BaseService } from './base.service';
import { CommonUtils } from '../utils/common.utils';

export class RecoverService extends BaseService {
    commonUtils = new CommonUtils();

    constructor() {
        super();
        this.setModel(RecoverModel);
    }

    add = (data: Partial<IRecoverDoc>) => {
        data.time = this.commonUtils.formatTime();
        const item = new RecoverModel(data);
        return item.save();
    }
}