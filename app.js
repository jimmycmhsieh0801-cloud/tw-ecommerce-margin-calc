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
  render();
}
if (typeof module !== "undefined" && module.exports) module.exports = { calcShopeeMargin };
