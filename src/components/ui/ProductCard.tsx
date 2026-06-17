'use client'

import Image from 'next/image'
import { useState } from 'react'
import type { Product } from '@/lib/types'
import ProductModal from './ProductModal'

interface Props {
  product: Product
}

export default function ProductCard({ product }: Props) {
  const [modalOpen, setModalOpen] = useState(false)

  const formatPrice = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  return (
    <>
      <style>{`
        .product-card {
          background: var(--white);
          cursor: pointer;
          transition: background 0.2s;
          position: relative;
          overflow: hidden;
          border: 1px solid var(--gray-200);
        }
        .product-card:hover { background: var(--gray-100); }
        .product-img {
          width: 100%;
          aspect-ratio: 4/3;
          object-fit: cover;
          background: var(--gray-200);
          display: flex;
          align-items: center;
          justify-content: center;
          color: var(--gray-400);
          font-size: 36px;
          overflow: hidden;
          position: relative;
        }
        .product-img.no-img { background: linear-gradient(135deg, var(--gray-100), var(--gray-200)); }
        .product-info { padding: 20px 24px 24px; }
        .product-cat { font-size: 10px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--gold); font-weight: 500; margin-bottom: 8px; }
        .product-name { font-family: var(--font-display); font-size: 20px; font-weight: 500; margin-bottom: 8px; line-height: 1.2; }
        .product-desc { font-size: 13px; color: var(--gray-600); line-height: 1.6; margin-bottom: 16px; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden; }
        .product-footer { display: flex; align-items: center; justify-content: space-between; }
        .product-price { font-family: var(--font-display); font-size: 22px; font-weight: 600; color: var(--black); }
        .product-buy { font-size: 11px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray-600); font-weight: 500; }
      `}</style>
      <div className="product-card" onClick={() => setModalOpen(true)}>
        <div className={`product-img ${!product.image_url ? 'no-img' : ''}`}>
          {product.image_url ? (
            <Image src={product.image_url} alt={product.name} fill style={{ objectFit: 'cover' }} />
          ) : (
            <span>{product.emoji}</span>
          )}
        </div>
        <div className="product-info">
          <div className="product-cat">{product.category}</div>
          <div className="product-name">{product.name}</div>
          <div className="product-desc">{product.description}</div>
          <div className="product-footer">
            <div className="product-price">{formatPrice(product.price)}</div>
            <div className="product-buy">Detail ↗</div>
          </div>
        </div>
      </div>
      {modalOpen && (
        <ProductModal product={product} onClose={() => setModalOpen(false)} />
      )}
    </>
  )
}
