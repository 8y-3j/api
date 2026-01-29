import { IPlaylistDoc } from '../types';
import { BaseService } from './base.service';
import { PlaylistModel } from '../models';
import { DeviceUtilsBase } from '../utils/device.utils.base';

export class PlaylistService extends BaseService {
  deviceBaseUtils = new DeviceUtilsBase();

  constructor() {
    super();
    this.setModel(PlaylistModel);
  }

  create = (data: IPlaylistDoc) => {
    const item = new PlaylistModel(data);
    return item.save();
  };

  getByOid = (oid: string | number) => {
    return this.model?.findOne({ oid });
  };

  getOfUser = (user_id: string) => {
    return this.model?.find({ user_id });
  };

  getOfUserOid = (user_oid: string | number) => {
    return this.model?.find({ user_oid });
  };

  deleteById = (_id: string) => {
    return this.model?.deleteOne({ _id });
  };

  deleteByUserId = (user_id: string) => {
    return this.model?.deleteMany({ user_id });
  };

  toReturn = (playlist: any) => {
    const pl: any = {};
    const keys = ['name', 'id', 'url', 'type', 'host', 'username', 'password', 'is_protected', 'created_at', 'updated_at'];
    keys.forEach((key: string) => {
      pl[key] = playlist[key];
    });
    pl.url = this.getXCUrl(playlist);
    return pl;
  };

  toReturnWeb = (playlist: any) => {
    const data: any = {};
    const keys = ['name', 'id', 'url', 'type', 'host', 'username', 'password', 'is_protected'];
    keys.forEach((key) => {
      data[key] = playlist[key];
    });
    data.url = this.getXCUrl(playlist);
    const placeholder = 'This playlist is protected';
    if (data.is_protected) {
      data.url = placeholder;
      data.host = "";
      data.username = "";
      data.password = "";
    }
    return data;
  };

  toReturnApp = (src: IPlaylistDoc, appType = '') => {
    const playlist = src.toJSON();
    let value: any = {};
    value.name = playlist.name;
    value.id = playlist.id;
    value.url = this.getXCUrl(playlist);
    // FOR LG
    if (value.url.includes('type=m3u') && !value.url.includes('output=')) {
      value.url += '&output=ts';
    }

    if (appType === this.deviceBaseUtils.DT_SAMSUNG || appType === this.deviceBaseUtils.DT_LG) {
      if (!value.url.includes('type=m3u_plus') && value.url.includes('type=m3u')) {
        value.url = value.url.replace('type=m3u', 'type=m3u_plus');
      }
    }
    // #
    value.is_protected = playlist.is_protected;
    value.created_at = playlist.created_at;
    value.updated_at = playlist.updated_at;
    return value;
  };

  getXCUrl = (playlist: any) => {
    try {
      if (playlist.type.toLowerCase() === 'xc') {
        return `${playlist.host.trim()}/get.php?username=${(playlist.username || '').trim()}&password=${(playlist.password || '').trim()}&type=m3u_plus&output=ts`;
      } else {
        return playlist.url.trim();
      }
    } catch (e) {
      console.log('[playlistService] getXCUrl', playlist.id || playlist._id);
      return playlist;
    }
  };
}
