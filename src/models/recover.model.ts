import { model, Schema } from 'mongoose';
import { IRecoverDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';

const commonUtils = new CommonUtils();

const schema = new Schema({
    mac_old: String,
    mac_new: String,
    reseller: String,
    time: { type: String, maxLength: 24, default: commonUtils.formatTime() },
});

schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

export const RecoverModel = model<IRecoverDoc>('Recover', schema);
