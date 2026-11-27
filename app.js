function calcShopeeMargin(sellPrice, costPrice, commPct = 5.5, shipFee = 60, promoPct = 4.0, plan = "pct") {
  const s = Math.max(0, Number(sellPrice) || 0);
  const c = Math.max(0, Number(costPrice) || 0);
  const comm = s * (Math.max(0, Number(commPct) || 0) / 100);
  const promo = s * (Math.max(0, Number(promoPct) || 0) / 100);
  const payFee = (s + Math.max(0, Number(shipFee) || 0)) * 0.025;
  const freeShipFee = (plan === "cap" && s > 99) ? 65 : s * 0.065;
  const totalFee = Math.round(comm + promo + payFee + freeShipFee);
  const feePct = s > 0 ? Math.round((totalFee / s) * 1000) / 10 : 0;
  const netProfit = Math.round(s - c - totalFee);
  const netMargin = s > 0 ? Math.round((netProfit / s) * 1000) / 10 : 0;
  const betterPlan = s >= 1000 ? "建議選「65元固定」較省" : "建議選「6.5%比例」較省";
  return { totalFee, feePct, netProfit, netMargin, betterPlan };
}
if (typeof document !== "undefined") {
  const ids = ["sellPrice", "costPrice", "commPct", "shipFee", "promoPct", "freeShipPlan"];
  function render() {
    const [s, c, cm, sh, pr, pl] = ids.map(id => document.getElementById(id).value);
    const res = calcShopeeMargin(s, c, cm, sh, pr, pl);
    document.getElementById("platformFeeEl").textContent = `NT$ ${res.totalFee.toLocaleString()}`;
    document.getElementById("feePctEl").textContent = `${res.feePct}%`;
    const np = document.getElementById("netProfitEl");
    np.textContent = `NT$ ${res.netProfit.toLocaleString()}`;
    np.className = "value " + (res.netProfit > 0 ? "good" : "danger");
    document.getElementById("netMarginEl").textContent = `${res.netMargin}%（${res.betterPlan}）`;
  }
  ids.forEach(id => document.getElementById(id).addEventListener("input", render));
  const copyBtn = document.getElementById("copyResultBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const [s, c, cm, sh, pr, pl] = ids.map(id => document.getElementById(id).value);
      const res = calcShopeeMargin(s, c, cm, sh, pr, pl);
      const summary = `【2026 蝦皮 12/11 新制毛利試算】\n售價 NT$${Number(s).toLocaleString()}｜成本 NT$${Number(c).toLocaleString()}\n平台總抽成：NT$${res.totalFee.toLocaleString()} (${res.feePct}%)\n實賺淨利：NT$${res.netProfit.toLocaleString()} (淨利率 ${res.netMargin}%，${res.betterPlan})\n👉 免費試算：https://jimmycmhsieh0801-cloud.github.io/tw-ecommerce-margin-calc/`;
      const done = () => {
        copyBtn.textContent = "✓ 已複製試算摘要，快去貼上分享！";
        setTimeout(() => { copyBtn.textContent = "📋 一鍵複製試算結果摘要（貼到 Line 群 / Threads 討論）"; }, 2200);
        if (typeof gtag === "function") gtag("event", "copy_result_summary", { tool: "tw-ecommerce-margin-calc" });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(done).catch(() => {});
      }
    });
  }
  render();
}
if (typeof module !== "undefined" && module.exports) module.exports = { calcShopeeMargin };
