'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Product } from '@/lib/types'
import { useCart } from '@/lib/CartContext'

const STUDIO_WA = process.env.NEXT_PUBLIC_WA || '6285776292191'

interface Props {
  product: Product
  onClose: () => void
}

export default function ProductModal({ product, onClose }: Props) {
  const [showPayment, setShowPayment] = useState(false)
  const [buyerName, setBuyerName] = useState('')
  const [buyerWa, setBuyerWa] = useState('')
  const [buyerEmail, setBuyerEmail] = useState('')
  const [addedToCart, setAddedToCart] = useState(false)

  const { addToCart } = useCart()

  const fmt = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  const handleAddToCart = () => {
    const added = addToCart(product)

    if (!added) {
      alert('Produk sudah ada di keranjang')
      return
    }

    setAddedToCart(true)
    setTimeout(() => setAddedToCart(false), 2000)
  }

  const handleBuyWA = () => {
    const msg = `Halo! Saya tertarik dengan produk *${product.name}* (${fmt(product.price)}). Bisa info lebih lanjut?`
    window.open(`https://wa.me/${STUDIO_WA}?text=${encodeURIComponent(msg)}`, '_blank')
  }

  const handleConfirmPayment = () => {
    if (!buyerName || !buyerWa) {
      alert('Mohon isi nama dan nomor WhatsApp.')
      return
    }

    const msg =
      `Halo! Saya ingin konfirmasi pembayaran:\n\n` +
      `*Produk:* ${product.name}\n` +
      `*Harga:* ${fmt(product.price)}\n` +
      `*Nama:* ${buyerName}\n` +
      `*WA:* ${buyerWa}` +
      `${buyerEmail ? '\n*Email:* ' + buyerEmail : ''}` +
      `\n\n[Lampirkan screenshot bukti pembayaran di sini]`

    window.open(
      `https://wa.me/${STUDIO_WA}?text=${encodeURIComponent(msg)}`,
      '_blank'
    )

    onClose()
  }

  return (
    <>
      <style>{`
        .modal-overlay {
          position: fixed; inset: 0;
          background: rgba(13,13,13,0.6);
          z-index: 200;
          display: flex; align-items: center; justify-content: center;
          padding: 24px;
          backdrop-filter: blur(4px);
          animation: fadeIn 0.2s ease;
        }
        @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }

        .modal {
          background: var(--white);
          max-width: 720px; width: 100%;
          max-height: 90vh; overflow-y: auto;
          position: relative;
        }

        .modal-close {
          position: absolute; top: 20px; right: 20px;
          width: 36px; height: 36px;
          display: flex; align-items: center; justify-content: center;
          cursor: pointer; font-size: 20px; color: var(--gray-600);
          background: var(--gray-100); border: none; z-index: 1;
        }
        .modal-close:hover { background: var(--gray-200); }

        .modal-img {
          width: 100%; aspect-ratio: 16/9;
          background: linear-gradient(135deg, var(--gray-100), var(--gray-200));
          display: flex; align-items: center; justify-content: center;
          font-size: 64px; position: relative;
        }

        .modal-body { padding: 36px 40px 40px; }

        .modal-cat {
          font-size: 11px;
          letter-spacing: 0.15em;
          text-transform: uppercase;
          color: var(--gold);
          font-weight: 500;
          margin-bottom: 10px;
        }

        .modal-title {
          font-family: var(--font-display);
          font-size: 36px;
          font-weight: 500;
          margin-bottom: 12px;
          line-height: 1.1;
        }

        .modal-price {
          font-family: var(--font-display);
          font-size: 28px;
          font-weight: 600;
          margin-bottom: 16px;
        }

        .modal-meta {
          display: flex;
          gap: 16px;
          flex-wrap: wrap;
          margin-bottom: 20px;
          font-size: 13px;
          color: var(--gray-600);
        }

        .modal-desc {
          font-size: 14px;
          color: var(--gray-600);
          line-height: 1.8;
          margin-bottom: 24px;
        }

        .modal-audio { margin-bottom: 28px; }

        .modal-audio-label {
          font-size: 12px;
          letter-spacing: 0.1em;
          text-transform: uppercase;
          color: var(--gray-600);
          margin-bottom: 10px;
        }

        .modal-audio audio { width: 100%; }

        .modal-actions {
          display: flex;
          flex-direction: column;
          gap: 10px;
        }

        .modal-actions-row {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .btn-primary {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 15px 16px;
          background: var(--black);
          color: var(--white);
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          transition: background 0.2s;
          white-space: nowrap;
        }

        .btn-primary:hover { background: #333; }

        .btn-cart {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 15px 16px;
          background: var(--gold);
          color: #0D0D0D;
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          border: none;
          cursor: pointer;
          transition: opacity 0.2s;
          white-space: nowrap;
        }

        .btn-cart:hover { opacity: 0.85; }
        .btn-cart.added { background: #4caf50; color: white; }

        .btn-outline {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          width: 100%;
          padding: 13px 16px;
          background: transparent;
          color: var(--gray-600);
          font-family: var(--font-body);
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.07em;
          text-transform: uppercase;
          border: 1px solid var(--gray-200);
          cursor: pointer;
          transition: all 0.2s;
        }

        .btn-outline:hover {
          border-color: var(--black);
          color: var(--black);
        }

        .form-group { margin-bottom: 20px; }

        .form-label {
          display: block;
          font-size: 12px;
          font-weight: 500;
          letter-spacing: 0.08em;
          text-transform: uppercase;
          color: var(--gray-600);
          margin-bottom: 8px;
        }

        .form-input {
          width: 100%;
          padding: 12px 16px;
          font-family: var(--font-body);
          font-size: 14px;
          border: 1px solid var(--gray-200);
          background: var(--white);
          color: var(--black);
          outline: none;
          transition: border-color 0.2s;
        }

        .form-input:focus { border-color: var(--black); }

        @media (max-width: 600px) {
          .modal-body { padding: 24px 20px; }
          .modal-title { font-size: 26px; }
          .modal-price { font-size: 22px; }
          .modal-actions-row { grid-template-columns: 1fr; }
        }
      `}</style>

      <div
        className="modal-overlay"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <div className="modal">
          <button className="modal-close" onClick={onClose}>✕</button>

          {!showPayment ? (
            <>
              <div className="modal-img">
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

              <div className="modal-body">
                <div className="modal-cat">{product.category}</div>
                <div className="modal-title">{product.name}</div>
                <div className="modal-price">{fmt(product.price)}</div>

                {(product.bpm || product.audio_key || product.duration) && (
                  <div className="modal-meta">
                    {product.bpm && <span>BPM: {product.bpm}</span>}
                    {product.audio_key && <span>Key: {product.audio_key}</span>}
                    {product.duration && <span>Duration: {product.duration}</span>}
                  </div>
                )}

                <div className="modal-desc">{product.description}</div>

                {product.preview_audio_url && (
                  <div className="modal-audio">
                    <div className="modal-audio-label">Audio Preview</div>
                    <audio controls preload="none">
                      <source
                        src={product.preview_audio_url}
                        type="audio/mpeg"
                      />
                      Browser tidak mendukung audio.
                    </audio>
                  </div>
                )}

                <div className="modal-actions">
                  <div className="modal-actions-row">
                    <button className="btn-primary" onClick={handleBuyWA}>
                      Beli via WhatsApp ↗
                    </button>

                    <button
                      className={`btn-cart${addedToCart ? ' added' : ''}`}
                      onClick={handleAddToCart}
                    >
                      {addedToCart ? '✓ Ditambahkan' : '🛒 Keranjang'}
                    </button>
                  </div>

                  <button
                    className="btn-outline"
                    onClick={() => setShowPayment(true)}
                  >
                    Konfirmasi Pembayaran
                  </button>
                </div>
              </div>
            </>
          ) : (
            <div className="modal-body" style={{ paddingTop: 48 }}>
              <h2
                style={{
                  fontFamily: 'var(--font-display)',
                  fontSize: 28,
                  fontWeight: 500,
                  marginBottom: 8
                }}
              >
                Konfirmasi Pembayaran
              </h2>

              <p
                style={{
                  fontSize: 14,
                  color: 'var(--gray-600)',
                  marginBottom: 24
                }}
              >
                {product.name} — {fmt(product.price)}
              </p>

              <div className="form-group">
                <label className="form-label">Nama Lengkap *</label>
                <input
                  className="form-input"
                  value={buyerName}
                  onChange={(e) => setBuyerName(e.target.value)}
                  placeholder="Nama kamu"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Nomor WhatsApp *</label>
                <input
                  className="form-input"
                  value={buyerWa}
                  onChange={(e) => setBuyerWa(e.target.value)}
                  placeholder="08xxxxxxxxxx"
                />
              </div>

              <div className="form-group">
                <label className="form-label">Email (opsional)</label>
                <input
                  className="form-input"
                  value={buyerEmail}
                  onChange={(e) => setBuyerEmail(e.target.value)}
                  placeholder="email@kamu.com"
                />
              </div>

              <div className="modal-actions">
                <div className="modal-actions-row">
                  <button
                    className="btn-primary"
                    onClick={handleConfirmPayment}
                  >
                    Kirim via WA
                  </button>

                  <button
                    className="btn-outline"
                    onClick={() => setShowPayment(false)}
                  >
                    Kembali
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  )
}