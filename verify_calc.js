const assert = require("assert");
const { calcShopeeMargin } = require("./app.js");
// 1000元, 成本500, 成交5%, 運費60, 促銷0%, 6.5% -> 50 + 26.5 + 65 = 141.5 -> 142
const r = calcShopeeMargin(1000, 500, 5, 60, 0, "pct");
assert.strictEqual(r.totalFee, 142);
assert.strictEqual(r.netProfit, 358);
console.log("ECOM_MARGIN_TESTS_PASSED");
