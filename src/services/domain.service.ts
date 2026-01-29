import { BaseService } from './base.service';
import { DomainModel } from '../models';
import { IDomainDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';

export class DomainService extends BaseService {
  commonUtils = new CommonUtils();

  constructor() {
    super();
    this.setModel(DomainModel);
  }

  markAsDeleted = (domain: IDomainDoc) => {
    domain.deleted_at = this.commonUtils.formatTime();
    return domain.save();
  };

  getByIds = async (ids: string[]): Promise<{ [key: string]: IDomainDoc }> => {
    // get unique ids.
    const uids = ids.filter((id, i, origin) => origin.indexOf(id) === i);
    const domains = await this.model?.find({ _id: { $in: uids } });
    return domains?.reduce((prev, domain) => ({ ...prev, [domain._id.toString()]: domain }), {});
  }
}

export const domainService = new DomainService();
