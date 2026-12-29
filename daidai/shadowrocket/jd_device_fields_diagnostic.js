
// Shadowrocket 最小运行诊断
var url = $request && $request.url ? $request.url : "";
var host = "";

try {
  host = url.split("/")[2] || "";
} catch (e) {}

$notify(
  "京东脚本运行测试",
  "已捕获请求",
  "域名：" + host + "\n脚本已执行。"
);

$done({});
