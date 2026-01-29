import { model, Schema } from 'mongoose';
import { IDomainDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';

const commonUtils = new CommonUtils();

const schema = new Schema({
    name: { type: String },
    url: { type: String },
    admin: { type: String },
    active: { type: Boolean, default: true },
    deleted_at: { type: String, maxLength: 24, default: "" },
    created_at: { type: String, maxLength: 24, default: commonUtils.formatTime() },
    updated_at: { type: String, maxLength: 24, default: commonUtils.formatTime() },
});

schema.set('toJSON', {
    virtuals: true,
    versionKey: false,
    transform: function (doc: any, ret: any) {
        delete ret._id;
    },
});

export const DomainModel = model<IDomainDoc>('Domain', schema);
