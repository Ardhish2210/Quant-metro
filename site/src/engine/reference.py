from math import log, sqrt


def backtest(rows, build, fee=5, slip=3):
    """Daily rows: open, high, low, close, second open, second close."""
    cost = (fee + slip) / 10000
    cash = 100
    units = hedge = position = order = 0
    up = down = atr = 0
    prices, ratios, trades, equity, hold = [], [], [], [], []
    for day, (o, h, l, c, other_open, other_close) in enumerate(rows):
        # Yesterday's decision, today's fill
        if order != position:
            if position:
                for amount in (units * o, hedge * other_open):
                    cash += amount - abs(amount) * cost
                trades.append(dict(entry=start, exit=day, side=position,
                                   profit=cash / initial - 1))
                units = hedge = 0
            else:
                start, initial = day, cash
                stop = o - 2 * atr
                budget = cash / (1 + cost)
                if build == 'pairs':
                    units = order * budget / (2 * o)
                    hedge = -order * budget / (2 * other_open)
                    cash -= budget * cost
                else:
                    units = budget / o
                    cash = 0
            position = order
        equity.append(cash + units * c + hedge * other_close)
        hold.append(100 * c / rows[0][0] / (1 + cost))

        previous = prices[-1] if prices else c
        prices.append(c)
        if build == 'ma' and day >= 49:
            order = int(sum(prices[-20:])/20 > sum(prices[-50:])/50)
        elif build == 'high' and day >= 251:
            order = int(c >= 0.95 * max(prices[-252:]))
        elif build == 'rsi' and day:
            k = min(day, 2)
            up = (up + max(0, c - previous)) / k
            down = (down + max(0, previous - c)) / k
            if day >= 2 and up + down:
                rsi = 100 * up / (up + down)
                if rsi < 10:
                    order = 1
                elif rsi > 70:
                    order = 0
        elif build == 'donchian':
            tr = max(h - l, abs(h - previous), abs(l - previous))
            n = min(day + 1, 14)
            atr = ((n - 1) * atr + tr) / n
            if day >= 20:
                if position:
                    if c <= stop or c < min(r[2] for r in rows[day-10:day]):
                        order = 0
                elif c > max(r[1] for r in rows[day-20:day]):
                    order = 1
        elif build == 'pairs':
            ratios.append(log(c / other_close))
            if day >= 59:
                window = ratios[-60:]
                avg = sum(window) / 60
                sd = sqrt(sum((x - avg)**2 for x in window) / 60)
                z = (window[-1] - avg) / sd if sd > 1e-12 else 0
                if position:
                    if (position == 1 and z >= 0) or (position == -1 and z <= 0):
                        order = 0
                elif z >= 2:
                    order = -1
                elif z <= -2:
                    order = 1

    def stats(first, end):
        base = peak = equity[first-1] if first else 100
        drawdown = 0
        for value in equity[first:end]:
            peak = max(peak, value)
            drawdown = min(drawdown, value / peak - 1)
        done = [t for t in trades if first <= t['exit'] < end]
        wins = sum(t['profit'] > 0 for t in done)
        return dict(net=equity[end-1] / base - 1, drawdown=drawdown,
                    benchmark=hold[end-1] / (hold[first-1] if first else 100) - 1,
                    count=len(done), winRate=wins / len(done) if done else None)

    split = int(len(rows) * 0.7)
    return dict(equity=equity, hold=hold, trades=trades, split=split,
                side=position, train=stats(0, split), test=stats(split, len(rows)))
