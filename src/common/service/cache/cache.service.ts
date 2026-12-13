/* eslint-disable @typescript-eslint/restrict-template-expressions */
import { Inject, Injectable } from '@nestjs/common';
import type { RedisClientType, RedisDefaultModules } from 'redis';
import { Types } from 'mongoose';
import { CacheKeyEnum, RedisActionsEnum, RedisTypeEnum } from '../../enum';
import {GetParams,RedisKeyParams,SetParams} from '../../types';
import { RedisClientMultiCommandTyped } from '@redis/client/dist/lib/client/multi-command';
@Injectable()
export class CacheService {
  constructor(
    @Inject('REDIS_CLIENT') private readonly client: RedisClientType
  ) {
    this.handleEvents();
  }
  private handleEvents() {
    this.client.on('connect', () => {
      console.log(`Redis connected Successfuly ❤️🌞`);
    });
    this.client.on('error', (error) => {
      console.log(`Fail to Connect Redis ❌ ${error}`);
    });
  }
  //======================== Set ==========================
  async set<T>({key,value,ttl,parse = false}: SetParams<T>): Promise<string | null> {
    const Value = parse ? JSON.stringify(value) : (value as any);

    if (ttl) {
      return await this.client.set(key, Value, { EX: ttl });
    }

    return await this.client.set(key, Value);
  }

  //======================== Get ==========================
  async get<T = any>({
    key,
    parse = false,
  }: GetParams): Promise<T | string | null> {
    const data = await this.client.get(key);

    if (!data) return null;

    return parse ? (JSON.parse(data) as T) : data;
  }

  //======================== Delete =======================
  async deleteKey(key: string | string[]): Promise<number> {
    if (!key) return 0;
    return await this.client.del(key);
  }

  //======================== Exists =======================
  async exists(key: string): Promise<number> {
    return await this.client.exists(key);
  }

  //======================== Expire =======================
  async expire(key: string, ttl: number): Promise<number> {
    return await this.client.expire(key, ttl);
  }

  //======================== TTL ==========================
  async ttl(key: string): Promise<number> {
    return await this.client.ttl(key);
  }

  //======================== Incr =========================
  async incr(key: string): Promise<number> {
    return await this.client.incr(key);
  }

  //======================== mGet =========================
  async mGet(keys: string[]): Promise<(string | null)[]> {
    if (!keys.length) return [];
    return await this.client.mGet(keys);
  }

  //======================== Keys =========================
  async keys(prefix: string): Promise<string[]> {
    return await this.client.keys(`${prefix}*`);
  }
  //======================== SADD =========================
  async sAdd(key: string, value: string): Promise<number> {
    return await this.client.sAdd(key, value);
  }
  //======================== SCARD =========================
  async sCard(key: string): Promise<number> {
    return await this.client.sCard(key);
  }
  //======================== SREM =========================
  async sRem(key: string, members: string): Promise<number> {
    return await this.client.sRem(key, members);
  }
  //======================== SISMEMBER ====================
  async Sismember(key: string, value: string): Promise<boolean> {
    const result = await this.client.sIsMember(key, value);
    return result === 1;
  }
  //======================== SMEMBERS ====================
  async sMembers(key: string): Promise<string[]> {
    const result = await this.client.sMembers(key);
    return result;
  }
  //======================== MULTI ====================
  multi(): RedisClientMultiCommandTyped<
    [],
    RedisDefaultModules,
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    {},
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    {},
    3,
    // eslint-disable-next-line @typescript-eslint/no-empty-object-type
    {}
  > {
    const result = this.client.multi();
    return result;
  }

  //======================== Login out ======================
  RevokeSingleTokenKey(userId: string | Types.ObjectId, jti: string): string {
    return `revoke:${userId}:${jti}`;
  }
  RevokeTokenKey(userId: string | Types.ObjectId): string {
    return `revoke:${userId}`;
  }

  RevokeAllTokenKey(userId: string | Types.ObjectId): string {
    return `revoke_all:${userId}`;
  }
  //======================== attampet Formate ====================

  baseRedis({
    type = RedisTypeEnum.CONFIRMEMAIL,
    key = RedisActionsEnum.REQUEST,
    action,
    blockAction,
  }: RedisKeyParams): string {
    return blockAction
      ? `${type}::${key}::${blockAction}`
      : action
        ? `${type}::${key}::${action}`
        : `${type}::${key}`;
  }

  baseProfileRedis(key: string): string {
    return `profile::view::${key}`;
  }

  RedisKey(params: RedisKeyParams = {}): string {
    return this.baseRedis(params);
  }

  RedisMaxRequestKey(params: RedisKeyParams = {}): string {
    return this.baseRedis(params);
  }

  RedisBlockKey(params: RedisKeyParams = {}): string {
    return this.baseRedis(params);
  }
//========================== Socket ===========================================
  socket_Key(userId: Types.ObjectId | string) {
    return `user:socket:${userId}`;
  }

  async addSocketId(userId: Types.ObjectId | string,socketId: string,) {
    return this.client.sAdd(this.socket_Key(userId),socketId);
  }

  async getSocketIds(userId: Types.ObjectId | string,) {
    return this.client.sMembers(this.socket_Key(userId));
  }

  async removeSocketId(userId: Types.ObjectId | string,socketId: string) {
    return this.client.sRem(this.socket_Key(userId),socketId);
  }

  async hasSocket(userId: string,socketId: string) {
    return this.client.sIsMember(this.socket_Key(userId),socketId);
  }

  //======================= Cache ===============================
  cacheKey(key: CacheKeyEnum, userId?: Types.ObjectId, extra?: Types.ObjectId , isPublic? : boolean): string {
    isPublic = isPublic ? true : false
    const userPart = userId ? userId.toString() : "GUEST";
    const extraPart = extra ? `::${extra.toString()}` : "";
    const chachekey = isPublic ? `PUBLIC::${key}${extraPart}` : `USER::${userPart}::${key}${extraPart}`;
    return  chachekey
  }

  orderCacheKey(userId : string){
    return `Order::CACHE::${userId}`
  }

  ProfileCacheKey(userId : string | Types.ObjectId){
    return `PROFILE::CACHE::${userId.toString()}`
  }

  async clearCacheKey({key , userId , extra , isPublic = false} : {key : CacheKeyEnum , userId? : Types.ObjectId, extra? : Types.ObjectId , isPublic? : boolean}){
    return await this.deleteKey(this.cacheKey(key , userId , extra , isPublic))
  }
    //===================== Notification ====================
  FCM_Key(userId: Types.ObjectId | string) {
    return `user:FCM:${userId}`;
  }

  async addFCM(userId: Types.ObjectId | string, FCMToken: string) {
    return await this.client.sAdd(this.FCM_Key(userId), FCMToken);
  }

  async removeFCM(userId: Types.ObjectId | string, FCMToken: string) {
    return await this.client.sRem(this.FCM_Key(userId), FCMToken);
  }

  async getFCMs(userId: Types.ObjectId | string) {
    return await this.client.sMembers(this.FCM_Key(userId));
  }

  async hasFCMs(userId: Types.ObjectId | string) {
    return await this.client.sCard(this.FCM_Key(userId));
  }

  async removeFCMUser(userId: Types.ObjectId | string) {
    return await this.client.del(this.FCM_Key(userId));
  }
  async getFCMsMulti(users: (Types.ObjectId | string)[]): Promise<string[]> {
    const multi = this.client.multi();
    for (const id of users) {
      multi.sMembers(this.FCM_Key(id.toString()));
    }
    const results = await multi.exec();
    return (results as unknown as string[][]).flat();
  }
}
