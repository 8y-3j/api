import { model, Schema } from 'mongoose';
import { ISettingDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';
// import { getUnixTimestamp } from '../utils/time.utils';

const commonUtils = new CommonUtils();

const schema = new Schema({
  key: { type: String },
  value: { type: Schema.Types.Mixed },
  created_at: { type: String, default: commonUtils.formatTime() },
  updated_at: { type: String, default: commonUtils.formatTime() },
});

// schema.virtual("id").get((s: any) => {
//   console.log('[what is it?]', s);
//   return s;
//   // return this?._id.toHexString();
// });

// Ensure virtual fields are serialised.
schema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc: any, ret: any) {
    delete ret._id;
  },
});

export const SettingModel = model<ISettingDoc>('Setting', schema);
