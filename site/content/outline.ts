// Written by scripts/prepare-outline.ts. Do not edit. Run "npm run outline" after changing a title or a term.
import type { Outline } from './model.ts'

export const outline: Outline[] = [
 {
  "title": "Foundations of Markets & Money",
  "duration": "2–3 weeks",
  "lessons": [
   {
    "id": "spread",
    "title": "The bid-ask spread",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "market-plumbing",
    "title": "Who handles your order?",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "asset-classes",
    "title": "What do you actually own?",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "order-types",
    "title": "Order types: choose price or speed",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "margin-leverage",
    "title": "Trading with borrowed money",
    "phase": 0,
    "lab": "margin"
   },
   {
    "id": "short-selling",
    "title": "Short selling: sell first, buy later",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "market-index",
    "title": "What is a market index?",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "trading-costs",
    "title": "The hidden costs of trading",
    "phase": 0,
    "lab": "book"
   },
   {
    "id": "compound-value",
    "title": "How money grows over time",
    "phase": 0,
    "lab": "company"
   },
   {
    "id": "beating-the-market",
    "title": "Did you beat the market?",
    "phase": 0,
    "lab": "random"
   }
  ]
 },
 {
  "title": "Market Analysis",
  "duration": "6–8 weeks",
  "lessons": [
   {
    "id": "candlesticks",
    "title": "How to read a candlestick",
    "phase": 1,
    "lab": "candle"
   },
   {
    "id": "price-structure",
    "title": "Trends, support and breakouts",
    "phase": 1,
    "lab": "candle"
   },
   {
    "id": "trend-momentum",
    "title": "Moving averages, RSI and MACD",
    "phase": 1,
    "lab": "indicators"
   },
   {
    "id": "range-volume",
    "title": "Volume, VWAP, ATR and Bollinger Bands",
    "phase": 1,
    "lab": "indicators"
   },
   {
    "id": "chart-evidence",
    "title": "Can a random chart fool you?",
    "phase": 1,
    "lab": "random"
   },
   {
    "id": "financial-statements",
    "title": "Profit, balance sheet and cash flow",
    "phase": 1,
    "lab": "company"
   },
   {
    "id": "company-ratios",
    "title": "Company ratios: P/E, ROE and debt",
    "phase": 1,
    "lab": "company"
   },
   {
    "id": "discounted-cash-flow",
    "title": "DCF: what future cash is worth today",
    "phase": 1,
    "lab": "company"
   },
   {
    "id": "bond-yields",
    "title": "Bonds, interest rates and inflation",
    "phase": 1,
    "lab": "company"
   },
   {
    "id": "futures-options",
    "title": "Futures and options: promise or choice?",
    "phase": 1,
    "lab": "options"
   },
   {
    "id": "option-payoffs",
    "title": "What an option pays you",
    "phase": 1,
    "lab": "options"
   }
  ]
 },
 {
  "title": "Risk Management & Psychology",
  "duration": "3–4 weeks",
  "lessons": [
   {
    "id": "position-sizing",
    "title": "How many shares should you buy?",
    "phase": 2,
    "lab": "sizing"
   },
   {
    "id": "expectancy",
    "title": "What does an average trade earn?",
    "phase": 2,
    "lab": "paths"
   },
   {
    "id": "drawdown-recovery",
    "title": "Why losses are hard to win back",
    "phase": 2,
    "lab": "paths"
   },
   {
    "id": "concentration-risk",
    "title": "When three trades are really one bet",
    "phase": 2,
    "lab": "margin"
   },
   {
    "id": "risk-of-ruin",
    "title": "Can you survive a losing streak?",
    "phase": 2,
    "lab": "paths"
   },
   {
    "id": "trading-biases",
    "title": "Fear, greed and other mind traps",
    "phase": 2,
    "lab": "desk"
   },
   {
    "id": "trading-plan",
    "title": "Write a one-page trading plan",
    "phase": 2,
    "lab": "sizing"
   }
  ]
 },
 {
  "title": "Paper Trading & Journaling",
  "duration": "8–12 weeks",
  "lessons": [
   {
    "id": "paper-setup",
    "title": "Set up your practice account",
    "phase": 3,
    "lab": "desk"
   },
   {
    "id": "trade-journal",
    "title": "Keep a trade journal",
    "phase": 3,
    "lab": "desk"
   },
   {
    "id": "weekly-review",
    "title": "Review your week honestly",
    "phase": 3,
    "lab": "desk"
   },
   {
    "id": "paper-readiness",
    "title": "Are you ready to move on?",
    "phase": 3,
    "lab": "desk"
   }
  ]
 },
 {
  "title": "Quant foundations",
  "duration": "8–10 weeks",
  "lessons": [
   {
    "id": "quant-first-cell",
    "title": "Your first Python code",
    "phase": 4,
    "lab": "candle"
   },
   {
    "id": "quant-tail-shapes",
    "title": "What the average leaves out",
    "phase": 4,
    "lab": "paths"
   },
   {
    "id": "quant-bayes-alarm",
    "title": "Bayes: how much to trust an alarm",
    "phase": 4,
    "lab": "paths"
   },
   {
    "id": "quant-noise-budget",
    "title": "Skill or luck? Testing a result",
    "phase": 4,
    "lab": "hacking"
   },
   {
    "id": "quant-market-slope",
    "title": "Correlation and regression",
    "phase": 4,
    "lab": "pairs"
   },
   {
    "id": "quant-time-memory",
    "title": "Do prices remember yesterday?",
    "phase": 4,
    "lab": "indicators"
   },
   {
    "id": "quant-shared-walk",
    "title": "Two prices that move together",
    "phase": 4,
    "lab": "pairs"
   },
   {
    "id": "quant-matrix-mix",
    "title": "Vectors and matrices for portfolios",
    "phase": 4,
    "lab": "frontier"
   },
   {
    "id": "quant-clean-bars",
    "title": "Get and clean price data",
    "phase": 4,
    "lab": "candle"
   },
   {
    "id": "quant-growth-chain",
    "title": "Simple returns, log returns and CAGR",
    "phase": 4,
    "lab": "paths"
   },
   {
    "id": "quant-risk-scorecard",
    "title": "Sharpe, Sortino and drawdown",
    "phase": 4,
    "lab": "paths"
   },
   {
    "id": "quant-cross-picture",
    "title": "Project: plot two moving averages",
    "phase": 4,
    "lab": "indicators"
   },
   {
    "id": "quant-balanced-diary",
    "title": "Project: build a 60/40 portfolio",
    "phase": 4,
    "lab": "frontier"
   },
   {
    "id": "quant-bell-audit",
    "title": "Project: do returns fit a bell curve?",
    "phase": 4,
    "lab": "random"
   },
   {
    "id": "quant-auditable-notebook",
    "title": "Project: put it all in one notebook",
    "phase": 4,
    "lab": "backtest"
   }
  ]
 },
 {
  "title": "Strategy design and backtesting",
  "duration": "8–10 weeks",
  "lessons": [
   {
    "id": "research-family-map",
    "title": "Strategy types, and why each might work",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-clock-audit",
    "title": "How a backtest can cheat",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-forward-folds",
    "title": "Test on data you have not seen",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-search-tax",
    "title": "Overfitting: when luck looks like skill",
    "phase": 5,
    "lab": "hacking"
   },
   {
    "id": "research-turnover-bill",
    "title": "Add fees and slippage to your test",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-block-paths",
    "title": "Monte Carlo: one strategy, many futures",
    "phase": 5,
    "lab": "paths"
   },
   {
    "id": "research-regime-gate",
    "title": "Market regimes: calm or stormy?",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-build-averages",
    "title": "Build 1: moving-average crossover",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-build-rebound",
    "title": "Build 2: buy a sharp fall with RSI(2)",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-build-high",
    "title": "Build 3: momentum near a 52-week high",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-build-channel",
    "title": "Build 4: Donchian channel breakout",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-build-spread",
    "title": "Build 5: trade a pair of shares",
    "phase": 5,
    "lab": "backtest"
   },
   {
    "id": "research-two-verdicts",
    "title": "Write an honest test report",
    "phase": 5,
    "lab": "backtest"
   }
  ]
 },
 {
  "title": "Live Trading with Small Capital",
  "duration": "Ongoing",
  "lessons": [
   {
    "id": "pilot-readiness-checklist",
    "title": "Are you ready for real money?",
    "phase": 6,
    "lab": "sizing"
   },
   {
    "id": "pilot-shadow-journal",
    "title": "Follow your tested rules exactly",
    "phase": 6,
    "lab": "desk"
   },
   {
    "id": "pilot-slippage-ledger",
    "title": "Compare real prices with your test",
    "phase": 6,
    "lab": "book"
   },
   {
    "id": "pilot-stop-and-reconcile",
    "title": "Know when to stop: the kill switch",
    "phase": 6,
    "lab": "desk"
   },
   {
    "id": "pilot-quarterly-scale-gate",
    "title": "When should you trade bigger?",
    "phase": 6,
    "lab": "backtest"
   }
  ]
 },
 {
  "title": "Advanced Quant",
  "duration": "4–6 months",
  "lessons": [
   {
    "id": "quant-two-branch-replication",
    "title": "Price an option with a simple tree",
    "phase": 7,
    "lab": "options"
   },
   {
    "id": "quant-black-scholes-benchmark",
    "title": "The Black–Scholes formula, piece by piece",
    "phase": 7,
    "lab": "options"
   },
   {
    "id": "quant-greek-hedge-drift",
    "title": "The Greeks and delta hedging",
    "phase": 7,
    "lab": "hedge"
   },
   {
    "id": "quant-volatility-map",
    "title": "Implied volatility and the volatility surface",
    "phase": 7,
    "lab": "options"
   },
   {
    "id": "quant-volatility-trade-legs",
    "title": "Trade the size of a move, not its direction",
    "phase": 7,
    "lab": "options"
   },
   {
    "id": "quant-fragile-frontier",
    "title": "Markowitz: the best mix, and why it breaks",
    "phase": 7,
    "lab": "frontier"
   },
   {
    "id": "quant-market-prior",
    "title": "Beta, CAPM and adding your own view",
    "phase": 7,
    "lab": "frontier"
   },
   {
    "id": "quant-risk-budget-tail",
    "title": "Risk parity, VaR and CVaR",
    "phase": 7,
    "lab": "paths"
   },
   {
    "id": "quant-kelly-compounding",
    "title": "Kelly: how big should a bet be?",
    "phase": 7,
    "lab": "kelly"
   },
   {
    "id": "quant-combine-and-target",
    "title": "Combine two strategies in one account",
    "phase": 7,
    "lab": "backtest"
   },
   {
    "id": "quant-feature-to-forecast",
    "title": "Machine learning: from data to a forecast",
    "phase": 7,
    "lab": "overfit"
   },
   {
    "id": "quant-purge-label-windows",
    "title": "Purged cross-validation: stop data leaks",
    "phase": 7,
    "lab": "leakage"
   },
   {
    "id": "quant-barrier-and-veto",
    "title": "Triple-barrier labels and meta-labelling",
    "phase": 7,
    "lab": "desk"
   },
   {
    "id": "quant-sequence-memory",
    "title": "LSTMs: networks with a memory",
    "phase": 7,
    "lab": "leakage"
   },
   {
    "id": "quant-queue-and-inventory",
    "title": "Order books and market making",
    "phase": 7,
    "lab": "maker"
   },
   {
    "id": "quant-slicing-shortfall",
    "title": "VWAP, TWAP and the cost of a big order",
    "phase": 7,
    "lab": "slice"
   },
   {
    "id": "quant-pair-search",
    "title": "Finding pairs among thousands of shares",
    "phase": 7,
    "lab": "pairs"
   },
   {
    "id": "quant-moving-hedge-ratio",
    "title": "Kalman filter: a hedge that updates itself",
    "phase": 7,
    "lab": "pairs"
   },
   {
    "id": "quant-pca-and-style",
    "title": "Factors: what moves many shares at once",
    "phase": 7,
    "lab": "frontier"
   },
   {
    "id": "quant-carry-and-momentum",
    "title": "Momentum and carry across markets",
    "phase": 7,
    "lab": "backtest"
   }
  ]
 },
 {
  "title": "Specialization & Mastery",
  "duration": "Ongoing",
  "lessons": [
   {
    "id": "mastery-swing-casebook",
    "title": "Swing trading: you make each decision",
    "phase": 8,
    "lab": "desk"
   },
   {
    "id": "mastery-system-replay",
    "title": "Systematic trading: let rules decide",
    "phase": 8,
    "lab": "backtest"
   },
   {
    "id": "mastery-volatility-income",
    "title": "Options income: what you promise in return",
    "phase": 8,
    "lab": "options"
   },
   {
    "id": "mastery-factor-mandate",
    "title": "Factor investing: set your rules first",
    "phase": 8,
    "lab": "company"
   },
   {
    "id": "mastery-brownian-clock",
    "title": "Quant careers: Brownian motion",
    "phase": 8,
    "lab": "paths"
   },
   {
    "id": "mastery-ito-correction",
    "title": "Itô’s lemma: the extra term",
    "phase": 8,
    "lab": "kelly"
   },
   {
    "id": "mastery-pricing-interview",
    "title": "Risk-neutral pricing for interviews",
    "phase": 8,
    "lab": "hedge"
   },
   {
    "id": "mastery-puzzle-bench",
    "title": "Interview puzzles, step by step",
    "phase": 8,
    "lab": "random"
   },
   {
    "id": "mastery-research-renewal",
    "title": "Keep learning and retest every year",
    "phase": 8,
    "lab": "backtest"
   }
  ]
 }
]

export const terms = ["Alpha","Arbitrage","Ask","ATR","Autocorrelation","Backtest","Balance sheet","Basis point","Bear market","Benchmark","Beta","Bid","Bid-ask spread","Black–Litterman","Black–Scholes","Bollinger Bands","Bond","Breakout","Broker","Brownian motion","Bull market","CAGR","Call option","Candlestick","CAPM","Carry","Cash flow","Clearing","Cointegration","Commodity","Compounding","Concentration","Confidence interval","Correlation","Covariance","Cryptoasset","CVaR","DCF","Debt-to-equity","Delta","Delta hedge","Derivative","Donchian channel","Drawdown","ETF","Exchange","Expectancy","Factor","Fat tails","Feature","Fill","FOMO","Forex","Free cash flow","Futures contract","Gamma","Greeks","HFT","Hypothesis","Implementation shortfall","Implied volatility","Index","Inflation","In-sample","Journal","Kalman filter","Kelly criterion","Kill switch","Kurtosis","Leverage","Limit order","Liquidity","Log return","Look-ahead bias","Loss aversion","MACD","Margin","Margin call","Market impact","Market maker","Market order","Mean","Mean reversion","Median","Meta-labelling","Momentum","Moneyness","Monte Carlo","Moving average","Open interest","Option premium","Order book","Out-of-sample","Overfitting","Paper trading","PCA","P/E","P-hacking","P&L","Position sizing","Purged cross-validation","Put option","P-value","Realised volatility","Reconciliation","Regime","Regression","Resistance","Revenge trading","Risk-neutral pricing","Risk of ruin","Risk parity","R multiple","ROE","RSI","Sharpe ratio","Short selling","Skewness","Slippage","Sortino ratio","Standard deviation","Stationarity","Stock","Stop-limit order","Stop-loss order","Strike","Support","Survivorship bias","Theta","Trend","Triple-barrier label","TWAP","Underlying","VaR","Variance","Vega","Volatility","Volatility clustering","Volatility surface","Volume","VWAP","Walk-forward test","Win rate","Yield curve","Z-score"]
