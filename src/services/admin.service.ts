import { Request } from 'express';
import { BaseService } from './base.service';
import { AdminModel, AdminLogModel } from '../models';
import { IAdminDoc } from '../types';
import { CommonUtils } from '../utils/common.utils';
import { SecurityUtils } from '../utils/security.utils';

export class AdminService extends BaseService {
  commonUtils = new CommonUtils();
  securityUtils = new SecurityUtils();

  constructor() {
    super();
    this.setModel(AdminModel);
  }

  getByOid = (oid: string | number) => {
    return this.model?.findOne({ oid });
  };

  getByUsername = (username: string) => {
    const query: any = { $and: [] };
    const tokens = username.split(/[^\w\s]/gi);
    tokens
      .map((token) => token.trim())
      .filter((token) => !!token)
      .forEach((token) => {
        query.$and.push({ username: { $regex: new RegExp(token), $options: 'i' } });
      });
    return this.model
      ?.find(query)
      .then((admins) => admins.find((it: any) => it.username.toLowerCase() === username.toLowerCase()));
  };

  getSuperAdmin = () => {
    return this.model?.findOne({ username: 'super' });
  };

  deleteAll = () => {
    return this.model?.deleteMany();
  };

  markAsDeleted = (admin: IAdminDoc) => {
    // return this.model?.deleteOne({ _id, deleted_at: this.commonUtils.formatTime() });
    admin.deleted_at = this.commonUtils.formatTime();
    return admin.save();
  };

  asSQLFormat = (doc: IAdminDoc) => {
    const { active, ips, last_ip, password, master, masters, platforms, role, isSupport, ...admin } = doc.toJSON();
    return { ...admin, active: active ? '1' : '0' };
  };

  getLogRecord = (adminId: string) => {
    return AdminLogModel.findOne({ admin: adminId });
  }

  saveLoginHistory = async (req: Request, admin: IAdminDoc) => {
    const currentTime = this.securityUtils.formatTime();
    const ip = this.securityUtils.getIpAddress(req);
    admin.last_ip = ip;
    admin.last_login = currentTime;

    const adminId = admin._id.toString();
    let log = await this.getLogRecord(adminId);
    let ips = admin.ips || [];
    admin.ips = [];

    if (!log) {
      log = new AdminLogModel({
        admin: adminId,
        ips: [ip],
        updated_at: this.commonUtils.formatTime(),
      });
    } else {
      ips = log.ips || [];
    }
    if (!ips.includes(ip)) ips.push(ip);
    log.ips = ips;
    return Promise.all([admin.save(), log.save()]);
  }
}

export const adminService = new AdminService();
