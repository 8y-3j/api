import { BaseService } from './base.service';
import { NewsModel } from '../models';

export class NewsService extends BaseService {
  constructor() {
    super();
    this.setModel(NewsModel);
  }
}

export const newsService = new NewsService();
