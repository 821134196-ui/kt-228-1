import { createClient, RedisClientType } from 'redis';
import { config } from '../config';

let redisClient: RedisClientType | null = null;

export async function getRedisClient(): Promise<RedisClientType> {
  if (!redisClient) {
    redisClient = createClient({
      url: `redis://:${config.redis.password}@${config.redis.host}:${config.redis.port}`,
    });

    redisClient.on('error', (err) => {
      console.error('Redis Client Error:', err);
    });

    await redisClient.connect();
  }
  return redisClient;
}

export class RedisLock {
  private client: RedisClientType;
  private key: string;
  private locked = false;
  private unlockScript = `
    if redis.call("get", KEYS[1]) == ARGV[1] then
      return redis.call("del", KEYS[1])
    else
      return 0
    end
  `;

  constructor(client: RedisClientType, key: string) {
    this.client = client;
    this.key = `lock:${key}`;
  }

  async acquire(ttlMs = 30000): Promise<boolean> {
    const value = `${Date.now()}-${Math.random()}`;
    const result = await this.client.set(this.key, value, {
      NX: true,
      PX: ttlMs,
    });
    if (result === 'OK') {
      this.locked = true;
      (this as any)._value = value;
      return true;
    }
    return false;
  }

  async release(): Promise<void> {
    if (!this.locked) return;
    await this.client.eval(this.unlockScript, {
      keys: [this.key],
      arguments: [(this as any)._value],
    });
    this.locked = false;
  }
}
