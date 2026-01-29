import { BaseService } from './base.service';
import { DemoModel } from '../models';

class DemoService extends BaseService {
  constructor() {
    super();
    this.setModel(DemoModel);
  }
}

export const demoService = new DemoService();
