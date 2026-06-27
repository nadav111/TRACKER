/**
 * Portfolio calculation engine.
 * All amounts normalised to USD (assumption: 1:1 for non-USD in MVP).
 */

function buildPortfolio(transactions) {
  // ── 1. Aggregate holdings with FIFO average cost ────────────────────────
  const holdingsMap = {}; // symbol → { quantity, totalCost, avgCost, currency }

  for (const tx of transactions) {
    const { symbol, type, quantity, price, currency } = tx;

    if (!holdingsMap[symbol]) {
      holdingsMap[symbol] = { quantity: 0, totalCost: 0, currency };
    }

    const h = holdingsMap[symbol];

    if (type === 'buy') {
      h.totalCost += quantity * price;
      h.quantity += quantity;
    } else {
      // sell: reduce quantity, reduce cost proportionally
      const sellRatio = quantity / h.quantity;
      h.totalCost -= h.totalCost * sellRatio;
      h.quantity -= quantity;
    }

    // Clamp rounding errors
    if (h.quantity < 1e-9) { h.quantity = 0; h.totalCost = 0; }
  }

  // ── 2. Build holdings array (only positions with quantity > 0) ───────────
  // We use the last known price (last buy price) as current price in MVP
  // (no live feed). Assumption: last transaction price ≈ current price.
  const lastPriceMap = {};
  for (const tx of transactions) {
    if (tx.type === 'buy') lastPriceMap[tx.symbol] = tx.price;
  }
  // sell price can also be latest
  for (const tx of transactions) {
    if (tx.type === 'sell') {
      if (!lastPriceMap[tx.symbol] || new Date(tx.date) >= new Date()) {
        lastPriceMap[tx.symbol] = tx.price;
      }
    }
  }

  const holdings = Object.entries(holdingsMap)
    .filter(([, h]) => h.quantity > 0)
    .map(([symbol, h]) => {
      const avgCost = h.quantity > 0 ? h.totalCost / h.quantity : 0;
      const currentPrice = lastPriceMap[symbol] || avgCost;
      const marketValue = h.quantity * currentPrice;
      const costBasis = h.totalCost;
      const unrealizedPnL = marketValue - costBasis;
      const unrealizedPnLPct = costBasis > 0 ? (unrealizedPnL / costBasis) * 100 : 0;

      return {
        symbol,
        quantity: parseFloat(h.quantity.toFixed(6)),
        avgCost: parseFloat(avgCost.toFixed(4)),
        currentPrice: parseFloat(currentPrice.toFixed(4)),
        marketValue: parseFloat(marketValue.toFixed(2)),
        costBasis: parseFloat(costBasis.toFixed(2)),
        unrealizedPnL: parseFloat(unrealizedPnL.toFixed(2)),
        unrealizedPnLPct: parseFloat(unrealizedPnLPct.toFixed(2)),
        currency: h.currency,
      };
    });

  // ── 3. Portfolio summary ─────────────────────────────────────────────────
  const totalMarketValue = holdings.reduce((s, h) => s + h.marketValue, 0);
  const totalCostBasis   = holdings.reduce((s, h) => s + h.costBasis, 0);
  const totalUnrealizedPnL = totalMarketValue - totalCostBasis;
  const totalReturnPct = totalCostBasis > 0
    ? (totalUnrealizedPnL / totalCostBasis) * 100
    : 0;

  // ── 4. Allocation ────────────────────────────────────────────────────────
  const allocation = holdings.map(h => ({
    symbol: h.symbol,
    value: h.marketValue,
    pct: totalMarketValue > 0
      ? parseFloat(((h.marketValue / totalMarketValue) * 100).toFixed(2))
      : 0,
  })).sort((a, b) => b.value - a.value);

  // ── 5. Risk signals ──────────────────────────────────────────────────────
  const risks = [];

  // Concentration risk: any single holding > 40%
  allocation.forEach(a => {
    if (a.pct > 40) {
      risks.push({
        type: 'concentration',
        severity: 'high',
        message: `${a.symbol} מהווה ${a.pct}% מהתיק — ריכוזיות גבוהה`,
      });
    } else if (a.pct > 25) {
      risks.push({
        type: 'concentration',
        severity: 'medium',
        message: `${a.symbol} מהווה ${a.pct}% מהתיק — שים לב לריכוזיות`,
      });
    }
  });

  // Diversification: fewer than 4 holdings
  if (holdings.length < 4) {
    risks.push({
      type: 'diversification',
      severity: 'medium',
      message: `התיק מכיל ${holdings.length} נכסים בלבד — פיזור נמוך`,
    });
  }

  // ── 6. Scenarios ─────────────────────────────────────────────────────────
  const scenarios = [
    {
      label: 'ירידה של 10%',
      drop: 10,
      newValue: parseFloat((totalMarketValue * 0.9).toFixed(2)),
      loss: parseFloat((totalMarketValue * 0.1).toFixed(2)),
    },
    {
      label: 'ירידה של 20%',
      drop: 20,
      newValue: parseFloat((totalMarketValue * 0.8).toFixed(2)),
      loss: parseFloat((totalMarketValue * 0.2).toFixed(2)),
    },
    {
      label: 'ירידה של 30%',
      drop: 30,
      newValue: parseFloat((totalMarketValue * 0.7).toFixed(2)),
      loss: parseFloat((totalMarketValue * 0.3).toFixed(2)),
    },
  ];

  // ── 7. Text insights ─────────────────────────────────────────────────────
  const insights = generateInsights(holdings, allocation, totalMarketValue);

  return {
    summary: {
      totalMarketValue: parseFloat(totalMarketValue.toFixed(2)),
      totalCostBasis: parseFloat(totalCostBasis.toFixed(2)),
      totalUnrealizedPnL: parseFloat(totalUnrealizedPnL.toFixed(2)),
      totalReturnPct: parseFloat(totalReturnPct.toFixed(2)),
      numberOfHoldings: holdings.length,
      numberOfTransactions: transactions.length,
    },
    holdings,
    allocation,
    risks,
    scenarios,
    insights,
  };
}

// ── Known ETF/sector metadata ─────────────────────────────────────────────
const SECTOR_MAP = {
  VOO: 'מדד S&P 500',
  SPY: 'מדד S&P 500',
  QQQ: 'מדד נאסד"ק / טכנולוגיה',
  QQQM: 'מדד נאסד"ק / טכנולוגיה',
  IWM: 'מדד ראסל 2000 (small-cap)',
  DIA: 'מדד דאו ג\'ונס',
  VTI: 'שוק המניות האמריקאי הכולל',
  VXUS: 'מניות בינלאומיות (לא ארה"ב)',
  EFA: 'מניות שווקים מפותחים',
  EEM: 'שווקים מתעוררים',
  GLD: 'זהב',
  SLV: 'כסף',
  TLT: 'אג"ח ארה"ב לטווח ארוך',
  BND: 'אג"ח כולל',
  ARKK: 'קרן ARK / טכנולוגיה חדשנית',
  TSLA: 'טסלה (מניה)',
  AAPL: 'אפל (מניה)',
  MSFT: 'מיקרוסופט (מניה)',
  NVDA: 'NVIDIA (מניה)',
  AMZN: 'אמזון (מניה)',
  GOOGL: 'אלפבית/גוגל (מניה)',
};

const US_INDEX_ETFS = new Set(['VOO','SPY','QQQ','QQQM','IWM','DIA','VTI']);
const TECH_ETFS     = new Set(['QQQ','QQQM','ARKK']);
const INTL_ETFS     = new Set(['VXUS','EFA','EEM']);
const BOND_ETFS     = new Set(['TLT','BND','AGG','SHY']);
const COMMODITY     = new Set(['GLD','SLV','GSG']);

function generateInsights(holdings, allocation, totalMarketValue) {
  if (holdings.length === 0) return ['אין אחזקות לניתוח'];

  const insights = [];
  const symbols = holdings.map(h => h.symbol);

  // Geographic exposure
  const usIndexWeight = allocation
    .filter(a => US_INDEX_ETFS.has(a.symbol))
    .reduce((s, a) => s + a.pct, 0);

  if (usIndexWeight > 60) {
    insights.push(`התיק שלך מרוכז בעיקר במדדי ארה"ב (${usIndexWeight.toFixed(1)}% מהתיק)`);
  }

  // Tech exposure
  const techWeight = allocation
    .filter(a => TECH_ETFS.has(a.symbol))
    .reduce((s, a) => s + a.pct, 0);

  if (techWeight > 30) {
    insights.push(`יש חשיפה גבוהה לסקטור הטכנולוגיה (${techWeight.toFixed(1)}% דרך QQQ/ARKK)`);
  }

  // International diversification
  const intlWeight = allocation
    .filter(a => INTL_ETFS.has(a.symbol))
    .reduce((s, a) => s + a.pct, 0);

  if (intlWeight < 10 && holdings.length > 2) {
    insights.push('החשיפה לשוקי חו"ל (מחוץ לארה"ב) נמוכה — שקול פיזור גיאוגרפי');
  } else if (intlWeight > 0) {
    insights.push(`יש חשיפה בינלאומית של ${intlWeight.toFixed(1)}% — פיזור גיאוגרפי סביר`);
  }

  // Bond exposure
  const bondWeight = allocation
    .filter(a => BOND_ETFS.has(a.symbol))
    .reduce((s, a) => s + a.pct, 0);

  if (bondWeight === 0) {
    insights.push('אין חשיפה לאג"ח — התיק כולו במניות/מדדי מניות');
  }

  // Top holding dominance
  if (allocation.length > 0 && allocation[0].pct > 50) {
    insights.push(`${allocation[0].symbol} הוא הנכס הדומיננטי עם ${allocation[0].pct}% מהתיק`);
  }

  // Single stocks
  const singleStocks = symbols.filter(s => !US_INDEX_ETFS.has(s) && !TECH_ETFS.has(s) &&
    !INTL_ETFS.has(s) && !BOND_ETFS.has(s) && !COMMODITY.has(s));
  if (singleStocks.length > 0) {
    insights.push(`התיק כולל מניות בודדות: ${singleStocks.join(', ')} — סיכון ספציפי לחברה`);
  }

  // Number of holdings
  if (holdings.length >= 8) {
    insights.push(`התיק מפוזר על פני ${holdings.length} נכסים — פיזור טוב`);
  } else if (holdings.length <= 2) {
    insights.push(`התיק מכיל ${holdings.length} נכסים בלבד — שקול הרחבה לצורך פיזור`);
  }

  if (insights.length === 0) {
    insights.push('התיק נראה מאוזן — המשך לעקוב אחר הביצועים');
  }

  return insights;
}

module.exports = { buildPortfolio };
