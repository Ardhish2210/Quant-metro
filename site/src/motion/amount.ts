export const places = (value: number) => {
  const text = String(Math.round(Math.abs(value) * 1000) / 1000)
  return text.includes('.') ? text.length - text.indexOf('.') - 1 : 0
}

// Indian number style, with a real minus sign. Rupees show two decimals or none.
export function amount(value: number, unit = '', digits = places(value)) {
  const decimals = unit === '₹' && digits === 1 ? 2 : digits
  const size = Math.abs(value).toLocaleString('en-IN', { minimumFractionDigits: decimals, maximumFractionDigits: decimals })
  const minus = value < 0 && /[1-9]/.test(size) ? '−' : ''
  return unit === '₹' ? `${minus}₹${size}` : `${minus}${size}${unit}`
}
