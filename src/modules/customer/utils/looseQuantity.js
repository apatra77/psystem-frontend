function pick(obj, ...keys) {
  for (const key of keys) {
    const value = obj?.[key]
    if (value != null && value !== '') return value
  }
  return undefined
}

export function formatUnitLabel(unit) {
  const raw = String(unit ?? 'unit').trim()
  const normalized = raw.toLowerCase()
  if (normalized === 'tab' || normalized === 'tablet' || normalized === 'tablets') return 'Tablet'
  if (normalized === 'cap' || normalized === 'capsule' || normalized === 'capsules') return 'Capsule'
  if (normalized === 'ml') return 'ml'
  if (normalized === 'unit' || normalized === 'units') return 'Unit'
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase()
}

export function formatPackLabel(packType) {
  const raw = String(packType ?? 'pack').trim()
  if (!raw) return 'Pack'
  const normalized = raw.toLowerCase()
  if (normalized.includes('strip')) return 'Strip'
  if (normalized.includes('bottle')) return 'Bottle'
  if (normalized.includes('box')) return 'Box'
  if (normalized.includes('tube')) return 'Tube'
  return raw.charAt(0).toUpperCase() + raw.slice(1).toLowerCase()
}

export function resolveProductLooseMeta(item) {
  const packings = Array.isArray(item?.packings) ? item.packings : []
  const primary = packings[0] ?? {}
  const unitsPerPack =
    Number(pick(item, 'stockQuantityPerPack', 'stockQtyPerPack') ?? primary.quantity) || 1
  const stockUnit = pick(item, 'stockUnit', 'unit', 'unitOfMeasure') ?? primary.unit ?? 'TAB'
  const packType = pick(item, 'packType', 'packingType', 'sku') ?? primary.packingType ?? ''
  const looseQuantity =
    item?.looseQuantity === true ||
    item?.looseQuantity === 'true' ||
    String(item?.looseQuantity ?? '').toLowerCase() === 'yes'

  return {
    looseQuantity,
    unitsPerPack,
    packLabel: formatPackLabel(packType),
    unitLabel: formatUnitLabel(stockUnit),
    packType,
    stockUnit,
  }
}

function readInventoryNumber(item, product = {}, ...keys) {
  const packings = Array.isArray(item?.packings) ? item.packings : []
  const primary = packings[0] ?? {}
  const productPackings = Array.isArray(product?.packings) ? product.packings : []
  const productPrimary = productPackings[0] ?? {}

  for (const source of [item, primary, product, productPrimary]) {
    const value = pick(source, ...keys)
    if (value != null && value !== '') return Number(value)
  }

  return NaN
}

/** Customer catalog stock from full-pack / loose inventory fields. */
export function resolveCustomerProductStock(item, fallbackStock = 0) {
  const fullPackQuantity = readInventoryNumber(item, item, 'fullPackQuantity', 'fullPackQty')
  const looseUnitQuantity = readInventoryNumber(item, item, 'looseUnitQuantity', 'looseUnitQty', 'looseQty')
  const looseSaleAllowed = resolveLooseSaleAllowed(item, item)

  if (!Number.isFinite(fullPackQuantity)) {
    const stock = Number(fallbackStock) || 0
    return {
      stock,
      fullPackQuantity: undefined,
      looseUnitQuantity: Number.isFinite(looseUnitQuantity) ? Math.max(0, looseUnitQuantity) : 0,
      looseSaleAllowed,
      inStock: stock > 0,
    }
  }

  const fullPacks = Math.max(0, fullPackQuantity)
  const looseUnits = Number.isFinite(looseUnitQuantity) ? Math.max(0, looseUnitQuantity) : 0

  if (fullPacks > 0) {
    return {
      stock: fullPacks,
      fullPackQuantity: fullPacks,
      looseUnitQuantity: looseUnits,
      looseSaleAllowed,
      inStock: true,
    }
  }

  if (looseSaleAllowed && looseUnits > 0) {
    return {
      stock: looseUnits,
      fullPackQuantity: 0,
      looseUnitQuantity: looseUnits,
      looseSaleAllowed,
      inStock: true,
    }
  }

  return {
    stock: 0,
    fullPackQuantity: 0,
    looseUnitQuantity: looseUnits,
    looseSaleAllowed,
    inStock: false,
  }
}

export function isProductInStock(product = {}) {
  if (Number.isFinite(Number(product?.stock))) return Number(product.stock) > 0
  return resolveCustomerProductStock(product).inStock
}

export function getProductStockLimits(product = {}) {
  const inventory = resolveCustomerProductStock(product, product.stock)
  const maxFullPacks = Number.isFinite(inventory.fullPackQuantity)
    ? Math.max(0, inventory.fullPackQuantity)
    : Math.max(0, Number(inventory.stock) || 0)

  return {
    maxFullPacks,
    maxLooseUnits: inventory.looseSaleAllowed
      ? Math.max(0, Number(inventory.looseUnitQuantity) || 0)
      : 0,
    looseSaleAllowed: inventory.looseSaleAllowed,
  }
}

/** Stock limits when picking qty to buy — avoids zero caps when catalog omits loose unit counts. */
export function getPurchaseStockLimits(product = {}) {
  const limits = getProductStockLimits(product)
  const allowsLoose = productAllowsLoose(product) || limits.looseSaleAllowed

  if (!allowsLoose || !isProductInStock(product)) {
    return { ...limits, looseSaleAllowed: allowsLoose }
  }

  let { maxFullPacks, maxLooseUnits } = limits

  if (maxFullPacks <= 0) {
    const fullFallback = Number(product.fullPackQuantity)
    const stockFallback = Math.max(0, Number(product.stock) || 0)
    if (Number.isFinite(fullFallback) && fullFallback > 0) maxFullPacks = fullFallback
    else if (stockFallback > 0) maxFullPacks = stockFallback
  }

  if (maxLooseUnits <= 0 && maxFullPacks > 0) {
    const unitsPerPack = getProductUnitsPerPack(product)
    maxLooseUnits = Math.max(unitsPerPack - 1, 1)
  }

  return {
    maxFullPacks,
    maxLooseUnits,
    looseSaleAllowed: allowsLoose,
  }
}

export function clampPackQuantity(product, requestedQty) {
  const { maxFullPacks } = getProductStockLimits(product)
  const requested = Math.max(0, Number(requestedQty) || 0)

  if (requested <= 0) {
    return { qty: 0, capped: false, maxQty: maxFullPacks }
  }

  const qty = Math.min(requested, maxFullPacks)
  return { qty, capped: requested > maxFullPacks, maxQty: maxFullPacks }
}

export function clampLooseQuantities(product, fullPackQty, looseUnitQty, { forPurchase = false } = {}) {
  const { maxFullPacks, maxLooseUnits, looseSaleAllowed } = forPurchase
    ? getPurchaseStockLimits(product)
    : getProductStockLimits(product)
  const requestedFull = Math.max(0, Number(fullPackQty) || 0)
  const requestedLoose = Math.max(0, Number(looseUnitQty) || 0)
  const nextFull = Math.min(requestedFull, maxFullPacks)
  const nextLoose = looseSaleAllowed ? Math.min(requestedLoose, maxLooseUnits) : 0

  return {
    fullPackQty: nextFull,
    looseUnitQty: nextLoose,
    capped: nextFull < requestedFull || nextLoose < requestedLoose,
    maxFullPacks,
    maxLooseUnits,
  }
}

/** Same pack/loose resolution as cart `addItem` (clamp + inventory fallback). */
export function resolveLoosePurchaseQuantities(product, fullPackQty, looseUnitQty) {
  const clampSource = productForStockClamp(product)
  const requestedFull = Math.max(0, Number(fullPackQty) || 0)
  const requestedLoose = Math.max(0, Number(looseUnitQty) || 0)
  const unitsPerPack = getProductUnitsPerPack(clampSource)
  const requestedTotal = requestedFull * unitsPerPack + requestedLoose

  const clamped = clampLooseQuantities(clampSource, requestedFull, requestedLoose, { forPurchase: true })
  let full = clamped.fullPackQty
  let loose = clamped.looseUnitQty
  let totalUnits = full * unitsPerPack + loose
  const usedInventoryFallback = totalUnits === 0 && requestedTotal > 0

  if (usedInventoryFallback) {
    full = requestedFull
    loose = requestedLoose
    totalUnits = requestedTotal
  }

  return {
    fullPackQty: full,
    looseUnitQty: loose,
    totalUnits,
    capped: clamped.capped && !usedInventoryFallback,
    usedInventoryFallback,
    maxFullPacks: clamped.maxFullPacks,
    maxLooseUnits: clamped.maxLooseUnits,
  }
}

/** Pack + loose counts when opening the loose modal from an existing cart line. */
export function resolveLooseCountsFromCartLine(item, product = {}) {
  if (!item) return { fullPackQty: 0, looseUnitQty: 0 }

  const unitsPerPack = getProductUnitsPerPack(item.unitsPerPack != null ? item : product)
  const hasFp = item.fullPackQty != null && item.fullPackQty !== '' && !Number.isNaN(Number(item.fullPackQty))
  const hasLu = item.looseUnitQty != null && item.looseUnitQty !== '' && !Number.isNaN(Number(item.looseUnitQty))
  let fullPackQty = hasFp ? Math.max(0, Number(item.fullPackQty)) : 0
  let looseUnitQty = hasLu ? Math.max(0, Number(item.looseUnitQty)) : 0
  const fromParts = fullPackQty * unitsPerPack + looseUnitQty
  const qtyTotal = Number(item.qty) || 0

  if (fromParts === 0 && qtyTotal > 0) {
    fullPackQty = Math.floor(qtyTotal / unitsPerPack)
    looseUnitQty = qtyTotal % unitsPerPack
  }

  return { fullPackQty, looseUnitQty }
}

export function productForStockClamp(source = {}) {
  if (Number.isFinite(Number(source.maxFullPacks))) {
    return {
      stock: source.maxFullPacks,
      fullPackQuantity: source.maxFullPacks,
      looseUnitQuantity: source.maxLooseUnits,
      looseSaleAllowed: source.looseSaleAllowed,
      looseQuantity: source.looseSaleAllowed,
    }
  }

  return source
}

function applyCartLineStockFloors(context = {}, cartLine = null) {
  if (!cartLine) return context

  const currentFull = Number(cartLine.fullPackQty) || 0
  const currentLoose = Number(cartLine.looseUnitQty) || 0
  const purchaseLimits = getPurchaseStockLimits(context)

  return {
    ...context,
    maxFullPacks: Math.max(
      Number(context.maxFullPacks) || 0,
      currentFull,
      purchaseLimits.maxFullPacks,
    ),
    maxLooseUnits: Math.max(
      Number(context.maxLooseUnits) || 0,
      currentLoose,
      purchaseLimits.maxLooseUnits,
    ),
  }
}

/** Merge catalog product with cart line inventory for loose clamp / modal steppers. */
export function mergeLooseStockContext(product = {}, cartLine = null) {
  if (!cartLine) return productForStockClamp(product)

  const fromLine = productForStockClamp(cartLine)
  const merged = {
    ...product,
    ...fromLine,
    id: product.id ?? cartLine.id,
    name: product.name ?? cartLine.name,
    price: product.price ?? cartLine.price,
    mrp: product.mrp ?? cartLine.mrp,
    pack: product.pack ?? cartLine.pack,
    unitsPerPack: getProductUnitsPerPack({
      ...product,
      unitsPerPack: product.unitsPerPack ?? cartLine.unitsPerPack,
    }),
    looseSaleAllowed: true,
    looseQuantity: true,
  }

  return applyCartLineStockFloors(merged, cartLine)
}

export function resolveLooseSaleAllowed(item, product = {}) {
  const allowed = pick(item, 'looseSaleAllowed', 'looseSaleEnabled', 'allowLoose')
  if (allowed === true || allowed === 'true') return true
  if (allowed === false || allowed === 'false') return false

  const productFlag = pick(product, 'looseSaleAllowed', 'looseSaleEnabled', 'allowLoose')
  if (productFlag === true || productFlag === 'true') return true
  if (productFlag === false || productFlag === 'false') return false

  if (product?.looseQuantity === true || product?.looseQuantity === 'true') return true
  return false
}

export function productAllowsLoose(product) {
  return (
    product?.looseSaleAllowed === true ||
    product?.looseSaleAllowed === 'true' ||
    product?.looseQuantity === true ||
    product?.looseQuantity === 'true'
  )
}

export function isLooseCartLine(item) {
  return item?.looseSaleAllowed === true && item?.looseQuantity === true
}

/** Whether this cart line uses pack + loose unit counts (including after GET cart refresh). */
export function hasLooseStyleCartLine(item) {
  if (!item) return false
  if (isLooseCartLine(item)) return true
  const full = Number(item.fullPackQty) || 0
  const loose = Number(item.looseUnitQty) || 0
  return item.looseSaleAllowed === true && item.packBased === true && (full > 0 || loose > 0)
}

/** Qty to show on ADD/stepper controls when API returns pack fields but qty is missing. */
export function resolveCartLineDisplayQty(item) {
  if (!item) return 0

  if (hasLooseStyleCartLine(item) || isLooseCartLine(item)) {
    const full = Number(item.fullPackQty) || 0
    const loose = Number(item.looseUnitQty) || 0
    const total = full * getProductUnitsPerPack(item) + loose
    if (total > 0) return total
  }

  const summary = formatLooseCartSummary(item)
  if (summary?.totalUnits > 0) return summary.totalUnits

  return Number(item.qty) || 0
}

export function getProductUnitsPerPack(product) {
  const units = Number(product?.unitsPerPack)
  return Number.isFinite(units) && units > 0 ? units : 1
}

export function calcLooseLineAmounts(product, fullPackQty, looseUnitQty) {
  const unitsPerPack = getProductUnitsPerPack(product)
  const fullPacks = Math.max(0, Number(fullPackQty) || 0)
  const looseUnits = Math.max(0, Number(looseUnitQty) || 0)
  const packPrice = Number(product?.price) || 0
  const packMrp = Number(product?.mrp) || packPrice
  const unitPrice = packPrice / unitsPerPack
  const unitMrp = packMrp / unitsPerPack

  return {
    unitsPerPack,
    fullPacks,
    looseUnits,
    totalUnits: fullPacks * unitsPerPack + looseUnits,
    subtotal: fullPacks * packPrice + looseUnits * unitPrice,
    mrpTotal: fullPacks * packMrp + looseUnits * unitMrp,
    unitPrice,
    unitMrp,
  }
}

export function formatLoosePackLine(product) {
  const unitsPerPack = getProductUnitsPerPack(product)
  const packLabel = product?.packLabel ?? 'Pack'
  const unitLabel = (product?.unitLabel ?? 'Unit').toLowerCase()
  const unitPlural = unitsPerPack === 1 ? unitLabel : `${unitLabel}s`
  return `${packLabel} (${unitsPerPack} ${unitPlural})`
}

export function formatLooseUnitLine(product) {
  const unitLabel = product?.unitLabel ?? 'Unit'
  return `${unitLabel} (1 ${unitLabel.toLowerCase()})`
}

export function formatLooseCartSummary(item) {
  if (!isLooseCartLine(item) && !hasLooseStyleCartLine(item)) return null

  const parts = []
  const packLabel = item.packLabel ?? 'Pack'
  const unitLabel = item.unitLabel ?? 'Unit'
  const fullPackQty = Number(item.fullPackQty) || 0
  const looseUnitQty = Number(item.looseUnitQty) || 0
  const unitsPerPack = getProductUnitsPerPack(item)
  const totalUnits = fullPackQty * unitsPerPack + looseUnitQty

  if (fullPackQty > 0) {
    parts.push(`${fullPackQty} ${packLabel.toLowerCase()}${fullPackQty === 1 ? '' : 's'}`)
  }
  if (looseUnitQty > 0) {
    parts.push(`${looseUnitQty} ${unitLabel.toLowerCase()}${looseUnitQty === 1 ? '' : 's'}`)
  }

  if (!parts.length) return null

  const unitPlural = totalUnits === 1 ? unitLabel.toLowerCase() : `${unitLabel.toLowerCase()}s`
  return {
    short: parts.join(' + '),
    long: `${parts.join(' + ')} (${totalUnits} ${unitPlural})`,
    totalUnits,
  }
}

export function formatPackCartSummary(item) {
  const packLabel = item?.packLabel ?? 'Pack'
  const unitLabel = item?.unitLabel ?? 'Unit'
  const packCount = Number(item?.fullPackQty ?? item?.qty) || 0
  const unitsPerPack = getProductUnitsPerPack(item)
  const totalUnits = packCount * unitsPerPack
  const packLower = packLabel.toLowerCase()
  const unitLower = unitLabel.toLowerCase()

  return {
    short: `${packCount} ${packLower}${packCount === 1 ? '' : 's'}`,
    detail: `${packCount} ${packLower}${packCount === 1 ? '' : 's'} (${totalUnits} ${totalUnits === 1 ? unitLower : `${unitLower}s`})`,
    totalUnits,
  }
}

export function getCartLineSubtotal(item) {
  if (isLooseCartLine(item)) {
    const { subtotal } = calcLooseLineAmounts(item, item.fullPackQty, item.looseUnitQty)
    return subtotal
  }
  if (Number.isFinite(Number(item?.lineTotal))) return Number(item.lineTotal)
  return (Number(item?.price) || 0) * (Number(item?.qty) || 0)
}

export function getCartLineMrpTotal(item) {
  if (isLooseCartLine(item)) {
    const { mrpTotal } = calcLooseLineAmounts(item, item.fullPackQty, item.looseUnitQty)
    return mrpTotal
  }
  return (Number(item?.mrp) || Number(item?.price) || 0) * (Number(item?.qty) || 0)
}
