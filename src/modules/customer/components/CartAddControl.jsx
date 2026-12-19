import { useMemo, useState } from 'react'
import { Minus, Plus } from 'lucide-react'
import { useCartStore } from '@/app/store/cartStore'
import { fmtINR } from '@/app/utils/format'
import { colors } from '@/app/themes/colors'
import LooseQuantityModal from '@/modules/customer/components/LooseQuantityModal'
import { useCustomerAuthPrompt } from '@/app/providers/customerAuthPrompt'
import { PATHS, buildPath } from '@/app/router/paths'
import {
  formatLooseCartSummary,
  getProductUnitsPerPack,
  hasLooseStyleCartLine,
  mergeLooseStockContext,
  productAllowsLoose,
  resolveCartLineDisplayQty,
  resolveLooseCountsFromCartLine,
} from '@/modules/customer/utils/looseQuantity'

/**
 * Add-to-cart control: ADD pill before the item is in cart,
 * then a − qty + stepper once added.
 * Products with loose quantity open a picker modal on ADD.
 */
export default function CartAddControl({
  product,
  size = 'md',
  showPrice = false,
  fullWidth = false,
  className = '',
  onInteract,
}) {
  const addItem = useCartStore((s) => s.addItem)
  const setQty = useCartStore((s) => s.setQty)
  const setLooseQty = useCartStore((s) => s.setLooseQty)
  const cartItem = useCartStore((s) => s.items.find((i) => String(i.id) === String(product.id)))
  const cartQty = resolveCartLineDisplayQty(cartItem)
  const [pending, setPending] = useState(false)
  const [modalOpen, setModalOpen] = useState(false)
  const { requireAuth } = useCustomerAuthPrompt()

  const looseCartLine = hasLooseStyleCartLine(cartItem)
  const allowsLoose = productAllowsLoose(product) || looseCartLine
  const looseProduct = useMemo(
    () => (cartItem ? mergeLooseStockContext(product, cartItem) : product),
    [product, cartItem],
  )
  const stock = product.stock ?? 999
  const disabled = stock <= 0 || pending
  const off = product.mrp > product.price ? Math.round(((product.mrp - product.price) / product.mrp) * 100) : 0
  const isLarge = size === 'lg'

  const stepperHeight = isLarge ? 44 : 36
  const stepperMinWidth = fullWidth ? undefined : isLarge ? 132 : 108
  const btnSize = isLarge ? 36 : 30
  const iconSize = isLarge ? 16 : 14
  const qtyText = isLarge ? '15px' : '13px'
  const addPadding = isLarge ? 'px-10 py-2.5 text-[14px]' : 'px-4 py-2 text-[11px]'

  const stop = (e) => {
    e.stopPropagation()
    onInteract?.(e)
  }

  const run = async (action) => {
    if (pending) return
    setPending(true)
    try {
      await action()
    } finally {
      setPending(false)
    }
  }

  const decrease = (e) => {
    stop(e)
    run(() => setQty(product.id, cartQty - 1))
  }

  const increase = (e) => {
    stop(e)
    run(() => setQty(product.id, cartQty + 1))
  }

  const add = (e) => {
    stop(e)
    const signedIn = requireAuth({
      redirectTo: buildPath(PATHS.customer.product, { id: product.id }),
      /* Loose items need the quantity picker, so they just land on the product page. */
      onAuthenticated: allowsLoose ? undefined : () => useCartStore.getState().addItem(product, 1),
    })
    if (!signedIn) return
    if (allowsLoose) {
      setModalOpen(true)
      return
    }
    run(() => addItem(product, 1))
  }

  const handleLooseConfirm = async ({ fullPackQty, looseUnitQty, totalUnits }) => {
    if (!totalUnits) {
      await run(() =>
        setLooseQty(product.id, { fullPackQty: 0, looseUnitQty: 0, totalUnits: 0 }),
      )
    } else {
      await run(() =>
        addItem(looseProduct, {
          loose: true,
          fullPackQty,
          looseUnitQty,
          totalUnits,
        }),
      )
    }
    setModalOpen(false)
  }

  const handleLooseLiveChange = async ({ fullPackQty, looseUnitQty, totalUnits }) => {
    const unitsPerPack = getProductUnitsPerPack(looseProduct)
    const nextTotal =
      totalUnits ?? Math.max(0, fullPackQty) * unitsPerPack + Math.max(0, looseUnitQty)

    if (!nextTotal) {
      await run(() =>
        setLooseQty(product.id, { fullPackQty: 0, looseUnitQty: 0, totalUnits: 0 }),
      )
      setModalOpen(false)
      return
    }

    await run(() =>
      setLooseQty(product.id, {
        fullPackQty: Math.max(0, fullPackQty),
        looseUnitQty: Math.max(0, looseUnitQty),
        totalUnits: nextTotal,
      }),
    )
  }

  const looseSummary = looseCartLine ? formatLooseCartSummary(cartItem) : null
  const inCart = Boolean(cartItem) && (cartQty > 0 || looseCartLine)
  const modalLiveUpdate = inCart && allowsLoose
  const modalInitial = useMemo(
    () => resolveLooseCountsFromCartLine(cartItem, product),
    [cartItem, product],
  )
  const widthClass = fullWidth ? 'w-full' : ''

  return (
    <>
      <div className={`flex flex-col gap-2.5 ${widthClass} ${className}`} onClick={stop} onKeyDown={stop}>
        {showPrice && (
          <div className="flex items-end gap-2.5">
            <span
              className={`font-extrabold tabular-nums ${isLarge ? 'text-[30px]' : 'text-[16px]'}`}
              style={{ color: colors.textBright }}
            >
              {fmtINR(product.price)}
            </span>
            {off > 0 && (
              <span
                className={`line-through ${isLarge ? 'text-[15px] mb-1' : 'text-[12px] mb-0.5'}`}
                style={{ color: colors.textDim }}
              >
                {fmtINR(product.mrp)}
              </span>
            )}
          </div>
        )}

        {!inCart ? (
          <button
            type="button"
            disabled={disabled}
            onClick={add}
            className={`rounded-full font-extrabold tracking-[0.08em] transition-opacity disabled:cursor-not-allowed disabled:opacity-45 ${fullWidth ? 'w-full' : 'self-start'} ${addPadding}`}
            style={{ background: colors.primaryBtn, color: colors.accentText }}
            aria-label={`Add ${product.name} to cart`}
          >
            ADD
          </button>
        ) : allowsLoose ? (
          <button
            type="button"
            disabled={pending}
            onClick={(e) => {
              stop(e)
              setModalOpen(true)
            }}
            className={`rounded-full font-bold transition-opacity disabled:cursor-not-allowed disabled:opacity-45 ${fullWidth ? 'w-full' : 'self-start'} px-4 py-2 text-[10px]`}
            style={{
              color: colors.accent,
              background: 'rgba(64,222,170,0.10)',
              border: `1.5px solid ${colors.accent}`,
            }}
          >
            {looseSummary?.short ?? 'In cart'} · Edit
          </button>
        ) : (
          <div
            className={`inline-flex items-center justify-between rounded-full ${fullWidth ? 'w-full' : ''}`}
            style={{
              minWidth: stepperMinWidth,
              height: stepperHeight,
              border: `1.5px solid ${colors.accent}`,
              background: 'rgba(64,222,170,0.10)',
            }}
            role="group"
            aria-label={`Quantity for ${product.name}`}
          >
            <button
              type="button"
              onClick={decrease}
              disabled={pending}
              className="flex shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-45"
              style={{ width: btnSize, height: btnSize, marginLeft: 3, color: colors.accent }}
              aria-label="Decrease quantity"
            >
              <Minus size={iconSize} strokeWidth={2.5} />
            </button>

            <span
              className="min-w-[28px] flex-1 text-center font-extrabold tabular-nums"
              style={{ color: colors.textBright, fontSize: qtyText }}
            >
              {cartQty}
            </span>

            <button
              type="button"
              onClick={increase}
              disabled={pending}
              className="flex shrink-0 items-center justify-center rounded-full transition-opacity hover:opacity-80 disabled:cursor-not-allowed disabled:opacity-45"
              style={{ width: btnSize, height: btnSize, marginRight: 3, color: colors.accent }}
              aria-label="Increase quantity"
            >
              <Plus size={iconSize} strokeWidth={2.5} />
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <LooseQuantityModal
          product={looseProduct}
          cartLine={cartItem}
          liveUpdate={modalLiveUpdate}
          onClose={() => setModalOpen(false)}
          onConfirm={handleLooseConfirm}
          onLiveChange={modalLiveUpdate ? handleLooseLiveChange : undefined}
          initialFullPackQty={modalInitial.fullPackQty}
          initialLooseUnitQty={modalInitial.looseUnitQty}
          saving={pending}
        />
      )}
    </>
  )
}
