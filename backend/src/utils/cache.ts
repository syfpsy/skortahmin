import NodeCache from "node-cache";
import { config } from "./config";

const cache = new NodeCache({ stdTTL: config.cacheTtlSeconds });

export function getCache<T>(key: string): T | undefined {
  return cache.get<T>(key);
}

export function setCache<T>(key: string, value: T, ttl?: number): void {
  cache.set(key, value, ttl ?? config.cacheTtlSeconds);
}

export function clearCache(key?: string): void {
  if (key) {
    cache.del(key);
  } else {
    cache.flushAll();
  }
}
