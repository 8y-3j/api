import { Model } from 'mongoose';

export class BaseService {
  model: Model<any> | null = null;

  setModel(model: Model<any>) {
    this.model = model;
  }

  findById = (id: string | number) => {
    return this.model?.findOne({ _id: id });
  };

  findByOid = (oid: string | number) => {
    return this.model?.findOne({ oid });
  };

  findOne = (condition: object) => {
    return this.model?.findOne(condition);
  };

  findAll = (condition: any) => {
    return this.model?.find(condition);
  };

  deleteById = (_id: string) => {
    return this.model?.deleteOne({ _id });
  };
}
