import { Injectable } from '@nestjs/common';
import { RtcTokenBuilder, RtcRole } from 'agora-access-token';

@Injectable()
export class AgoraService {
  buildRtcToken(params: {
    channelId: string;
    uid: number;
    expireInSeconds?: number;
    useSecondary?: boolean;
  }): { token: string } {
    const appId = process.env.AGORA_APP_ID || '';
    const primary = process.env.AGORA_APP_CERTIFICATE || '';
    const secondary = process.env.AGORA_APP_CERTIFICATE_SECONDARY || '';
    const appCertificate = params.useSecondary ? (secondary || primary) : primary;
    if (!appId || !appCertificate) {
      throw new Error('AGORA_APP_ID or AGORA_APP_CERTIFICATE not set');
    }
    const expire = params.expireInSeconds ?? 3600;
    const token = RtcTokenBuilder.buildTokenWithUid(
      appId,
      appCertificate,
      params.channelId,
      params.uid,
      RtcRole.PUBLISHER,
      Math.floor(Date.now() / 1000) + expire,
    );
    return { token };
  }
}
