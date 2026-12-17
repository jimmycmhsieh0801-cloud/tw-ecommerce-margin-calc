// 非冷凍方案一／二、非蝦皮小舖；5.5% 與 4% 為示例，實際分類及加收依後台填入。
function calcShopeeMargin(sellPrice, costPrice, commPct = 5.5, shipFee = 60, promoPct = 4.0, plan = "pct") {
  const s = Math.max(0, Number(sellPrice) || 0);
  const c = Math.max(0, Number(costPrice) || 0);
  const comm = s * (Math.max(0, Number(commPct) || 0) / 100);
  const promo = s * (Math.max(0, Number(promoPct) || 0) / 100);
  const payFee = (s + Math.max(0, Number(shipFee) || 0)) * 0.025;
  const freeShipFee = (plan === "cap" && s > 99) ? 65 : s * 0.065;
  const totalFee = Math.round(comm + promo) + Math.round(payFee) + Math.round(freeShipFee);
  const feePct = s > 0 ? Math.round((totalFee / s) * 1000) / 10 : 0;
  const netProfit = Math.round(s - c - totalFee);
  const netMargin = s > 0 ? Math.round((netProfit / s) * 1000) / 10 : 0;
  const betterPlan = s <= 99 || s === 1000 ? "兩方案活動費相同" : s > 1000 ? "建議選「每筆65元固定」較省" : "建議選「6.5%比例」較省";
  return { totalFee, feePct, netProfit, netMargin, betterPlan };
}
if (typeof document !== "undefined") {
  const ids = ["sellPrice", "costPrice", "commPct", "shipFee", "promoPct", "freeShipPlan"];
  const baseUrl = "https://jimmycmhsieh0801-cloud.github.io/tw-ecommerce-margin-calc/";
  const params = new URLSearchParams(window.location.search);
  ids.forEach(id => {
    const val = params.get(id);
    const el = document.getElementById(id);
    if (val !== null && el) el.value = val;
  });
  function buildShareUrl() {
    const q = new URLSearchParams();
    ids.forEach(id => q.set(id, document.getElementById(id).value));
    return `${baseUrl}?${q.toString()}`;
  }
  let interactTimer = null;
  function render(fromUser = false) {
    const [s, c, cm, sh, pr, pl] = ids.map(id => document.getElementById(id).value);
    const res = calcShopeeMargin(s, c, cm, sh, pr, pl);
    document.getElementById("platformFeeEl").textContent = `NT$ ${res.totalFee.toLocaleString()}`;
    document.getElementById("feePctEl").textContent = `${res.feePct}%`;
    const np = document.getElementById("netProfitEl");
    np.textContent = `NT$ ${res.netProfit.toLocaleString()}`;
    np.className = "value " + (res.netProfit > 0 ? "good" : "danger");
    document.getElementById("netMarginEl").textContent = `${res.netMargin}%（${res.betterPlan}）`;
    const sellNum = Math.max(1, Number(s) || 0);
    const costNum = Math.max(0, Number(c) || 0);
    const feePctBar = Math.min(100, Math.max(0, (res.totalFee / sellNum) * 100));
    const costPctBar = Math.min(100 - feePctBar, Math.max(0, (costNum / sellNum) * 100));
    const netPctBar = Math.max(0, 100 - feePctBar - costPctBar);
    const feeBar = document.getElementById("segFeeBar");
    const costBar = document.getElementById("segCostBar");
    const netBar = document.getElementById("segNetBar");
    if (feeBar && costBar && netBar) {
      feeBar.style.width = `${feePctBar.toFixed(1)}%`;
      costBar.style.width = `${costPctBar.toFixed(1)}%`;
      netBar.style.width = `${netPctBar.toFixed(1)}%`;
      document.getElementById("legFeePct").textContent = `${feePctBar.toFixed(1)}%`;
      document.getElementById("legCostPct").textContent = `${((costNum / sellNum) * 100).toFixed(1)}%`;
      document.getElementById("legNetPct").textContent = `${res.netMargin}%`;
    }
    try {
      const q = new URLSearchParams();
      ids.forEach(id => q.set(id, document.getElementById(id).value));
      window.history.replaceState(null, "", `?${q.toString()}`);
    } catch (_) {}
    if (fromUser && typeof gtag === "function") {
      clearTimeout(interactTimer);
      interactTimer = setTimeout(() => { gtag("event", "calc_interact", { tool: "tw-ecommerce-margin-calc" }); }, 1500);
    }
  }
  ids.forEach(id => document.getElementById(id).addEventListener("input", () => render(true)));
  const copyBtn = document.getElementById("copyResultBtn");
  if (copyBtn) {
    copyBtn.addEventListener("click", () => {
      const [s, c, cm, sh, pr, pl] = ids.map(id => document.getElementById(id).value);
      const res = calcShopeeMargin(s, c, cm, sh, pr, pl);
      const summary = `【2026 蝦皮 12/11 新制毛利試算】\n售價 NT$${Number(s).toLocaleString()}｜成本 NT$${Number(c).toLocaleString()}\n平台總抽成：NT$${res.totalFee.toLocaleString()} (${res.feePct}%)\n實賺淨利：NT$${res.netProfit.toLocaleString()} (淨利率 ${res.netMargin}%，${res.betterPlan})\n👉 開啟同參數試算結果：${buildShareUrl()}`;
      const done = () => {
        copyBtn.textContent = "✓ 已複製試算摘要與專屬連結！";
        setTimeout(() => { copyBtn.textContent = "📋 一鍵複製試算結果摘要（貼到 Line 群 / Threads 討論）"; }, 2200);
        if (typeof gtag === "function") gtag("event", "copy_result_summary", { tool: "tw-ecommerce-margin-calc" });
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(summary).then(done).catch(() => {});
      }
    });
  }
  render(false);
}
if (typeof module !== "undefined" && module.exports) module.exports = { calcShopeeMargin };
