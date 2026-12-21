export type AdaptiveOriginMiddleware = {
  name: string;
  fn: (...args: any[]) => any;
};