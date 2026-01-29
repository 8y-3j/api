import { model, Schema } from 'mongoose';
import { IImportDoc } from '../types';
import { getUnixTimestamp } from '../utils/time.utils';

const schema = new Schema({
  name: { type: String },
  offset: { type: Number },
  total: { type: Number },
  created_at: { type: Number, default: getUnixTimestamp() },
  updated_at: { type: Number, defualt: getUnixTimestamp() },
});

schema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: function (doc: any, ret: any) {
    delete ret._id;
  },
});

export const ImportModel = model<IImportDoc>('import', schema);
