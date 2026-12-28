# 📈 Zero → Advanced Trading & Quant Roadmap (12–18 months)

**Golden Rule:** No real money until Phase 6. Knowledge first, survival always.

| Phase | Name | Duration |
|-------|------|----------|
| 0 | Foundations of Markets & Money | 2–3 weeks |
| 1 | Market Analysis (Technical + Fundamental + Derivatives) | 6–8 weeks |
| 2 | Risk Management & Psychology | 3–4 weeks |
| 3 | Paper Trading & Journaling | 8–12 weeks |
| 4 | Quant Foundations — Math, Stats, Python | 8–10 weeks |
| 5 | Strategy Design & Backtesting | 8–10 weeks |
| 6 | Live Trading with Small Capital | Ongoing |
| 7 | Advanced Quant (ML, Derivatives, Portfolio Theory) | 4–6 months |
| 8 | Specialization & Mastery | Ongoing |

---

## Phase 0 — Foundations of Markets & Money (2–3 weeks)

**Learn:**
- What markets, exchanges, brokers, and market makers are
- Asset classes: stocks, bonds, forex, commodities, derivatives, crypto, ETFs
- Order types: market, limit, stop-loss, stop-limit
- Bid-ask spread, margin & leverage, short selling
- Who trades: retail vs institutions vs HFT; indices; bull/bear markets

**Do:**
- Open a paper-trading account (TradingView / broker simulator)
- Watch the market open 20 min/day for 2 weeks

**Resources:**
- [Zerodha Varsity — Modules 1–3 (free)](https://zerodha.com/varsity/)
- [Investopedia — Investopedia 100 / dictionary](https://www.investopedia.com/)
- [The Psychology of Money — Morgan Housel](https://www.amazon.com/s?k=psychology+of+money+morgan+housel)
- [A Random Walk Down Wall Street — Burton Malkiel](https://www.amazon.com/s?k=random+walk+down+wall+street+malkiel)

**Milestone:** Explain bid-ask spread, leverage, and short selling to a friend without notes.

---

## Phase 1 — Market Analysis (6–8 weeks)

### Technical Analysis (4 weeks)
- Candlesticks, support/resistance, trends, breakouts
- Indicators: Moving Averages, RSI, MACD, Bollinger Bands, volume, VWAP, ATR
- Chart patterns, multi-timeframe analysis
- Price first, indicators sparingly

### Fundamental Analysis (2 weeks)
- Reading financial statements (P&L, balance sheet, cash flow)
- Ratios: P/E, ROE, debt/equity, free cash flow
- Valuation & DCF concept, moats, macro (rates, inflation)

### Derivatives Primer (2 weeks)
- Futures basics; options: calls/puts, premium, moneyness
- Greeks intuition; why retail option buyers usually lose

**Resources:**
- [Technical Analysis of the Financial Markets — John Murphy](https://www.amazon.com/s?k=technical+analysis+of+the+financial+markets+murphy)
- [Japanese Candlestick Charting Techniques — Steve Nison](https://www.amazon.com/s?k=japanese+candlestick+charting+techniques+nison)
- [The Intelligent Investor — Benjamin Graham](https://www.amazon.com/s?k=intelligent+investor+benjamin+graham)
- [Zerodha Varsity — Technical Analysis & Options modules](https://zerodha.com/varsity/)
- [Babypips (free, forex/market basics)](https://www.babypips.com/)

**Milestone:** Write a 1-page fundamental thesis AND a 1-page technical view for 3 stocks; compare.

---

## Phase 2 — Risk Management & Psychology (3–4 weeks)

*The phase most beginners skip — and why most lose.*

**Risk:**
- The 1–2% rule, position sizing, ATR/structure-based stops
- Risk-reward ≥ 1:2; expectancy math: E = Win% × AvgWin − Loss% × AvgLoss
- Drawdown math (−50% needs +100%); correlation & concentration limits; leverage discipline

**Psychology:**
- Loss aversion, revenge trading, FOMO
- Checklists, process over outcome

**Resources:**
- [Trading in the Zone — Mark Douglas](https://www.amazon.com/s?k=trading+in+the+zone+mark+douglas)
- [Market Wizards — Jack Schwager](https://www.amazon.com/s?k=market+wizards+schwager)
- [Thinking, Fast and Slow — Daniel Kahneman](https://www.amazon.com/s?k=thinking+fast+and+slow+kahneman)

**Milestone:** Write your one-page Trading Plan (entries, exits, sizing, max risk, drawdown rule, review cadence).

---

## Phase 3 — Paper Trading & Journaling (8–12 weeks)

- Trade your plan on a simulator for 30–60+ trades
- Journal every trade: reason, emotion, screenshot
- Weekly reviews: win rate, expectancy, drawdown, rule violations
- **Success =** >90% plan adherence, positive expectancy, emotional flatness

**Resources:**
- [TradingView (charting + paper trading)](https://www.tradingview.com/)
- [The Daily Trading Coach — Brett Steenbarger](https://www.amazon.com/s?k=daily+trading+coach+steenbarger)

---

## Phase 4 — Quant Foundations (8–10 weeks)

### Statistics (4 weeks)
- Distributions & fat tails, probability, Bayes
- Hypothesis testing, correlation traps
- Time series: stationarity, autocorrelation; linear algebra basics

### Python (6 weeks)
- NumPy, pandas, matplotlib; pulling market data (yfinance)
- Returns (simple/log), CAGR, Sharpe/Sortino, drawdowns
- Mini-projects: MA cross plots, 60/40 portfolio stats, normality study of returns

**Resources:**
- [Kaggle Learn — Python & Pandas (free)](https://www.kaggle.com/learn)
- [Khan Academy — Statistics & Probability (free)](https://www.khanacademy.org/math/statistics-probability)
- [Python for Data Analysis — Wes McKinney](https://www.amazon.com/s?k=python+for+data+analysis+wes+mckinney)
- [QuantStart blog](https://www.quantstart.com/) · [QuantInsti blog](https://blog.quantinsti.com/)
- [yfinance (free market data)](https://pypi.org/project/yfinance/)

**Milestone:** A from-scratch notebook computing returns, equity curve, Sharpe, and max drawdown.

---

## Phase 5 — Strategy Design & Backtesting (8–10 weeks)

**Strategy taxonomy:** trend following, momentum, mean reversion, breakouts, carry, pairs trading, volatility.

**Methodology:** in-sample vs out-of-sample, walk-forward, overfitting/look-ahead/survivorship bias, transaction costs & slippage, Monte Carlo, regime filters.

**Build these 5 backtests (easiest → hardest):**

| # | Strategy | Type | Teaches |
|---|----------|------|---------|
| 1 | Moving-average crossover | Trend-following | The backtest pipeline itself |
| 2 | RSI(2) mean reversion | Mean reversion | Regime dependence — opposite logic to #1 |
| 3 | 52-week-high momentum | Momentum | Classic anomaly with academic backing |
| 4 | Donchian channel breakout | Breakout/trend | ATR stops, whipsaw costs |
| 5 | Cointegrated pairs trading | Statistical arbitrage | Multi-asset signals, z-scores, cointegration |

**Resources:**
- [Quantitative Trading — Ernest Chan](https://www.amazon.com/s?k=quantitative+trading+ernest+chan)
- [Algorithmic Trading — Ernest Chan](https://www.amazon.com/s?k=algorithmic+trading+winning+strategies+ernest+chan)
- [Systematic Trading — Robert Carver](https://www.amazon.com/s?k=systematic+trading+robert+carver)
- [Building Winning Algorithmic Trading Systems — Kevin Davey](https://www.amazon.com/s?k=building+winning+algorithmic+trading+systems+davey)
- [backtesting.py](https://kernc.github.io/backtesting.py/) · [vectorbt](https://vectorbt.dev/)
- [AQR — Trend Following research](https://www.aqr.com/Insights/Research)

**Milestone:** 2 strategies with out-of-sample validation + a written report on where each fails.

---

## Phase 6 — Live Trading with Small Capital (ongoing)

- Only money you can fully afford to lose
- Trade backtested rules exactly; keep journaling
- Compare live slippage vs backtest
- Scale only after 3 profitable, plan-followed months
- Quarterly live-vs-backtest reconciliation

---

## Phase 7 — Advanced Quant (4–6 months)

### 1. Derivatives & Volatility Strategies
- Black-Scholes, Greeks in depth, delta hedging
- Volatility surface, vol trades, structured option strategies

Resources:
- [Option Volatility & Pricing — Sheldon Natenberg](https://www.amazon.com/s?k=option+volatility+and+pricing+natenberg)
- [Trading Option Greeks — Dan Passarelli](https://www.amazon.com/s?k=trading+option+greeks+passarelli)
- [Options, Futures, and Other Derivatives — John Hull](https://www.amazon.com/s?k=options+futures+and+other+derivatives+hull)

### 2. Portfolio Theory & Multi-Strategy
- Markowitz (and its fragility), risk parity
- Kelly criterion sizing, combining uncorrelated strategies

Resources:
- [Active Portfolio Management — Grinold & Kahn](https://www.amazon.com/s?k=active+portfolio+management+grinold+kahn)

### 3. Machine Learning for Trading
- Regression, tree ensembles; purged cross-validation
- Triple-barrier labeling, meta-labeling; why LSTMs overfit markets

Resources:
- [Advances in Financial Machine Learning — Marcos López de Prado](https://www.amazon.com/s?k=advances+in+financial+machine+learning+lopez+de+prado)
- [Andrew Ng — Machine Learning Specialization (Coursera)](https://www.coursera.org/specializations/machine-learning-introduction)

### 4. Market Microstructure & Execution
- Order books, market impact, VWAP/TWAP execution, HFT

Resources:
- [Trading and Exchanges — Larry Harris](https://www.amazon.com/s?k=trading+and+exchanges+larry+harris)

### 5. Statistical Arbitrage & Factor Investing
- Cointegration at scale, PCA-based factor construction
- Fama-French factors, cross-asset momentum and carry

Resources:
- [AQR Research Library](https://www.aqr.com/Insights/Research)

**Milestone:** A multi-strategy portfolio (e.g., momentum + mean reversion, volatility-targeted) with a better Sharpe than either strategy alone.

---

## Phase 8 — Specialization & Mastery (ongoing)

Pick 1–2 tracks:
- Discretionary swing trading
- Systematic retail quant
- Options/volatility income
- Factor investing
- Quant career prep: [Stochastic Calculus for Finance — Shreve](https://www.amazon.com/s?k=stochastic+calculus+for+finance+shreve), [A Practical Guide to Quantitative Finance Interviews — Zhou](https://www.amazon.com/s?k=practical+guide+quantitative+finance+interviews+zhou)

**Lifelong habits:** read AQR / Man Group / Two Sigma research, keep a research journal, re-backtest strategies yearly.

---

## Top 12 Books in Reading Order

1. [The Psychology of Money — Housel](https://www.amazon.com/s?k=psychology+of+money+morgan+housel)
2. [A Random Walk Down Wall Street — Malkiel](https://www.amazon.com/s?k=random+walk+down+wall+street+malkiel)
3. [The Intelligent Investor — Graham](https://www.amazon.com/s?k=intelligent+investor+benjamin+graham)
4. [Technical Analysis of the Financial Markets — Murphy](https://www.amazon.com/s?k=technical+analysis+of+the+financial+markets+murphy)
5. [Trading in the Zone — Douglas](https://www.amazon.com/s?k=trading+in+the+zone+mark+douglas)
6. [Market Wizards — Schwager](https://www.amazon.com/s?k=market+wizards+schwager)
7. [Python for Data Analysis — McKinney](https://www.amazon.com/s?k=python+for+data+analysis+wes+mckinney)
8. [Quantitative Trading — Chan](https://www.amazon.com/s?k=quantitative+trading+ernest+chan)
9. [Systematic Trading — Carver](https://www.amazon.com/s?k=systematic+trading+robert+carver)
10. [Option Volatility & Pricing — Natenberg](https://www.amazon.com/s?k=option+volatility+and+pricing+natenberg)
11. [Options, Futures, and Other Derivatives — Hull](https://www.amazon.com/s?k=options+futures+and+other+derivatives+hull)
12. [Advances in Financial Machine Learning — López de Prado](https://www.amazon.com/s?k=advances+in+financial+machine+learning+lopez+de+prado)

## Best Free Resources

- [Zerodha Varsity](https://zerodha.com/varsity/)
- [Investopedia](https://www.investopedia.com/)
- [Babypips](https://www.babypips.com/)
- [Khan Academy — Statistics](https://www.khanacademy.org/math/statistics-probability)
- [Kaggle Learn](https://www.kaggle.com/learn)
- [Coursera — Financial Markets (Robert Shiller)](https://www.coursera.org/learn/financial-markets-global)
- [Coursera — Machine Learning (Andrew Ng)](https://www.coursera.org/specializations/machine-learning-introduction)
- [QuantStart](https://www.quantstart.com/) · [QuantInsti Blog](https://blog.quantinsti.com/)
- [AQR Research Library](https://www.aqr.com/Insights/Research)
- [TradingView](https://www.tradingview.com/)

**The 3 rules that matter most:** max 1–2% risk per trade, journal everything, and no real money until you've proven expectancy on paper.
