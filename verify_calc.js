const assert = require("assert");
const { calcShopeeMargin } = require("./app.js");
// 1000元, 成本500, 成交5%, 運費60, 促銷0%, 6.5% -> 50 + 26.5 + 65 = 141.5 -> 142
const r = calcShopeeMargin(1000, 500, 5, 60, 0, "pct");
assert.strictEqual(r.totalFee, 142);
assert.strictEqual(r.netProfit, 358);
console.log("ECOM_MARGIN_TESTS_PASSED");

// 官方分段門檻與兩方案交點；不將 65 元誤作比例封頂。
for (const price of [1, 99, 100, 500, 1000, 2000]) {
 const pct = calcShopeeMargin(price, 0, 0, 0, 0, "pct");
 const fixed = calcShopeeMargin(price, 0, 0, 0, 0, "cap");
 assert.strictEqual(pct.totalFee, Math.round(price * .025) + Math.round(price * .065));
 assert.strictEqual(fixed.totalFee, Math.round(price * .025) + Math.round(price <= 99 ? price * .065 : 65));
 if (price <= 99 || price === 1000) assert.strictEqual(fixed.betterPlan, "兩方案活動費相同");
}
console.log("OFFICIAL_PLAN_BOUNDARIES_PASSED");

assert.strictEqual(calcShopeeMargin(99, 0, 0, 0, 0, "pct").totalFee, 8); // 2 + 6, not round(8.91)
