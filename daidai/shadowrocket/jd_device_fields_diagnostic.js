
/*
 * 京东设备字段诊断脚本
 * 只检查字段是否存在，不读取或上传 Cookie、CK、密钥等敏感内容。
 */

const url = $request.url || "";
const ua = $request.headers?.["User-Agent"] ||
           $request.headers?.["user-agent"] || "";

if (!url.includes("api.m.jd.com") || !ua.startsWith("jdapp;")) {
  $done({});
} else {
  const body = typeof $request.body === "string"
    ? $request.body
    : "";

  const headers = $request.headers || {};

  function hasField(name) {
    const escaped = name.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const reg = new RegExp(
      `(?:^|[?&,{\\s])["']?${escaped}["']?\\s*[:=]`,
      "i"
    );
    return reg.test(body) || reg.test(url);
  }

  function hasHeader(name) {
    return Object.keys(headers).some(
      key => key.toLowerCase() === name.toLowerCase()
    );
  }

  const ios = ua.match(/iPhone OS ([\d_]+)/i);
  const jd = ua.match(/jdapp;[^;]+;([^;]+)/i);
  const build = ua.match(/appBuild\/(\d+)/i);

  const result = [
    "京东设备字段诊断",
    `请求体长度：${body.length}`,
    `Content-Type：${hasHeader("Content-Type") ? "存在" : "未发现"}`,
    `d_model：${hasField("d_model") ? "存在" : "未发现"}`,
    `d_brand：${hasField("d_brand") ? "存在" : "未发现"}`,
    `uuid：${hasField("uuid") || hasHeader("uuid") ? "存在" : "未发现"}`,
    `eid_token：${hasField("eid_token") || hasHeader("x-api-eid-token") ? "存在" : "未发现"}`,
    `eid：${hasField("eid") ? "存在" : "未发现"}`,
    `osVersion：${hasField("osVersion") ? "存在" : "未发现"}`,
    `iOS版本：${ios ? ios[1].replace(/_/g, ".") : "UA未提供"}`,
    `京东版本：${jd ? jd[1] : "UA未识别"}`,
    `appBuild：${build ? build[1] : "UA未提供"}`
  ].join("\n");

  const last = Number($persistentStore.read("jd_diag_last") || 0);
  const now = Date.now();

  if (now - last > 8000) {
    $notify("京东设备诊断", "", result);
    $persistentStore.write("jd_diag_last", String(now));
  }

  $done({});
}
