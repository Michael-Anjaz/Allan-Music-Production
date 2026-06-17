'use client'

import Image from 'next/image'
import { useCart } from '@/lib/CartContext'

const STUDIO_WA = process.env.NEXT_PUBLIC_WA || '6285776292191'

interface Props {
  onClose: () => void
}

export default function CartDrawer({ onClose }: Props) {
  const { items, removeFromCart, clearCart, totalItems, totalPrice } = useCart()

  const fmt = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  const handleCheckout = () => {
    if (items.length === 0) return

    const lines = items.map(
      (i) => `• ${i.product.name} — ${fmt(i.product.price)}`
    )

    const msg =
      `Halo! Saya ingin memesan:\n\n` +
      `${lines.join('\n')}\n\n` +
      `*Total: ${fmt(totalPrice)}*\n\n` +
      `Bisa bantu proses pesanan saya?`

    window.open(
      `https://wa.me/${STUDIO_WA}?text=${encodeURIComponent(msg)}`,
      '_blank'
    )
  }

  return (
    <>
      <style>{`
        .cart-overlay {
          position: fixed; inset: 0;
          background: rgba(13,13,13,0.5);
          z-index: 300;
          animation: cartFadeIn 0.2s ease;
        }

        @keyframes cartFadeIn {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        .cart-drawer {
          position: fixed; top: 0; right: 0; bottom: 0;
          width: 100%; max-width: 420px;
          background: var(--white);
          z-index: 301;
          display: flex; flex-direction: column;
          animation: cartSlideIn 0.3s cubic-bezier(0.16,1,0.3,1);
          box-shadow: -8px 0 40px rgba(0,0,0,0.12);
        }

        @keyframes cartSlideIn {
          from { transform: translateX(100%); }
          to { transform: translateX(0); }
        }

        .cart-header {
          display: flex; align-items: center; justify-content: space-between;
          padding: 24px 28px;
          border-bottom: 1px solid var(--gray-200);
          flex-shrink: 0;
        }

        .cart-header-title {
          display: flex; align-items: center; gap: 10px;
          font-family: var(--font-display);
          font-size: 22px;
          font-weight: 500;
        }

        .cart-header-icon { font-size: 20px; }

        .cart-close {
          width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center;
          background: var(--gray-100);
          border: none;
          cursor: pointer;
          font-size: 18px;
          color: var(--gray-600);
          transition: background 0.2s;
        }

        .cart-close:hover {
          background: var(--gray-200);
        }

        .cart-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px 28px;
        }

        .cart-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          height: 100%;
          color: var(--gray-400);
          text-align: center;
          gap: 12px;
        }

        .cart-empty-icon { font-size: 48px; }

        .cart-empty-text {
          font-size: 14px;
          color: var(--gray-600);
        }

        .cart-item {
          display: flex;
          gap: 16px;
          align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid var(--gray-200);
        }

        .cart-item:last-child {
          border-bottom: none;
        }

        .cart-item-img {
          width: 72px;
          height: 72px;
          flex-shrink: 0;
          background: var(--gray-100);
          position: relative;
          overflow: hidden;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 28px;
        }

        .cart-item-info {
          flex: 1;
          min-width: 0;
        }

        .cart-item-cat {
          font-size: 10px;
          letter-spacing: 0.12em;
          text-transform: uppercase;
          color: var(--gold);
          font-weight: 500;
          margin-bottom: 4px;
        }

        .cart-item-name {
          font-family: var(--font-display);
          font-size: 16px;
          font-weight: 500;
          margin-bottom: 4px;
          line-height: 1.2;
          white-space: nowrap;
          overflow: hidden;
          text-overflow: ellipsis;
        }

        .cart-item-price {
          font-size: 14px;
          font-weight: 500;
          color: var(--black);
        }

        .cart-item-remove {
          background: none;
          border: none;
          cursor: pointer;
          color: var(--gray-400);
          font-size: 18px;
          padding: 4px;
          transition: color 0.2s;
          flex-shrink: 0;
        }

        .cart-item-remove:hover {
          color: #e53e3e;
        }

        .cart-footer {
          border-top: 1px solid var(--gray-200);
          padding: 24px 28px;
          flex-shrink: 0;
        }

        .cart-summary {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 6px;
        }

        .cart-summary-label {
          font-size: 13px;
          color: var(--gray-600);
        }

        .cart-summary-count {
          font-size: 13px;
          font-weight: 500;
        }

        .cart-total {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 20px;
          padding-top: 12px;
          border-top: 1px solid var(--gray-200);
        }

        .cart-total-label {
          font-size: 15px;
          font-weight: 500;
        }

        .cart-total-price {
          font-family: var(--font-display);
          font-size: 24px;
          font-weight: 600;
        }

        .cart-btn-checkout {
          width: 100%;
          padding: 16px;
          background: var(--black);
          color: var(--white);
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 10px;
        }

        .cart-btn-checkout:hover {
          background: #333;
        }

        .cart-btn-checkout:disabled {
          background: var(--gray-400);
          cursor: not-allowed;
        }

        .cart-btn-clear {
          width: 100%;
          padding: 12px;
          background: transparent;
          color: var(--gray-600);
          font-family: var(--font-body);
          font-size: 13px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          border: 1px solid var(--gray-200);
          cursor: pointer;
          transition: all 0.2s;
        }

        .cart-btn-clear:hover {
          border-color: var(--gray-400);
          color: var(--black);
        }
      `}</style>

      <div className="cart-overlay" onClick={onClose} />

      <div className="cart-drawer">
        <div className="cart-header">
          <div className="cart-header-title">
            <span className="cart-header-icon">🛒</span>
            Shopping Cart
          </div>
          <button className="cart-close" onClick={onClose}>
            ✕
          </button>
        </div>

        <div className="cart-body">
          {items.length === 0 ? (
            <div className="cart-empty">
              <span className="cart-empty-icon">🛒</span>
              <div className="cart-empty-text">
                Keranjang kamu masih kosong
              </div>
            </div>
          ) : (
            items.map(({ product }) => (
              <div key={product.id} className="cart-item">
                <div className="cart-item-img">
                  {product.image_url ? (
                    <Image
                      src={product.image_url}
                      alt={product.name}
                      fill
                      style={{ objectFit: 'cover' }}
                    />
                  ) : (
                    <span>{product.emoji}</span>
                  )}
                </div>

                <div className="cart-item-info">
                  <div className="cart-item-cat">{product.category}</div>
                  <div className="cart-item-name">{product.name}</div>
                  <div className="cart-item-price">
                    {fmt(product.price)}
                  </div>
                </div>

                <button
                  className="cart-item-remove"
                  onClick={() => removeFromCart(product.id)}
                  title="Hapus"
                >
                  🗑
                </button>
              </div>
            ))
          )}
        </div>

        <div className="cart-footer">
          <div className="cart-summary">
            <span className="cart-summary-label">Items in cart</span>
            <span className="cart-summary-count">{totalItems}</span>
          </div>

          <div className="cart-total">
            <span className="cart-total-label">Total</span>
            <span className="cart-total-price">{fmt(totalPrice)}</span>
          </div>

          <button
            className="cart-btn-checkout"
            onClick={handleCheckout}
            disabled={items.length === 0}
          >
            Proceed to Checkout ↗
          </button>

          <button className="cart-btn-clear" onClick={clearCart}>
            Clear Cart
          </button>
        </div>
      </div>
    </>
  )
}