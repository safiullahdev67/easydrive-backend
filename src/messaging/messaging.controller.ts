import { Body, Controller, Post } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';
import { MessagingService } from './messaging.service';

@Controller('messaging')
export class MessagingController {
  constructor(
    private readonly db: InMemoryService,
    private readonly messaging: MessagingService,
  ) {}

  @Post('register-token')
  register(@Body() body: any) {
    const firebaseUid: string = body?.firebaseUid || body?.uid || '';
    const token: string = body?.token || body?.fcmToken || '';
    if (!firebaseUid || !token) {
      return { success: false, message: 'firebaseUid and token are required' };
    }
    this.db.registerFcmToken(firebaseUid, token);
    return { success: true };
  }

  @Post('send')
  async send(@Body() body: any) {
    const fromUid: string = body?.fromFirebaseUid || body?.from || '';
    const toUid: string = body?.toFirebaseUid || body?.to || '';
    const text: string = body?.text || body?.message || '';
    const title: string = body?.title || 'New message';
    if (!toUid || !text) return { success: false, message: 'toFirebaseUid and text are required' };
    const token = this.db.getFcmToken(toUid);
    if (!token) return { success: false, message: 'receiver_has_no_token' };
    const res = await this.messaging.sendToToken(token, {
      title,
      body: text,
      data: {
        type: 'chat',
        fromFirebaseUid: fromUid || '',
        toFirebaseUid: toUid,
        text,
      },
    });
    return res;
  }
}
