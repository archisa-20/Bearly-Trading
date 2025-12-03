import { useState } from 'react';
import Layout from '../components/Layout';

export default function Learn() {
  const mockModules = [
    {
      id: 1,
      title: 'Introduction to Stock Trading',
      description: 'Learn the basics of stock markets, how trading works, and essential terminology every trader should know.',
      difficulty: 'beginner',
      duration: '25 min',
      content: [
        { 
          subtitle: 'What is Stock Trading?', 
          text: 'Stock trading involves buying and selling shares of publicly traded companies. When you buy stock, you become a partial owner of that company, holding a stake in its assets and future earnings. Your profit potential comes from two sources: capital appreciation (when the stock price increases) and dividends (periodic payments companies make to shareholders). For example, if you buy 100 shares of a company at $50 per share and the price rises to $60, you\'ve made a $1,000 profit (before fees and taxes). Stock trading can be done as day trading (buying and selling within the same day), swing trading (holding for days or weeks), or long-term investing (holding for years). Each approach requires different skills, time commitments, and risk tolerances. Understanding your goals and available time is crucial before you begin trading.'
        },
        { 
          subtitle: 'History of Stock Markets', 
          text: 'Stock markets have existed for centuries, with the Amsterdam Stock Exchange, founded in 1602, being the first formal stock market. The New York Stock Exchange (NYSE) was founded in 1792 under a buttonwood tree on Wall Street, where 24 stockbrokers signed the Buttonwood Agreement. Today, major exchanges include NYSE, NASDAQ, London Stock Exchange, Tokyo Stock Exchange, and Shanghai Stock Exchange. The evolution from physical trading floors with hand signals and paper tickets to electronic trading systems has revolutionized market accessibility. Modern retail investors can now trade stocks from their phones in milliseconds, democratizing access that was once limited to wealthy individuals and institutions. Understanding this evolution helps you appreciate the tools and opportunities available today.'
        },
        { 
          subtitle: 'How Stock Markets Work', 
          text: 'Stock markets are exchanges where buyers and sellers meet to trade shares. Think of it like an auction house that\'s open during specific hours (usually 9:30 AM to 4:00 PM EST for U.S. markets). Prices are determined by supply and demand - when more people want to buy a stock than sell it, the price goes up. Conversely, when more want to sell than buy, the price drops. Market makers and specialists facilitate trades by maintaining bid (buy) and ask (sell) prices, ensuring liquidity. The spread between bid and ask represents their profit. Trading happens electronically through computerized matching systems that connect buyers with sellers in microseconds. Extended hours trading (pre-market 4-9:30 AM and after-hours 4-8 PM EST) allows trading outside regular hours but typically has lower volume and wider spreads. Understanding market structure helps you time your trades better and avoid costly mistakes like trading during low-liquidity periods.'
        },
        { 
          subtitle: 'Stock Exchanges and Indexes', 
          text: 'Different exchanges specialize in different types of companies. The NYSE traditionally lists large, established companies (blue chips), while NASDAQ focuses on technology and growth companies. Stock indexes track the performance of groups of stocks to measure overall market health. The S&P 500 tracks 500 large U.S. companies and is considered the best gauge of the overall U.S. stock market. The Dow Jones Industrial Average follows 30 major companies, while the NASDAQ Composite includes all NASDAQ-listed stocks. Understanding indexes helps you gauge market sentiment and compare your portfolio performance. When news mentions "the market is up," they\'re usually referring to major indexes. Many traders use index performance to confirm trends before making individual stock trades.'
        },
        { 
          subtitle: 'Key Terms to Know', 
          text: 'Building your trading vocabulary is essential. Stocks (also called shares or equities) represent ownership units in a company. The Ticker Symbol is a unique 1-5 letter code identifying each stock (e.g., AAPL for Apple, TSLA for Tesla). Bid price is what buyers are willing to pay, while Ask price is what sellers want to receive. The difference is the spread. Volume shows how many shares traded in a period - high volume indicates strong interest and better liquidity. Market Capitalization (market cap) is the total value of all shares, calculated by multiplying share price by shares outstanding. Companies are classified as large-cap (over $10B), mid-cap ($2-10B), or small-cap (under $2B). Volatility measures price swings - high volatility means bigger price changes and higher risk. Liquidity refers to how easily you can buy or sell without affecting the price. Blue chip stocks are shares of large, established, financially sound companies with a history of reliable performance. Understanding these terms is like learning a new language - it takes time but becomes second nature with practice.'
        },
        { 
          subtitle: 'Types of Stock Ownership', 
          text: 'Common stock is what most traders buy, giving you voting rights in company decisions and potential dividends. Preferred stock offers fixed dividends and priority over common stockholders if the company liquidates, but typically no voting rights. Some companies issue Class A and Class B shares with different voting powers - founders often hold Class B shares with more voting rights to maintain control. Understanding these distinctions helps you evaluate what you\'re actually buying. For most beginner traders, common stock is the standard choice, but knowing alternatives exists is important as you advance.'
        },
        { 
          subtitle: 'The Role of Brokers and Platforms', 
          text: 'You can\'t directly access stock exchanges - you need a broker as an intermediary. Traditional full-service brokers provide research, advice, and personal service but charge higher fees. Discount brokers offer self-service trading with lower fees, suitable for independent traders. Modern online platforms like Robinhood, E*TRADE, TD Ameritrade, and Fidelity provide user-friendly interfaces, research tools, and commission-free trading. When choosing a broker, consider factors like fees, research quality, platform usability, customer service, and available securities. Most beginners start with commission-free platforms to minimize costs while learning. Understanding your broker\'s order execution quality and payment for order flow practices is important as you advance.'
        }
      ],
      key_points: [
        'Stocks represent partial ownership in companies with profit from price appreciation and dividends',
        'Markets operate through electronic matching systems during specific hours with extended trading available',
        'Prices fluctuate based on supply and demand dynamics influenced by company performance and market sentiment',
        'Understanding terminology is crucial - learn terms like bid/ask, volume, market cap, and volatility',
        'Choose the right broker for your needs considering fees, tools, and platform usability',
        'Different stock types (common vs preferred) offer different rights and benefits'
      ]
    },
    {
      id: 2,
      title: 'Understanding Buy and Sell Orders',
      description: 'Master different types of orders, when to use them, and how they impact your trading strategy.',
      difficulty: 'beginner',
      duration: '22 min',
      content: [
        { 
          subtitle: 'Market Orders - Immediate Execution', 
          text: 'A market order executes immediately at the current best available market price. When you place a market buy order, you\'ll get the current ask price (what sellers are offering). A market sell order fills at the bid price (what buyers are offering). The advantage is guaranteed execution speed - your order typically fills within seconds. This is ideal when entering or exiting positions quickly, especially in highly liquid stocks with tight bid-ask spreads. However, in fast-moving or low-volume stocks, you might get a worse price than expected due to slippage. For example, you might see a stock quoted at $50.00 but actually buy at $50.15 if the price moves before your order executes. Market orders are best for liquid, stable stocks when speed matters more than getting an exact price. Never use market orders on low-volume stocks or during market open/close when volatility is highest.'
        },
        { 
          subtitle: 'Limit Orders - Price Control', 
          text: 'Limit orders only execute at your specified price or better. A buy limit order will only fill at your limit price or lower. A sell limit order will only fill at your limit price or higher. This gives you complete price control but no execution guarantee. For example, if a stock is trading at $50 and you place a buy limit at $49, your order only fills if the price drops to $49 or below. If the price stays above $49, your order remains unfilled. Limit orders are excellent for entering positions in volatile stocks where prices swing rapidly, and for stocks with wide bid-ask spreads. They\'re also perfect for securing specific profit targets. The downside: you might miss opportunities if the stock moves away from your limit price. Advanced traders often use limit orders for all entries and exits to avoid slippage and maintain disciplined pricing.'
        },
        { 
          subtitle: 'Stop Orders - Automatic Risk Management', 
          text: 'Stop orders (stop-loss orders) automatically trigger a market order when a stock reaches your specified stop price. They\'re primarily used to limit losses or protect profits. A stop-loss order below your purchase price creates a safety net - if the stock drops to your stop price, it automatically sells, limiting your loss. For example, buy a stock at $50 and set a stop at $45 to limit potential loss to $5 per share (10%). Stop orders can also protect profits: if you bought at $50 and the stock rises to $60, you might set a stop at $55 to lock in $5 profit while allowing further upside. The risk: in volatile markets, prices can gap down past your stop, resulting in worse fills. Also, temporary price dips might trigger your stop before a stock recovers (getting "stopped out"). Despite drawbacks, stop orders are essential risk management tools that remove emotion from cutting losses.'
        },
        { 
          subtitle: 'Stop-Limit Orders - Combined Control', 
          text: 'Stop-limit orders combine stop and limit orders, triggering a limit order when the stop price is reached. This gives you both activation control and price control. When the stop price is hit, it becomes a limit order at your specified limit price. For example, set a stop price at $48 and limit price at $47.50. If the stock drops to $48, a limit order activates to sell at $47.50 or better. This prevents selling at any price (like a stop-loss would) but risks non-execution if the price falls through your limit. Stop-limit orders are ideal for managing downside in volatile stocks where you want protection but won\'t accept just any price. The complexity requires more experience to use effectively.'
        },
        { 
          subtitle: 'Trailing Stop Orders - Dynamic Protection', 
          text: 'Trailing stops automatically adjust as the stock price moves in your favor, maintaining a set distance (dollar amount or percentage) from the highest price reached. If you buy at $50 and set a 10% trailing stop, it starts at $45. If the stock rises to $60, the trailing stop automatically moves up to $54, protecting $4 of profit. If the price then drops to $54, it triggers a sale. Trailing stops lock in gains while allowing unlimited upside potential. They\'re perfect for trending stocks where you want to ride the momentum but protect profits if the trend reverses. The percentage or dollar amount you choose depends on the stock\'s normal volatility - too tight and you get stopped out prematurely, too wide and you give back too much profit.'
        },
        { 
          subtitle: 'All-or-None and Fill-or-Kill Orders', 
          text: 'All-or-None (AON) orders must fill completely or not at all, preventing partial fills. This is useful when trading exact position sizes or when partial fills would disrupt your strategy. Fill-or-Kill (FOK) orders must execute immediately in full or cancel entirely - there\'s no waiting. These specialized orders give precise control but reduce execution probability. Most beginners won\'t need these initially, but they become useful as strategies become more sophisticated.'
        },
        { 
          subtitle: 'When to Buy vs Sell - Decision Framework', 
          text: 'Buy when your analysis indicates a stock will increase in value based on fundamental (company earnings, growth, valuation) or technical (chart patterns, momentum, support levels) signals. Have specific entry criteria - don\'t chase stocks already running high. Sell for one of three reasons: (1) reaching your profit target, (2) your stop-loss triggering to limit losses, or (3) your analysis invalidating and thesis changing. Avoid emotional decisions like panic selling during dips or holding losers hoping to "break even." Successful traders have clear rules: "I\'ll buy at $50 support level, sell at $60 resistance level, or stop out at $47." Write down entry/exit plans before entering trades and follow them religiously. The biggest mistakes come from abandoning plans due to fear or greed.'
        },
        { 
          subtitle: 'Order Timing Strategies', 
          text: 'Market timing significantly affects order success. The first and last 30 minutes of trading (9:30-10:00 AM and 3:30-4:00 PM EST) see highest volume and volatility - spreads widen and prices swing dramatically. Experienced traders love this volatility, but beginners should avoid it until comfortable. Mid-day (11:00 AM-2:00 PM) typically sees calmer, more predictable trading with tighter spreads - ideal for beginners. Consider using limit orders during volatile periods and market orders during calm periods. Pre-market and after-hours trading offers opportunities but comes with very low volume and wide spreads. Use extreme caution and limit orders only during extended hours.'
        },
        { 
          subtitle: 'Order Duration and Expiration', 
          text: 'Day orders expire at market close if unfilled - they don\'t carry over. Good-Til-Cancelled (GTC) orders remain active until you cancel them or they execute, typically with a 90-day maximum. GTC orders are useful for limit orders at specific price targets you\'re willing to wait for. However, forgetting about GTC orders can lead to unexpected executions weeks later when you\'ve moved on mentally. Always review open orders regularly. Some platforms also offer IOC (Immediate-or-Cancel - executes available shares instantly and cancels the rest) and GTD (Good-Til-Date - expires on a specific date you choose).'
        }
      ],
      key_points: [
        'Market orders guarantee execution but not price - use in liquid stocks when speed matters',
        'Limit orders guarantee price but not execution - use for price control in volatile or illiquid stocks',
        'Stop-loss orders are essential risk management tools that automatically limit losses',
        'Trailing stops lock in profits while allowing unlimited upside in trending stocks',
        'Always have clear entry and exit criteria before placing trades',
        'Avoid trading during market open/close until you have experience with volatility',
        'Review and cancel old GTC orders regularly to avoid unexpected executions'
      ]
    },
    {
      id: 3,
      title: 'Reading Stock Charts',
      description: 'Discover how to interpret price charts, identify trends, and use technical indicators to inform your trades.',
      difficulty: 'intermediate',
      duration: '30 min',
      content: [
        { 
          subtitle: 'Chart Types and Timeframes', 
          text: 'Line charts connect closing prices over time, providing a clean view of overall price direction. They\'re simple but lack detail. Bar charts show open, high, low, and close (OHLC) for each period with vertical lines - the left tick marks the open, right tick marks the close. Candlestick charts display the same OHLC data but in a more visual format: a "body" (rectangle) represents open-to-close movement, with "wicks" (lines) showing the high and low. Green/white candles indicate closes above opens (bullish), while red/black candles show closes below opens (bearish). Candlesticks are preferred by 80%+ of traders for their visual clarity in spotting patterns. Timeframe selection is crucial: 1-minute charts for day traders, 5-15 minute for scalpers, 1-hour for swing traders, daily for position traders, and weekly/monthly for long-term investors. Start with daily charts to learn patterns, then adjust based on your trading style. Multiple timeframe analysis (checking daily, weekly, and hourly together) provides context and confirms trends.'
        },
        { 
          subtitle: 'Candlestick Patterns - Single Candles', 
          text: 'Individual candles tell stories about market psychology. A Doji (open equals close, forming a cross or plus sign) indicates indecision - neither buyers nor sellers won. After strong trends, Dojis often signal potential reversals. A Hammer (small body at the top, long lower wick) after a downtrend suggests buyers stepped in to push prices up - a potential bullish reversal. The Shooting Star (inverse hammer - small body at bottom, long upper wick) after an uptrend indicates sellers rejected higher prices - a potential bearish reversal. Long green candles show strong buying pressure, while long red candles show strong selling. Candles with small bodies and long wicks on both ends show extreme indecision and volatility. Learning to read individual candles trains your eye to see market psychology in real-time.'
        },
        { 
          subtitle: 'Candlestick Patterns - Multiple Candles', 
          text: 'Multi-candle patterns provide higher-probability signals. The Bullish Engulfing pattern (small red candle followed by larger green candle that completely engulfs it) indicates a potential trend reversal from down to up - sellers exhausted and buyers took control. Bearish Engulfing is the opposite. The Morning Star (three-candle pattern: red candle, small-bodied candle, green candle) signals bullish reversal after downtrends. Evening Star is the bearish version. Three White Soldiers (three consecutive long green candles) indicate strong uptrend momentum. Three Black Crows is the bearish equivalent. These patterns work best when confirmed by support/resistance levels or other indicators. Never trade patterns in isolation - use them as part of a complete analysis framework.'
        },
        { 
          subtitle: 'Identifying Trends - The Foundation', 
          text: 'Trends are the most important concept in technical analysis. An uptrend consists of higher highs (each peak exceeds the previous peak) and higher lows (each valley exceeds the previous valley). This shows increasing buyer strength. Draw a trendline connecting the lows - prices tend to bounce off this line. A downtrend shows lower highs and lower lows, indicating growing seller strength. Connect the highs with a downward trendline. Sideways trends (consolidation or ranging) occur when prices bounce between horizontal support and resistance without clear direction - highs and lows stay relatively level. The famous saying "the trend is your friend" exists because trading with the trend dramatically improves success rates. In uptrends, look for buying opportunities near support. In downtrends, look for shorting opportunities near resistance. In sideways markets, buy near support and sell near resistance (range trading). Trend breaks (price violating trendlines or support/resistance) often signal trend reversals or accelerations.'
        },
        { 
          subtitle: 'Support and Resistance - Price Levels That Matter', 
          text: 'Support is a price level where buying interest is strong enough to prevent further price decline. Think of it as a floor - prices bounce up when they hit it. Resistance is a price level where selling interest prevents further price advance - a ceiling prices can\'t break through. These levels form because traders remember previous turning points and place orders there. Strong support/resistance levels appear where: (1) prices reversed multiple times previously, (2) round numbers exist (humans love $50, $100), (3) 52-week highs/lows occurred, (4) moving averages align. Once resistance breaks and price moves above it, that level often becomes new support (role reversal). Similarly, broken support becomes resistance. The more times a level holds, the stronger it becomes - but when finally broken, the move is often explosive as stop-losses trigger and breakout traders enter. Use support/resistance for entries (buy near support, sell near resistance) and exits (take profits at resistance, cut losses below support).'
        },
        { 
          subtitle: 'Volume - The Truth Serum', 
          text: 'Volume (number of shares traded) confirms price movements. Rising prices on increasing volume indicate strong buying conviction - a healthy uptrend. Rising prices on decreasing volume suggest weakening momentum - the move may reverse. Falling prices on high volume show strong selling pressure - the downtrend has strength. Falling prices on low volume indicate minimal conviction - may bounce soon. Volume spikes often occur at trend reversals as panic sellers or excited buyers flood in. High-volume breakouts above resistance are more reliable than low-volume breakouts which often fail (fake breakouts). Always check if price moves are confirmed by volume - moves without volume support are suspicious and often reverse.'
        },
        { 
          subtitle: 'Moving Averages - Smoothing Out Noise', 
          text: 'Moving averages smooth price data to reveal trends clearly. The Simple Moving Average (SMA) averages prices over a specific period (e.g., 50-day SMA averages the last 50 closing prices). The Exponential Moving Average (EMA) weighs recent prices more heavily, reacting faster to changes. Common moving averages include 20-day (short-term), 50-day (intermediate), and 200-day (long-term trend). When price is above the 200-day MA, the long-term trend is bullish. Below it, bearish. Moving average crosses provide trading signals: when the 50-day crosses above the 200-day (Golden Cross), it\'s bullish. When it crosses below (Death Cross), it\'s bearish. Prices often bounce off moving averages like support/resistance. Many traders use the 20-day or 50-day MA as entry points in uptrends. Moving averages lag by nature, so they won\'t catch exact tops/bottoms, but they keep you on the right side of major trends.'
        },
        { 
          subtitle: 'Popular Technical Indicators', 
          text: 'RSI (Relative Strength Index) measures momentum on a 0-100 scale. Above 70 indicates overbought conditions (potential pullback coming), below 30 indicates oversold (potential bounce). MACD (Moving Average Convergence Divergence) uses two moving averages to identify momentum changes. When the MACD line crosses above the signal line, it\'s bullish. Below, bearish. Bollinger Bands place bands above and below a moving average based on volatility. Prices touching the upper band suggest overbought conditions, touching lower band suggests oversold. Band squeezes (bands narrowing) often precede big moves. Stochastic Oscillator compares closing price to the price range over time, identifying overbought/oversold conditions. Volume indicators like On-Balance Volume (OBV) track cumulative volume flow. No single indicator is perfect - use multiple indicators for confirmation. For example, an RSI oversold signal plus bullish candlestick pattern plus support level creates a high-probability trade setup.'
        },
        { 
          subtitle: 'Chart Patterns - Continuation Patterns', 
          text: 'Continuation patterns suggest trends will resume after consolidation. Flags and Pennants form after strong moves - brief consolidation in the shape of a parallel channel (flag) or converging triangle (pennant) before the trend continues. Ascending triangles (flat top resistance, rising bottom support) in uptrends often break upward. Descending triangles (flat bottom support, falling top resistance) in downtrends often break downward. Rectangles show sideways consolidation with parallel support and resistance - breakout direction often matches the prior trend. These patterns help you enter existing trends at optimal times during consolidation phases.'
        },
        { 
          subtitle: 'Chart Patterns - Reversal Patterns', 
          text: 'Reversal patterns signal trend changes. Head and Shoulders forms at trend tops: three peaks where the middle peak (head) is highest. When price breaks below the neckline (support connecting the lows), downtrend begins. Inverse Head and Shoulders at bottoms signals uptrends. Double Tops (two peaks at similar levels) indicate uptrend exhaustion - breakdown below the valley signals reversal. Double Bottoms signal downtrend exhaustion and upcoming uptrend. Triple tops/bottoms work similarly with three peaks/valleys. Cup and Handle patterns (U-shaped cup followed by slight downward drift - the handle) often precede strong upward moves. All patterns work better with volume confirmation - breakouts on high volume are more reliable.'
        }
      ],
      key_points: [
        'Candlestick charts provide the most information and visual clarity for pattern recognition',
        'Always identify the current trend (up, down, or sideways) before making trading decisions',
        'Use support and resistance levels for precise entry and exit timing',
        'Volume confirms price movements - moves without volume support often fail',
        'Combine multiple timeframes for context (daily for trend, hourly for entry timing)',
        'Moving averages smooth noise and identify trends - use 50-day and 200-day as key levels',
        'Technical indicators work best in combination - use 2-3 for trade confirmation',
        'Chart patterns have higher success rates when confirmed by volume and support/resistance'
      ]
    },
    {
      id: 4,
      title: 'Risk Management Strategies',
      description: 'Learn essential techniques to protect your capital and manage risk effectively in your trading portfolio.',
      difficulty: 'intermediate',
      duration: '28 min',
      content: [
        { 
          subtitle: 'The Importance of Risk Management', 
          text: 'Risk management is the single most important factor separating successful traders from failed ones. You can have the best entry signals in the world, but without proper risk management, a few bad trades will wipe out your account. Professional traders focus 80% of their energy on risk management and only 20% on finding trades. The goal isn\'t to win every trade - that\'s impossible. The goal is to win more than you lose and keep losses small enough that winners exceed losers over time. Even professional traders are right only 40-60% of the time, yet they consistently profit through disciplined risk management. A trader who wins 40% of trades but makes $300 per winner while losing only $100 per loser ends up profitable. Conversely, a trader who wins 70% of trades but lets one big loss wipe out seven winners ends up broke. This module will teach you the exact strategies professionals use to stay in the game long-term.'
        },
        { 
          subtitle: 'Position Sizing - The 1-2% Rule', 
          text: 'Never risk more than 1-2% of your total portfolio capital on any single trade. This rule is non-negotiable. If you have a $10,000 account and risk 2% per trade, you risk $200. If your stop loss is $2 per share below your entry, you can buy 100 shares ($200 risk / $2 per share). Position sizing formula: Risk Amount / (Entry Price - Stop Loss Price) = Number of Shares. For example, with $10,000 account, 2% risk ($200), entry at $50, and stop at $48 (difference = $2), you buy 100 shares. This ensures that even if stopped out, you lose only $200 (2%). Why is this crucial? If you lose 50% of your account, you need a 100% return just to break even. Losing 80% requires a 400% return to recover. Small losses keep you alive to trade another day. Many new traders skip this step and risk 10-20% per trade, leading to rapid account destruction. Calculate position size BEFORE every trade, not after. Never "go all in" on a single trade no matter how confident you feel - even the best setups fail.'
        },
        { 
          subtitle: 'Stop Loss Orders - Your Safety Net', 
          text: 'A stop loss automatically exits your position when price reaches a predetermined level, limiting losses. Every trade needs a stop loss before entry - no exceptions. Set stops at logical technical levels, not arbitrary percentages. For long positions, place stops: (1) below recent support levels, (2) below swing lows, (3) below key moving averages (like the 20-day MA), or (4) below pattern boundaries (like triangle support). For example, if you buy at $50 with support at $48, set your stop at $47.50 (slightly below to avoid stop hunts where market makers deliberately trigger stops). Never move stops further away to avoid being stopped out - this violates your risk plan. You can move stops up (trailing) to protect profits, but never move them down on losing trades. A common mistake: removing stops after they\'re set because "the stock will bounce back." This emotional decision leads to catastrophic losses. Treat stops as mandatory exits. If stopped out, accept the small loss and move on. Many times you\'ll be frustrated when a stock bounces after stopping you out - but that one time it doesn\'t bounce, your stop will save your account.'
        },
        { 
          subtitle: 'Risk-to-Reward Ratios', 
          text: 'Every trade should have a risk-to-reward ratio of at least 1:2, preferably 1:3 or higher. This means for every dollar you risk, you aim to make two or three dollars. Calculate before entering: Risk = Entry Price - Stop Loss Price. Reward = Target Price - Entry Price. If you enter at $50, stop at $48 (risk = $2), and target $56 (reward = $6), your ratio is 1:3. You\'re risking $2 to make $6. With a 1:3 ratio, you can be wrong 66% of the time and still break even (two losses of $2 = $4 loss, one win of $6 = $6 gain, net +$2). A 1:2 ratio lets you be wrong 66% of the time and break even. This mathematical edge is how professional traders stay profitable despite losing trades. If a trade setup doesn\'t offer at least 1:2, skip it - not worth the risk. High-quality setups often offer 1:5 or better ratios. Calculate targets using resistance levels, measured moves from patterns, or Fibonacci extensions. Never enter a trade without a predetermined target and risk-reward calculation.'
        },
        { 
          subtitle: 'Diversification - Don\'t Put All Eggs in One Basket', 
          text: 'Spread investments across different sectors, market caps, and even asset classes to reduce portfolio risk. If you own five tech stocks and tech crashes, your entire portfolio suffers. Instead, own stocks across technology, healthcare, finance, consumer goods, and energy. If one sector struggles, others may thrive. Sector rotation is normal - different sectors lead at different market phases. Also diversify by market cap: large-caps provide stability, mid-caps offer growth, small-caps provide higher risk/reward. Advanced traders diversify across asset classes: stocks, bonds, commodities, currencies. However, don\'t over-diversify - owning 50+ stocks dilutes returns and becomes impossible to track. For most traders, 5-10 positions across different sectors provides adequate diversification without dilution. The exception: if trading with a small account under $5,000, focus on 2-3 positions to maintain meaningful position sizes and keep trading costs low.'
        },
        { 
          subtitle: 'Position Correlation and Concentration Risk', 
          text: 'Correlation measures how stocks move together. Owning five semiconductor stocks isn\'t diversification - they\'re highly correlated and move together. True diversification requires low-correlation positions. Check sector exposure regularly: if 60% of your portfolio is in one sector, you have concentration risk. Same for individual positions - one position shouldn\'t exceed 20% of your portfolio. Portfolio heat (total amount at risk across all open positions) should stay under 10%. If you have five positions each risking 2%, your portfolio heat is 10% - manageable. But if all five hit their stops simultaneously (during market crashes), you lose 10%. This is why maximum portfolio heat matters. During volatile markets, reduce position sizes or number of positions to lower total exposure.'
        },
        { 
          subtitle: 'The Kelly Criterion - Advanced Position Sizing', 
          text: 'The Kelly Criterion is a mathematical formula determining optimal position size based on win rate and win/loss ratio: Kelly % = W - [(1-W)/R], where W = win rate and R = average win/average loss ratio. For example, with a 50% win rate and average wins 2x average losses: Kelly = 0.5 - [(1-0.5)/2] = 0.5 - 0.25 = 0.25 (25% of capital per trade). However, full Kelly is too aggressive - one bad streak could halve your account. Most professionals use "Half Kelly" (divide result by 2) or "Quarter Kelly" for safety. With the above example, Half Kelly suggests 12.5% per trade. Kelly sizing grows positions as your account grows and shrinks them after losses, automatically managing risk. While powerful, Kelly is advanced and requires accurate win rate data. Beginners should stick with the simple 1-2% rule until they have at least 100 trades of data to calculate accurate Kelly percentages.'
        },
        { 
          subtitle: 'Scaling In and Scaling Out', 
          text: 'Instead of entering full position size at once, scaling in means building positions gradually. Enter 1/3 at initial signal, add 1/3 if price confirms by holding support, add final 1/3 at breakout. This reduces risk if initial entry fails. Scaling out means taking profits gradually: sell 1/3 at first target, 1/3 at second target, let final 1/3 run with trailing stop. This locks in partial profits while allowing for bigger winners. For example, enter 50 shares at $50, add 50 at $52 if trend confirms, add 50 at $55 breakout (150 total). Then sell 50 at $60, 50 at $65, trail stop on final 50. Scaling strategies reduce stress (not all-in at worst price, not all-out at worst price) and improve average prices. They work best in trending markets and with larger positions where split executions make sense.'
        },
        { 
          subtitle: 'Drawdowns and Recovery', 
          text: 'A drawdown is peak-to-trough decline in your account. If your account goes from $10,000 to $8,000, that\'s a 20% drawdown. Understanding drawdown math is critical: a 20% loss requires a 25% gain to recover. A 50% loss requires a 100% gain. This asymmetry is why cutting losses quickly is essential - big drawdowns take exponentially longer to recover. Professional traders have maximum drawdown limits: if account drops 15-20% from peak, they stop trading and reassess their strategy. This prevents emotional trading during losing streaks. Track your maximum drawdown statistic - if it exceeds 25%, your risk management needs tightening. After drawdowns, reduce position sizes temporarily until confidence and account recover. Never try to "make it all back quickly" with bigger trades - this revenge trading usually amplifies losses.'
        },
        { 
          subtitle: 'Psychological Aspects of Risk', 
          text: 'Most risk management failures are psychological, not technical. Fear causes traders to cut winners too early and hope causes them to hold losers too long - the exact opposite of what works. Overconfidence after winning streaks leads to oversized positions and broken rules. Anger after losses leads to revenge trading and abandoning discipline. Combat these by: (1) Trading only when emotionally neutral, (2) Following written rules regardless of feelings, (3) Taking breaks after big wins or losses, (4) Keeping positions small enough that losses don\'t affect your mood, (5) Accepting that losses are part of trading, not personal failures. If you find yourself checking positions constantly, feeling anxious, or losing sleep, your positions are too large. Size down until you can trade calmly. The goal is trading as boring execution of a statistical edge, not an emotional rollercoaster.'
        }
      ],
      key_points: [
        'Never risk more than 1-2% of capital per trade - this is non-negotiable for long-term survival',
        'Always use stop losses at logical technical levels, never move them to avoid being stopped out',
        'Aim for minimum 1:2 risk-reward ratios - lets you be wrong 66% of the time and break even',
        'Diversify across 5-10 positions in different sectors to reduce portfolio-wide risk',
        'Keep portfolio heat (total risk across all positions) under 10% at any time',
        'After drawdowns, reduce position sizes temporarily until account and confidence recover',
        'Trade positions small enough that losses don\'t create emotional stress or sleep loss',
        'Risk management is 80% of success - focus more on protecting capital than finding trades'
      ]
    },
    {
      id: 5,
      title: 'Building a Trading Plan',
      description: 'Create a comprehensive trading plan that includes strategy, goals, and rules for consistent trading success.',
      difficulty: 'advanced',
      duration: '35 min',
      content: [
        { 
          subtitle: 'Why You Need a Trading Plan', 
          text: 'A trading plan is your blueprint for success - a written document defining exactly how you\'ll trade. Without a plan, you\'re gambling, not trading. The plan removes emotion from decision-making because you make all critical decisions in advance when you\'re calm and logical, not in the heat of the moment when fear and greed dominate. Studies show traders with written plans outperform those without by 30%+ annually. Your plan should cover: trading style, markets to trade, position sizing, entry rules, exit rules, risk management, goals, and performance review schedule. Once written, treat it as law - follow it even when you don\'t feel like it, especially when you don\'t feel like it. The plan keeps you disciplined during winning streaks (preventing overconfidence) and losing streaks (preventing panic). Think of it as your trading constitution - the rules that govern your trading behavior regardless of circumstances.'
        },
        { 
          subtitle: 'Define Your Trading Style', 
          text: 'Choose one style and master it before trying others. Day Trading involves opening and closing positions within the same day, never holding overnight. It requires full-time attention during market hours, quick decision-making, and handling high stress. Profit targets are small (0.5-2% per trade) but frequent. Capital requirements: minimum $25,000 due to Pattern Day Trader rules in the U.S. Swing Trading holds positions for days to weeks, catching larger price moves. It requires 1-2 hours daily for analysis and monitoring. Profit targets are medium (5-15% per trade), less frequent than day trading. Works with any account size. Position Trading holds weeks to months, focusing on major trends. Requires minimal daily time, suits those with jobs. Profit targets are large (15-50%+) but infrequent. Works with any account size. Long-term Investing holds years to decades, focusing on company fundamentals. Requires occasional monitoring, lowest stress. Your choice should match your available time, temperament, and capital. Most beginners should start with swing trading - enough time to make thoughtful decisions without requiring full-time attention.'
        },
        { 
          subtitle: 'Select Your Markets and Instruments', 
          text: 'Choose specific markets to trade and become an expert rather than trading everything superficially. Equities (individual stocks) offer thousands of choices with varying liquidity and volatility. Large-cap stocks ($10B+ market cap) like AAPL, MSFT, GOOGL provide liquidity and stability - ideal for beginners. Mid-caps ($2-10B) offer more volatility and potential, requiring experience. Small-caps (under $2B) are highly volatile with larger spreads - for advanced traders only. ETFs (Exchange Traded Funds) track indexes or sectors, providing instant diversification (SPY tracks S&P 500, QQQ tracks NASDAQ 100). Lower risk than individual stocks. Sector ETFs (XLF-financials, XLE-energy) let you trade sector trends without picking individual stocks. Index futures (ES for S&P 500, NQ for NASDAQ) offer leverage and 24-hour trading but require larger accounts and experience. Options provide leverage but expire and lose value over time - advanced instrument requiring dedicated study. Start with 3-5 large-cap stocks in sectors you understand plus 1-2 ETFs. Master these before expanding. Trading fewer instruments deeply beats trading many superficially.'
        },
        { 
          subtitle: 'Set Specific, Measurable Goals', 
          text: 'Vague goals like "make money" or "become profitable" don\'t work. Set SMART goals: Specific, Measurable, Achievable, Relevant, Time-bound. Examples of good goals: "Generate 12% return per year (1% per month average)," "Achieve 55% win rate with 1:2 minimum risk-reward ratio," "Limit maximum drawdown to 15%," "Complete 100 documented trades by year-end." Bad goals: "Get rich quick," "Never lose," "Make $1 million in six months." Your goals should be realistic for your experience level. First-year traders should focus on: (1) Not losing money (breaking even is success), (2) Following their trading plan consistently, (3) Building a track record of 50-100 trades, (4) Maintaining maximum 20% drawdown. Second-year goals can target modest profits: 5-10% annually. Professional-level returns (15-25% annually) come after years of experience. Include process goals, not just outcome goals: "Review my trades every Sunday," "Take only trades with 1:3 risk-reward," "Never risk more than 2% per trade." Process goals lead to outcome goals. Review and adjust goals quarterly based on actual performance.'
        },
        { 
          subtitle: 'Create Entry Rules - When to Buy', 
          text: 'Define exact conditions that must exist before entering a trade. Vague rules like "buy when it looks good" fail. Specific rules like "Buy when: (1) Stock is above 50-day moving average (confirming uptrend), (2) Price pulls back to 20-day moving average (entry point), (3) RSI is between 30-50 (oversold but recovering), (4) Volume exceeds 20-day average (confirming interest), (5) Risk-reward ratio is minimum 1:3" work. Write down your entry checklist and check every item before entering. No checkmarks, no trade. Common entry strategies include: Breakout Trading (buy when price breaks above resistance), Pullback Trading (buy when price pulls back to support in uptrend), Reversal Trading (buy when downtrend shows reversal signs), Momentum Trading (buy when price accelerates with volume). Choose 1-2 strategies that fit your style. Your entry rules should specify: (1) Trend condition required, (2) Specific technical patterns or levels, (3) Confirmation indicators, (4) Volume requirements, (5) Time-of-day restrictions (avoid first/last 30 minutes initially), (6) Required risk-reward ratio.'
        },
        { 
          subtitle: 'Create Exit Rules - When to Sell', 
          text: 'Exit strategy is more important than entry. Have three exit conditions planned before entering any trade: (1) Profit Target Exit: Predetermined price where you sell to lock in gains. Based on resistance levels, measured moves, or risk-reward ratios. For example, "Sell 1/3 at first resistance (+5%), 1/3 at second resistance (+10%), trail stop on final 1/3." (2) Stop Loss Exit: Predetermined price where you sell to cut losses. Based on support levels, pattern boundaries, or maximum acceptable loss. Never negotiable - if hit, exit immediately. (3) Time Exit: Maximum holding period. If your thesis hasn\'t played out in expected timeframe, exit to free capital for better opportunities. For example, "Exit swing trades after 10 days if not profitable" or "Close all day trades by 3:45 PM regardless of P/L." Additional exit reasons: thesis invalidation (your analysis was wrong), better opportunity appears elsewhere, or reaching position holding limit (don\'t hold 100% of capital in positions). Write specific exit rules: "Trail stop 2 ATR below price once position up 10%" or "Exit if price closes below 50-day MA." The hardest exits are cutting losses early (human nature wants to wait for recovery) and letting winners run (fear of giving back profits). Your rules override emotions.'
        },
        { 
          subtitle: 'Position Sizing and Risk Rules', 
          text: 'Formalize the risk management principles into absolute rules: (1) Maximum Risk Per Trade: 1-2% of account value, never violated. (2) Maximum Portfolio Heat: Total risk across all open positions never exceeds 10%. (3) Maximum Position Size: No single position over 20% of account. (4) Maximum Correlated Exposure: No more than 40% in single sector. (5) Maximum Daily Loss: If down 3% in one day, stop trading for that day. (6) Maximum Weekly Loss: If down 6% in one week, stop trading until next week. (7) Position Size Calculation: Formula must be followed every trade before entry. Include rules for scaling: "After 25% drawdown, reduce position sizes to 0.5% risk per trade until recovery above 15% drawdown" or "After 3 consecutive losses, pause trading for 24 hours to review." These rules prevent emotional decisions during heat of battle. Your psychological state is worst after big wins (overconfidence) and big losses (revenge). Rules keep you safe when you can\'t trust yourself.'
        },
        { 
          subtitle: 'Keep a Comprehensive Trading Journal', 
          text: 'A trading journal is your most valuable learning tool. For every single trade, record: (1) Date and time of entry and exit, (2) Ticker symbol and position size, (3) Entry price, exit price, and stop loss level, (4) Trade rationale - why you entered (specific setup, indicators, patterns), (5) Screenshots of charts at entry, (6) Emotional state entering (confident, anxious, rushed, etc.), (7) Trade management notes (did you move stops? why?), (8) Exit reason (hit target, stopped out, thesis changed), (9) Result: profit/loss in dollars and percentage, (10) What you learned - what went right, what went wrong, what to do differently next time. Template example: "12/2/2025, 10:15 AM, Bought 100 AAPL at $180.50, Stop $178.50 (-$2, 1.1% risk). Setup: Pullback to 50-day MA in uptrend, RSI 35, bullish engulfing candle, volume spike. Target $187 (1:3 RR). Feeling: Confident, waited for setup. Sold 12/4/2025 at $186.20 (+$5.70, 3.1% gain). Went well: Patient entry, followed plan. Improve: Could have taken partial profits at $185 resistance. Learning: Strong volume at MA bounces is highly reliable." Review journal weekly: identify patterns in winners (what works?) and losers (what to avoid?). Most traders discover they make the same mistakes repeatedly - awareness from journaling helps break these patterns. Digital tools like Edgewonk, TraderVue, or even Excel work well. The act of journaling also slows you down, preventing impulsive trades.'
        },
        { 
          subtitle: 'Performance Review and Continuous Improvement', 
          text: 'Schedule regular performance reviews: daily (5-minute review of today\'s trades), weekly (1-hour deep dive into all weekly trades), monthly (review monthly statistics and goal progress), quarterly (review strategy effectiveness and adjust if needed). Track these metrics: Win Rate (percentage of winning trades - target 50%+), Average Win vs Average Loss (winners should exceed losers - target 2:1+), Risk-Reward Ratio (average RR of trades taken - target 1:2+), Maximum Drawdown (largest peak-to-valley decline - keep under 20%), Profit Factor (total wins / total losses - target 1.5+), Expectancy ((Win Rate × Avg Win) - (Loss Rate × Avg Loss) - should be positive), Sharpe Ratio (measures return vs risk - higher is better). Also track: best setups (which patterns work best for you?), worst mistakes (what kills your trades?), best time of day to trade, best market conditions (trending vs ranging). Use this data to refine your plan. If pullback trades work better than breakouts for you, do more pullbacks. If you lose money trading before 10 AM, stop trading before 10 AM. Let data guide evolution. However, don\'t change your plan after every bad trade - give strategies at least 30-50 trades before judging effectiveness. Good plans executed poorly fail, and good plans sometimes hit unlucky streaks. Only change plans when data clearly shows consistent underperformance.'
        },
        { 
          subtitle: 'Sample Trading Plan Template', 
          text: 'Here\'s a complete plan example for a swing trader: TRADING STYLE: Swing trading, holding 3-10 days. MARKETS: Large-cap U.S. stocks ($5B+ market cap), minimum $5 share price, minimum 500K daily volume. ETFs: SPY, QQQ, sector ETFs. GOALS: (1) Achieve 10% return annually (Year 1), (2) Maintain 55%+ win rate, (3) Keep maximum drawdown under 20%, (4) Journal all trades. ENTRY RULES: Only trade stocks in uptrends (above 50-day MA). Enter on pullbacks to 20-day MA. Requires: RSI 30-50, volume > 20-day average, bullish candle reversal, clear resistance target, minimum 1:3 risk-reward. POSITION SIZING: Risk 1.5% per trade maximum. Calculate: (Account × 1.5%) / (Entry - Stop) = Shares. Maximum 5 positions. Maximum 7.5% portfolio heat. EXIT RULES: (1) Profit target at next resistance or 1:3 RR, sell 50% at target, trail stop on remaining 50%. (2) Stop loss at 1 ATR below entry or below pattern support. Exit immediately if hit. (3) Time exit: Close if not profitable by day 10. (4) Thesis exit: Close if price closes below 50-day MA. TRADING HOURS: Scan markets 8-9 AM EST. Enter positions 10 AM - 3 PM only. Review/manage positions 3:30-4 PM. RULES: No trades first/last 30 min. No revenge trades after losses. No adding to losers. Max 3 trades per day. No trading with 3+ consecutive losses until review. REVIEW: Daily 4:15 PM (quick journal). Sunday 10 AM (1-hour weekly review). First of month (monthly metrics review).'
        },
        { 
          subtitle: 'Adapting Your Plan to Market Conditions', 
          text: 'Markets cycle through different phases: trending (strong directional moves), ranging (sideways consolidation), volatile (large swings both directions), and low-volatility (minimal movement). Your plan should include notes on which strategies work in which conditions. For example: "In strong uptrends (SPY above 200-day MA, making new highs), favor breakout and momentum strategies. In ranging markets (SPY between support and resistance for 4+ weeks), favor pullback and range-trading strategies. In high-volatility markets (VIX above 30), reduce position sizes by 50% and widen stops. In low-volatility markets (VIX below 15), tighten stops and take quicker profits." Include a market assessment in your daily routine: "Check SPY daily chart - uptrend, downtrend, or ranging? Check VIX - volatility expanding or contracting? Check sector rotation - which sectors are leading?" Adapt your position size and aggressiveness based on conditions. When market conditions don\'t match your strategies, reduce size or stay in cash - there\'s always another opportunity. Most losing streaks occur when traders force their strategy on wrong market conditions.'
        }
      ],
      key_points: [
        'Create a written trading plan covering style, markets, entry/exit rules, risk management, and goals',
        'Choose one trading style (day, swing, or position trading) that matches your time and temperament',
        'Define specific entry requirements with checklists - never trade without checking all conditions',
        'Plan three exits before entry: profit target, stop loss, and time/thesis invalidation',
        'Journal every single trade with rationale, emotions, and lessons learned',
        'Review performance weekly and monthly using key metrics: win rate, risk-reward, drawdown',
        'Give strategies 30-50 trades before judging effectiveness - don\'t abandon plans after bad streaks',
        'Adapt position sizing and strategy selection to current market conditions',
        'Follow your plan even when you don\'t feel like it - especially when you don\'t feel like it',
        'Treat your trading plan as a living document - refine based on data but don\'t change constantly'
      ]
    },
    {
      id: 6,
      title: 'Advanced Trading Psychology & Discipline',
      description: 'Master the mental game of trading - understand cognitive biases, emotional control, and the psychology that separates winners from losers.',
      difficulty: 'advanced',
      duration: '32 min',
      content: [
        { 
          subtitle: 'Why Trading Psychology Matters More Than Strategy', 
          text: 'You can have the best trading strategy in the world, but without psychological discipline, you\'ll fail. Studies show that 80% of trading success comes from psychology and only 20% from strategy. The reason: markets are designed to exploit human psychology. Fear makes you sell at bottoms. Greed makes you buy at tops. Hope makes you hold losers. Overconfidence makes you overtrade after wins. Successful trading means doing the opposite of what feels natural. You must sell when you\'re scared (and prices are low), buy when you\'re nervous (and entering positions feels uncomfortable), cut losses quickly (even though everything in you wants to "wait for it to come back"), and let winners run (even though you\'re terrified of giving back profits). The market rewards those who act logically despite emotions, and punishes those who act emotionally despite logic. Think of trading as 10% finding setups and 90% executing them without letting fear, greed, hope, or ego interfere. Your edge isn\'t just your strategy - it\'s your ability to execute that strategy consistently under pressure, after losses, after wins, when you\'re tired, when you\'re excited, every single time. This module teaches you how to build that mental edge.'
        },
        { 
          subtitle: 'The Major Cognitive Biases That Kill Traders', 
          text: 'Your brain evolved for survival, not trading. Understanding these biases is the first step to overcoming them. Loss Aversion: humans feel losses 2.5x more intensely than equivalent gains. This causes traders to hold losers (to avoid crystallizing the psychological pain) while cutting winners quickly (to lock in the good feeling). This is exactly backwards. Recency Bias: recent events feel more important than they are. Three losses in a row makes you feel like your strategy is broken, even with a 60% win rate. Three wins makes you feel invincible, leading to oversized positions. Confirmation Bias: you seek information supporting your position while ignoring contradicting evidence. If you\'re long a stock, you\'ll focus on bullish news and dismiss bearish signals until it\'s too late. Anchoring Bias: you fixate on irrelevant price levels. "I paid $50 so I won\'t sell for less" - but the market doesn\'t care what you paid. Overconfidence Bias: winning streaks make you think you\'re smarter than you are, leading to rule-breaking and bigger positions. Gambler\'s Fallacy: "I\'ve had 5 losses in a row, I\'m due for a win" - each trade is independent. Past results don\'t affect future probabilities. Sunk Cost Fallacy: "I\'m already down $2,000, might as well hold" - past losses shouldn\'t affect present decisions. Combat these by: (1) Keeping a decision journal noting your thought process, (2) Having an accountability partner who reviews your trades, (3) Following mechanical rules that override feelings, (4) Taking breaks after big wins or losses to reset emotionally.'
        },
        { 
          subtitle: 'The Four Emotional States That Destroy Accounts', 
          text: 'Fear paralyzes you when you should act and makes you panic when you should be calm. Fear of missing out (FOMO) makes you chase stocks that already ran. Fear of loss makes you exit winners too early. Fear of being wrong keeps you from cutting losers. Combat fear by: reducing position sizes until comfortable, following a checklist that removes emotion from entries, setting stops in advance so exits are automatic, and remembering that losses are normal (even 40% win rates can be profitable with proper risk-reward). Greed makes you overtrade, hold winners too long (giving back profits), and take trades outside your plan. After big wins, greed whispers "keep going, you\'re on a hot streak!" You deviate from position sizing, skip your checklist, and take marginal setups. Combat greed by: setting daily profit targets (stop after reaching target to avoid giving back), taking breaks after big wins, sticking to position limits (maximum 5 positions, for example), and remembering that consistency beats home runs. Hope is the most expensive emotion in trading. Hope makes you hold losing positions thinking "it\'ll come back" while your stop loss gets triggered, then un-triggered in your mind, then ignored entirely. Hope prevents you from cutting losses quickly. Hope makes you average down on losers, doubling your position size while doubling your risk. Combat hope by: setting stops before entering and treating them as mandatory exits, having an accountability partner who can see your positions, calculating your maximum loss before entry and accepting it, and using automatic stop orders so you can\'t override them emotionally. Anger and revenge trading happen after losses. You think "I need to make that money back NOW" and start forcing trades, increasing position sizes, and abandoning your plan. This is the fastest way to turn one loss into five. Combat anger by: taking mandatory breaks after big losses (stop trading for the day or week), reviewing what went wrong analytically (not emotionally), remembering that recovering from a loss takes time (forcing it makes it worse), and potentially reducing position sizes temporarily to rebuild confidence.'
        },
        { 
          subtitle: 'The Cycle of Trading Emotions', 
          text: 'Most traders go through predictable emotional cycles. Understanding where you are in the cycle helps you adjust behavior. Stage 1 - Optimism: You start with excitement and big dreams. Everything seems possible. You make your first few trades carefully. Stage 2 - Excitement: Early wins make you feel smart. You increase position sizes and trade frequency. This is dangerous - beginner\'s luck can create bad habits. Stage 3 - Thrill: More wins! You\'re convinced you\'ve figured it out. You stop following your plan because "you know better." Position sizes keep growing. You tell friends you\'re a trader. Stage 4 - Euphoria: You feel invincible. Maximum risk-taking. You might actually be profitable here, but disaster is coming. Stage 5 - Anxiety: Losses start appearing. Your oversized positions hurt more. You hold losers hoping they\'ll recover. Stage 6 - Denial: "This isn\'t a real loss, the market will come back." You refuse to cut losses. You stop checking your account. Stage 7 - Fear: Losses are mounting. Panic sets in. You might cut everything at the worst time (capitulation). Stage 8 - Depression: You feel like a failure. "Trading doesn\'t work." You want to quit. Stage 9 - Hope: After time away, you remember the wins and forget the pain. "Maybe I can do this, but I\'ll be more careful." Stage 10 - Relief: You return to cautious trading. Small positions, following rules. You\'re back to Stage 1. The cycle repeats. Professionals break this cycle by: maintaining constant position sizes regardless of recent results, following their written plan through wins and losses, taking mandatory breaks after big wins (not just big losses), tracking emotional state in their trading journal, and recognizing that how you feel is not a trading signal. The key is staying in the middle - never euphoric, never depressed, always executing your edge mechanically.'
        },
        { 
          subtitle: 'Building Emotional Resilience and Mental Toughness', 
          text: 'Trading resilience means maintaining performance despite adversity. It\'s developed through: Accepting Losses as Part of the Business: Even the best traders lose 40-50% of the time. Each loss is just the cost of doing business, like rent for a store owner. Don\'t take losses personally or see them as failures. They\'re inevitable. What matters is keeping them small and learning from them. Separating Self-Worth from Trading Results: You are not your P&L. A bad trading day doesn\'t make you a bad person. A good trading day doesn\'t make you a genius. Your identity exists outside of trading. Developing Stress Management Practices: Exercise regularly (proven to improve decision-making under pressure), meditate (even 10 minutes daily helps emotional regulation), get adequate sleep (tired traders make worse decisions and take more risks), limit caffeine (increases anxiety and impulsive behavior), and take regular breaks from screens. Creating Pre-Trade Routines: Professional athletes have pre-performance routines that get them in the zone. Traders need the same. Example routine: (1) Review market conditions and note trend direction, (2) Check economic calendar for news events, (3) Review your trading rules and recent lessons, (4) Take three deep breaths and visualize executing your plan calmly, (5) Begin trading. Routines create psychological consistency. Building Confidence Through Preparation: Confidence comes from preparation, not from hoping. Test strategies on historical data. Paper trade new setups before risking real money. Keep a trading journal proving your edge works over time. Know your win rate, average win/loss, and expectancy. This data-based confidence prevents emotional decision-making.'
        },
        { 
          subtitle: 'The Power of Probabilities and Embracing Uncertainty', 
          text: 'Amateur traders think in certainties: "This stock WILL go up." Professional traders think in probabilities: "This setup has a 60% chance of working, with a 1:2 risk-reward, giving positive expectancy." Understanding probability transforms trading from gambling to a statistical edge. Any single trade can win or lose - that\'s random. But over 100 trades, your edge emerges. A 60% win rate with 1:2 risk-reward means: out of 10 trades risking $100 each, you win 6 times (+$1,200) and lose 4 times (-$400), netting $800. You don\'t know which specific trades will win, but you know the outcome over many trades. This is how casinos make money - they don\'t know if the next player will win, but they know their edge plays out over thousands of players. Your job is to: (1) Have a strategy with positive expectancy (edge), (2) Execute it consistently enough times for the edge to emerge, (3) Size positions so you survive the inevitable losing streaks. Losing streaks are mathematically certain. With a 60% win rate, you\'ll have 5+ consecutive losses periodically. That\'s not a broken strategy - that\'s normal probability. This is why position sizing (never risking more than 1-2%) is crucial. Accepting uncertainty means being comfortable saying "I don\'t know if this specific trade will work, but I know my strategy works over time, so I\'ll execute it anyway." This removes the emotional attachment to individual trades. Each trade is just one iteration of your edge.'
        },
        { 
          subtitle: 'The Discipline of Following Your Trading Plan', 
          text: 'Discipline means doing what you\'re supposed to do, especially when you don\'t want to. It\'s the most important trait in trading. Here\'s how to build it: Make Rules Crystal Clear: Vague rules like "buy good setups" fail. Specific rules like "only buy when: price above 50-MA, RSI 30-50, volume > average, clear 1:3 risk-reward" can be followed. No interpretation needed. Use Checklists: Before every trade, check every box on your entry checklist. One box unchecked? No trade. This removes emotion from the decision - you\'re just following your list. Create Friction for Bad Behavior: Make impulsive trades harder by using limit orders (forcing you to set prices in advance), keeping capital in different accounts (making it harder to overtrade), or having someone else control withdrawals (preventing emotional deposits after losses). Create Ease for Good Behavior: Make good trades easier by having templates ready (saves time doing the right thing), setting alerts at key levels (entry signals come to you), and preparing your watch list in advance (you\'re ready when opportunities appear). Track Compliance: In your trading journal, rate each trade 1-10 on how well it followed your plan. A winning trade that violated your rules scores low. A losing trade that followed your plan scores high. Over time, you\'ll see that high-compliance trades are more profitable than low-compliance trades, reinforcing discipline. Implement Consequences: Set rules like "three rule violations in a week means I stop trading for three days" or "if I don\'t journal a trade, I can\'t take the next trade." Self-imposed consequences create accountability. Visualize Discipline: Spend 5 minutes daily visualizing yourself executing your plan perfectly - entering at your signal, placing stops without hesitation, cutting losses without hope, letting winners run despite fear. Mental rehearsal strengthens actual execution.'
        },
        { 
          subtitle: 'Dealing with Winning and Losing Streaks', 
          text: 'Both winning and losing streaks are dangerous. During Winning Streaks: You feel invincible (overconfidence bias). You start breaking rules because "you\'ve got the hot hand." Position sizes creep up. You take marginal setups. The problem: wins feel like skill even when they\'re luck. Random variance gives everyone hot streaks. How to handle: (1) Remind yourself this is normal variance, not genius, (2) Maintain exact same position sizes (don\'t increase because you\'re winning), (3) Stick to your plan even more rigidly (the tendency is to loosen up), (4) Take a break after big wins to avoid euphoria trading, (5) Review whether wins came from your edge or luck. During Losing Streaks: You feel like a failure. You question your strategy. You might revenge trade (trying to make it back) or freeze (too scared to trade). The problem: losses feel like personal failure even when they\'re normal variance. Even 60% win-rate traders have 5+ consecutive losses. How to handle: (1) Check if losses followed your plan (if yes, it\'s just variance; if no, fix the discipline issue), (2) Review historical data proving your strategy works, (3) Consider reducing position sizes temporarily (half risk per trade) to rebuild confidence, (4) Take a short break to reset emotionally (24-48 hours), (5) Remember that losing streaks end - regression to the mean guarantees it. The key insight: you can\'t control results (individual trades), only process (following your plan). Focus on executing your plan perfectly. Results take care of themselves over time.'
        },
        { 
          subtitle: 'The Professional Trader Mindset', 
          text: 'Professional traders think differently than amateurs. Amateurs think: "I need to be right." Professionals think: "I need to manage risk and let my edge play out." Being right on any single trade doesn\'t matter. Amateurs: "I\'m trading to get rich quick." Professionals: "I\'m trading to generate consistent returns over years by executing my statistical edge." Get-rich-quick thinking leads to overleveraging and account blowups. Amateurs: "That loss hurt - the market is against me." Professionals: "That loss was expected (part of my 40% loss rate) and within my risk parameters. On to the next trade." Losses aren\'t personal. Amateurs: "I feel like this stock will go up." Professionals: "My criteria are met: price at support, volume increasing, RSI oversold. This setup has a 60% win rate historically." Feelings aren\'t data. Amateurs: "I need to make back yesterday\'s loss today." Professionals: "Yesterday is irrelevant. Today I\'ll execute my plan. If no setups appear, I\'ll wait." No revenge trading. Amateurs: "Everyone is making money except me." Professionals: "I focus only on my plan and metrics. Comparison is irrelevant." Social media trading success is often fake. Amateurs: "I need to trade every day." Professionals: "I need to trade when my setups appear. Sometimes that\'s daily, sometimes it\'s once per week." Quality over quantity. Developing this mindset takes time. Fake it till you make it - act like a professional even when you don\'t feel like one. Talk to yourself like a professional would. Make decisions like a professional would. Eventually, it becomes natural.'
        },
        { 
          subtitle: 'Creating Your Mental Performance Plan', 
          text: 'Just as you have a trading plan, create a mental performance plan. Daily Practices: (1) Morning routine: Review market conditions, review your rules, set intention to follow your plan. (2) Pre-trade checklist: Deep breath, confirm entry criteria, visualize the trade from entry to both outcomes (win and loss), accept the risk. (3) Post-trade review: Did you follow your plan? Rate compliance 1-10. What did you learn? How did you feel? (4) Evening routine: Journal your trades, review what went well and what to improve, acknowledge good decisions even on losing trades. Weekly Practices: (1) Sunday preparation: Review last week\'s trades, calculate metrics (win rate, average R, compliance rate), identify patterns in mistakes, plan for the coming week. (2) Mental reset: Take a day off from trading and screens to prevent burnout. (3) Education: Study one trading concept or review your journal for patterns. Monthly Practices: (1) Deep performance review: Analyze full month of data, compare to goals, identify if issues are strategy (setups not working) or psychology (not following plan). (2) Strategy refinement: If you have 50+ trades of data, consider minor adjustments based on what\'s working. (3) Goal review: Are you on track? Do goals need adjustment? Stress Management: (1) Exercise 3-4x per week minimum (reduces stress, improves decision-making). (2) Meditation 10-15 minutes daily (improves emotional regulation and focus). (3) Sleep 7-8 hours (sleep-deprived traders take more risks and make worse decisions). (4) Limit caffeine (especially before trading - increases anxiety and impulsive behavior). (5) Social connection outside of trading (prevents isolated obsessive thinking). Emergency Procedures: (1) If daily loss limit hit, close platform and stop trading immediately. (2) If feeling emotional (angry, euphoric, desperate), take 30-minute break away from screens. (3) If making impulsive decisions, review your trading rules before next trade. (4) If questioning strategy after losses, review historical data proving it works. Your mental state is your most important edge. Protect it as aggressively as you protect your capital.'
        }
      ],
      key_points: [
        'Trading success is 80% psychology and 20% strategy - master your mind to master the markets',
        'Understand cognitive biases (loss aversion, recency, confirmation) and actively combat them',
        'The four emotions that destroy accounts: fear (causes panic), greed (causes overtrading), hope (prevents cutting losses), anger (causes revenge trading)',
        'Think in probabilities, not certainties - focus on executing your edge over many trades, not winning individual trades',
        'Discipline means following your plan especially when you don\'t want to - use checklists, track compliance, create consequences',
        'Winning streaks are as dangerous as losing streaks - maintain exact same process through both',
        'Separate self-worth from results - you are not your P&L, and individual trades don\'t define you',
        'Create a mental performance plan with daily routines, stress management, and emergency procedures',
        'Professional traders focus on process and risk management, not on being right or getting rich quick',
        'Build emotional resilience through preparation, acceptance of losses, and viewing trading as a probability game'
      ]
    }
  ];

  const [modules] = useState(mockModules);
  const [selectedModule, setSelectedModule] = useState(null);
  const [loading] = useState(false);

  const getDifficultyColor = (difficulty) => {
    const colors = {
      beginner: 'bg-green-100 text-green-700',
      intermediate: 'bg-yellow-100 text-yellow-700',
      advanced: 'bg-red-100 text-red-700',
    };
    return colors[difficulty.toLowerCase()] || 'bg-gray-100 text-gray-700';
  };

  if (loading) {
    return (
      <Layout>
        <div className="text-center py-12">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="text-center">
          <h1 className="text-4xl font-bold text-gray-100 mb-2">📚 Learn Trading</h1>
          <p className="text-gray-400">Master the fundamentals of stock trading</p>
        </div>

        {selectedModule ? (
          /* Module Detail View */
          <div>
            <button
              onClick={() => setSelectedModule(null)}
              className="text-yellow-500 hover:text-yellow-400 font-medium mb-4 flex items-center"
            >
              ← Back to all modules
            </button>
            
            <div className="card">
              <div className="flex items-start justify-between mb-6">
                <div>
                  <h2 className="text-3xl font-bold text-gray-100 mb-2">
                    {selectedModule.title}
                  </h2>
                  <div className="flex items-center space-x-3">
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold ${getDifficultyColor(selectedModule.difficulty)}`}>
                      {selectedModule.difficulty}
                    </span>
                    <span className="text-sm text-gray-400">
                      {selectedModule.duration} read
                    </span>
                  </div>
                </div>
              </div>

              <div className="prose max-w-none">
                <p className="text-lg text-gray-300 mb-6">{selectedModule.description}</p>
                
                <div className="space-y-6">
                  {selectedModule.content.map((section, index) => (
                    <div key={index}>
                      <h3 className="text-xl font-semibold text-gray-100 mb-3">
                        {section.subtitle}
                      </h3>
                      <p className="text-gray-300 leading-relaxed">
                        {section.text}
                      </p>
                    </div>
                  ))}
                </div>

                {selectedModule.key_points && selectedModule.key_points.length > 0 && (
                  <div className="mt-8 bg-yellow-500 border border-yellow-400 rounded-lg p-6">
                    <h3 className="text-lg font-semibold text-gray-900 mb-4">📝 Key Takeaways</h3>
                    <ul className="space-y-2">
                      {selectedModule.key_points.map((point, index) => (
                        <li key={index} className="text-gray-900 flex items-start">
                          <span className="text-gray-900 mr-2">•</span>
                          <span>{point}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          </div>
        ) : (
          /* Module List View */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {modules.map((module) => (
              <div
                key={module.id}
                onClick={() => setSelectedModule(module)}
                className="card hover:shadow-xl transition-shadow cursor-pointer"
              >
                <div className="flex items-start justify-between mb-4">
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(module.difficulty)}`}>
                    {module.difficulty}
                  </span>
                  <span className="text-3xl">{module.id === 1 ? '📊' : module.id === 2 ? '💰' : module.id === 3 ? '🎯' : module.id === 4 ? '⚖️' : '💼'}</span>
                </div>
                
                <h3 className="text-xl font-bold text-gray-100 mb-2">
                  {module.title}
                </h3>
                
                <p className="text-gray-400 text-sm mb-4 line-clamp-3">
                  {module.description}
                </p>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-400">{module.duration} read</span>
                  <span className="text-yellow-500 font-medium hover:text-yellow-400">
                    Read more →
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}

        {/* Practice Trading CTA */}
        {!selectedModule && (
          <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-8 text-white text-center">
            <h2 className="text-2xl font-bold mb-3">Ready to practice?</h2>
            <p className="text-primary-100 mb-6">
              Apply what you've learned with real market data and virtual money
            </p>
            <a
              href="/trade"
              className="inline-block bg-white text-primary-700 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors"
            >
              Start Trading
            </a>
          </div>
        )}
      </div>
    </Layout>
  );
}
