// 확장자 없는 상대 import("./tti-rules")를 .ts 로 풀어 주는 로더.
// src/lib 의 규칙 파일은 Next 번들러 규칙대로 확장자 없이 서로를 import 해서,
// node --experimental-strip-types 로 바로 돌리려면 이 훅이 필요하다.
//   node --experimental-strip-types --import ./scripts/lib/ts-ext.mjs <script>
import { register } from "node:module";

register(
  "data:text/javascript," +
    encodeURIComponent(`
export async function resolve(spec, ctx, next) {
  try {
    return await next(spec, ctx);
  } catch (e) {
    if ((spec.startsWith(".") || spec.startsWith("/")) && !/\\.[mc]?[jt]sx?$/.test(spec)) return next(spec + ".ts", ctx);
    throw e;
  }
}`),
);
