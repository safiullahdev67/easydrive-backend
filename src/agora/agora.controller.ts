import { Body, Controller, Post } from '@nestjs/common';
import { AgoraService } from './agora.service';

@Controller('agora')
export class AgoraController {
  constructor(private readonly service: AgoraService) {}

  @Post('rtc-token')
  getRtcToken(@Body() body: any) {
    const channelId: string = body?.channelId || body?.channel || '';
    const uidRaw = body?.uid ?? 0;
    const uid = typeof uidRaw === 'string' ? parseInt(uidRaw, 10) : Number(uidRaw);
    const expireInSeconds = body?.expireInSeconds ? Number(body.expireInSeconds) : undefined;
    const data = this.service.buildRtcToken({ channelId, uid: uid || 0, expireInSeconds });
    return { success: true, data };
  }
}
