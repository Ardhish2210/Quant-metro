// What an option is worth at expiry, before the premium.
export const call = (spot: number, strike: number) => Math.max(spot - strike, 0)
export const put = (spot: number, strike: number) => Math.max(strike - spot, 0)
