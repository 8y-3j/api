export * from './admin.service';
export * from './analytics.service';
export * from './credit.service';
export * from './discord.service';
export * from './domain.service';
export * from './email.service';
export * from './news.service';
export * from './order.service';
export * from './paypal.service';
export * from './playlist.service';
export * from './recovery.service';
export * from './setting.service';
export * from './stat.service';
export * from './user.service';
import { demoService } from './demo.service';

export default {
  demo: demoService,
};
