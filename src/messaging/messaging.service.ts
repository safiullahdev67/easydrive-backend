import { Injectable, Logger } from '@nestjs/common';
import { InMemoryService } from '../common/in-memory.service';

// Use dynamic import to avoid hard dependency when firebase-admin isn't installed
let admin: any = null;
try {
  // eslint-disable-next-line @typescript-eslint/no-var-requires
  admin = require('firebase-admin');
} catch (_) {
  admin = null;
}

@Injectable()
export class MessagingService {
  private readonly logger = new Logger(MessagingService.name);
  private initialized = false;

  constructor(private readonly db: InMemoryService) {
    this.init();
  }

  private init() {
    if (!admin) {
      this.logger.warn('firebase-admin not installed. FCM push disabled. Run: npm i firebase-admin');
      return;
    }
    try {
      if (admin.apps && admin.apps.length > 0) {
        this.initialized = true;
        return;
      }
      const svcJson = process.env.FIREBASE_SERVICE_ACCOUNT_JSON;
      if (svcJson) {
        const creds = JSON.parse(svcJson);
        admin.initializeApp({
          credential: admin.credential.cert(creds),
        });
      } else if (process.env.GOOGLE_APPLICATION_CREDENTIALS) {
        // firebase-admin will read the file via env var
        admin.initializeApp({});
      } else {
        this.logger.warn('No Firebase service account configured. Set FIREBASE_SERVICE_ACCOUNT_JSON or GOOGLE_APPLICATION_CREDENTIALS.');
        return;
      }
      this.initialized = true;
      this.logger.log('Firebase Admin initialized for FCM messaging.');
    } catch (e) {
      this.logger.error('Failed to initialize firebase-admin', e as any);
      this.initialized = false;
    }
  }

  async sendToToken(token: string, payload: { title: string; body: string; data?: Record<string, string> }) {
    if (!this.initialized || !admin) {
      this.logger.warn('sendToToken skipped: firebase-admin not initialized.');
      return { success: false, message: 'admin_not_initialized' };
    }
    try {
      const res = await admin.messaging().send({
        token,
        notification: { title: payload.title, body: payload.body },
        data: payload.data || {},
        android: { priority: 'high' },
        apns: { headers: { 'apns-priority': '10' } },
      });
      this.logger.log('FCM sent to token: ' + res);
      return { success: true, id: res };
    } catch (e) {
      this.logger.error('sendToToken error', e as any);
      return { success: false, error: e };
    }
  }

  async sendToTopic(topic: string, payload: { title: string; body: string; data?: Record<string, string> }) {
    if (!this.initialized || !admin) {
      this.logger.warn('sendToTopic skipped: firebase-admin not initialized.');
      return { success: false, message: 'admin_not_initialized' };
    }
    try {
      const res = await admin.messaging().send({
        topic,
        notification: { title: payload.title, body: payload.body },
        data: payload.data || {},
        android: { priority: 'high' },
        apns: { headers: { 'apns-priority': '10' } },
      });
      this.logger.log('FCM sent to topic: ' + res);
      return { success: true, id: res };
    } catch (e) {
      this.logger.error('sendToTopic error', e as any);
      return { success: false, error: e };
    }
  }
}
