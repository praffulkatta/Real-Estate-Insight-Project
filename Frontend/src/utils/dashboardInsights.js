function titleCase(value) {
  return String(value || '')
    .toLowerCase()
    .split(/[\s_-]+/)
    .filter(Boolean)
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join(' ')
}

export function formatCompactInr(value) {
  if (value == null || Number.isNaN(Number(value))) return '—'
  const num = Number(value)
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(1)}Cr`
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)}L`
  return `₹${num.toLocaleString('en-IN')}`
}

export function getOverviewSignals(eda, stats) {
  const priceStats = eda?.price_stats || {}
  const avgYield = stats?.rental_yield_stats?.mean
  const totalAreas = eda?.total_areas || 0
  const topSegmentEntry = Object.entries(eda?.segment_distribution || {}).sort((a, b) => b[1] - a[1])[0]
  const expensiveLead = eda?.top5_expensive?.[0]
  const affordableLead = eda?.top5_affordable?.[0]
  const growthLead = eda?.top5_appreciation?.[0]
  const corr = stats?.price_vs_trend_correlation

  return [
    {
      label: 'Market spread',
      value:
        priceStats.min != null && priceStats.max != null
          ? `${formatCompactInr(priceStats.min)} to ${formatCompactInr(priceStats.max)}`
          : '—',
      note: totalAreas ? `Useful for quickly screening budget fit across ${totalAreas} tracked areas.` : 'Budget coverage becomes clearer when more area data is available.',
    },
    {
      label: 'Dominant segment',
      value: topSegmentEntry ? titleCase(topSegmentEntry[0]) : '—',
      note: topSegmentEntry ? `${topSegmentEntry[1]} localities fall into this segment, so it shapes most buyer options in the city.` : 'Segment mix is not available yet.',
    },
    {
      label: 'Income signal',
      value: avgYield != null ? `${Number(avgYield).toFixed(2)}% avg yield` : 'Yield data limited',
      note: avgYield != null ? 'Higher yield usually supports investors looking for rental backup while holding long term.' : 'Add more rental inputs to improve investor guidance.',
    },
    {
      label: 'Buyer read',
      value: growthLead?.area || expensiveLead?.area || '—',
      note: growthLead
        ? `${growthLead.area} leads long-term growth at ${Number(growthLead.trend_pct).toFixed(1)}%, while ${affordableLead?.area || 'budget areas'} can be checked for value entry.`
        : corr != null
          ? `Price-to-growth correlation is ${corr}, which helps judge whether premium pricing is justified by appreciation.`
          : 'Use the areas table to compare price against long-term growth.',
    },
  ]
}

export function getGraphInsight(key, context = {}) {
  const { eda, stats } = context
  const avgYield = stats?.rental_yield_stats?.mean
  const corr = stats?.price_vs_trend_correlation
  const topGrowth = eda?.top5_appreciation?.[0]
  const topAffordable = eda?.top5_affordable?.[0]
  const topExpensive = eda?.top5_expensive?.[0]
  const topSegmentEntry = Object.entries(eda?.segment_distribution || {}).sort((a, b) => b[1] - a[1])[0]
  const topSegment = topSegmentEntry ? titleCase(topSegmentEntry[0]) : 'the largest segment'

  const map = {
    price_by_segment: {
      summary: `${topSegment} shapes most of the city’s pricing stack.`,
      meaning: 'This graph shows how widely prices vary within each segment, not just the average.',
      buyerTakeaway: 'Use it to see whether a segment offers predictable pricing or wide variation that needs deeper project-level checks.',
    },
    top_expensive: {
      summary: `${topExpensive?.area || 'Premium micro-markets'} set the pricing ceiling for the city.`,
      meaning: 'These are the most expensive localities on a price-per-sqft basis.',
      buyerTakeaway: 'Treat them as premium benchmarks. Buyers should check whether the location premium is backed by growth, access, or lifestyle benefits.',
    },
    top_affordable: {
      summary: `${topAffordable?.area || 'Budget-led areas'} provide the lowest entry points.`,
      meaning: 'These markets help buyers identify neighborhoods with lower upfront capital requirements.',
      buyerTakeaway: 'Good starting points for budget-led screening, but check growth and rental backup before deciding they are true value plays.',
    },
    segment_avg_price: {
      summary: 'Segment averages help compare where the city feels expensive versus accessible.',
      meaning: 'This is the cleanest view of where each market segment sits on average pricing.',
      buyerTakeaway: 'Use it for fast budget fit. Then drill into the areas table to find better-value localities inside each segment.',
    },
    price_distribution: {
      summary: 'The city has a spread of pricing, not a single “normal” level.',
      meaning: 'This chart helps you see whether most areas cluster around a middle band or if the market is heavily skewed by premium pockets.',
      buyerTakeaway: 'A tighter distribution makes budgeting easier. A wider one means area selection has a bigger impact on what you can afford.',
    },
    appreciation_rank: {
      summary: `${topGrowth?.area || 'Leading localities'} are driving long-term appreciation rankings.`,
      meaning: 'This compares localities by available long-term growth data.',
      buyerTakeaway: 'Strong growth can indicate momentum, but buyers should still balance it against entry price and rental support.',
    },
    rental_yield: {
      summary: avgYield != null ? `Average rental yield is around ${Number(avgYield).toFixed(2)}%.` : 'Rental yield is available for part of the market.',
      meaning: 'This shows which segments give better rental income relative to property cost.',
      buyerTakeaway: 'Useful for investors who want holding income, or for buyers who may later rent the unit out.',
    },
    price_vs_appreciation: {
      summary: corr != null ? `Price-to-growth correlation is ${corr}.` : 'This compares pricing with long-term growth.',
      meaning: 'It helps reveal whether higher-priced areas are also delivering stronger appreciation.',
      buyerTakeaway: 'Look for localities with healthy growth without being the most expensive. Those are often the most balanced opportunities.',
    },
    segment_pie: {
      summary: `${topSegment} has the largest share of tracked localities.`,
      meaning: 'This helps you understand what kind of market mix dominates the city.',
      buyerTakeaway: 'A segment-heavy city often gives buyers more choice in that band, which matters when comparing similar budgets.',
    },
    value_score_top: {
      summary: 'This ranks areas using long-term growth and rental yield together.',
      meaning: 'It is a quick signal for markets that combine appreciation potential with rental support.',
      buyerTakeaway: 'These are worth shortlisting first if you want balanced investment-oriented screening before deeper due diligence.',
    },
    heatmap: {
      summary: 'The heatmap shows where segment types cluster across price tiers.',
      meaning: 'It helps you see whether a segment mostly sits in budget, mid, or premium pricing bands.',
      buyerTakeaway: 'Use it to understand whether a segment is broad and flexible or concentrated in a narrow price range.',
    },
  }

  return map[key] || {
    summary: 'This chart highlights an important market pattern.',
    meaning: 'Use it to understand how the city behaves before narrowing to specific areas.',
    buyerTakeaway: 'Shortlist areas only after combining this view with price, growth, and rental context.',
  }
}

export function getAreaBuyerRead(row) {
  const growth = Number(row?.trend_pct ?? 0)
  const yieldPct = Number(row?.rental_yield_pct ?? 0)
  const valueScore = Number(row?.value_score ?? 0)
  const tier = row?.price_tier

  if (valueScore >= 110 && growth >= 100) {
    return {
      label: 'Strong shortlist',
      note: 'Balanced for buyers who want both appreciation potential and rental backup.',
      tone: 'good',
    }
  }

  if (growth >= 130 && tier === 'Budget') {
    return {
      label: 'High-growth value',
      note: 'Worth reviewing for long-term upside with a lower entry point.',
      tone: 'good',
    }
  }

  if (yieldPct >= 4) {
    return {
      label: 'Income-friendly',
      note: 'More suitable for buyers who care about rental support or future leasing.',
      tone: 'warm',
    }
  }

  if (tier === 'Premium' && growth < 80) {
    return {
      label: 'Premium but selective',
      note: 'Check carefully whether the price premium is justified by long-term performance.',
      tone: 'muted',
    }
  }

  return {
    label: 'Needs comparison',
    note: 'Compare this area against nearby localities before deciding it is best value.',
    tone: 'neutral',
  }
}
