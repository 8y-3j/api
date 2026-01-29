import { model, Schema } from 'mongoose';
import { INewsDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';

const commonUtils = new CommonUtils();

const schema = new Schema({
  oid: { type: Number },
  author: { type: String },
  site: { type: String },
  title: { type: String },
  content: { type: String },
  published: { type: Boolean, default: false },
  featured: { type: Boolean, default: false },
  tags: { type: Array<String>, default: [] },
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

export const NewsModel = model<INewsDoc>('News', schema);
