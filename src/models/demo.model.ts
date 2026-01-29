import mongoose, { model, Schema } from 'mongoose';
import { IDemoDoc } from '../types';

const schema = new Schema({
  name: { type: String },
});
// schema.plugin(AutoIncrement, { inc_field: "id" });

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

export const DemoModel = model<IDemoDoc>('Demo', schema);
