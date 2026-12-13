import { Injectable } from '@nestjs/common';
import { getMessaging } from 'firebase-admin/messaging';
import { firebaseApp } from 'src/config/firebase.provider';

@Injectable()
export class FCMService {
  private readonly messaging = getMessaging(firebaseApp);

  async sendNotification({
    token,
    data,
  }: {
    token: string;
    data: { title: string; body: string };
  }) {
    return this.messaging.send({
      token,
      notification: {
        title: data.title,
        body: data.body,
      },
      data: {
        title: String(data.title),
        body: String(data.body),
      },
    });
  }

  async sendNotifications({
    tokens,
    data,
  }: {
    tokens: string[];
    data: { title: string; body: string };
  }) {
    return Promise.allSettled(
      tokens.map((token) => this.sendNotification({ token, data })),
    );
  }
}