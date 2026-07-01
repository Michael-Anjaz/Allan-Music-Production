'use client'

import { useState, useRef, useCallback } from 'react'
import { useRouter } from 'next/navigation'
import { useCart } from '@/lib/CartContext'
import { createClient } from '@/lib/supabase/client'
import Navbar from '@/components/layout/Navbar'
import Image from 'next/image'

type UploadStatus = 'idle' | 'uploading' | 'success' | 'error'
type PaymentMethod = 'transfer' | 'qris'

export default function CheckoutPage() {
  const { items, clearCart, totalPrice } = useCart()
  const router = useRouter()
  const supabase = createClient()

  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('qris')
  const [file, setFile] = useState<File | null>(null)
  const [preview, setPreview] = useState<string | null>(null)
  const [isDragging, setIsDragging] = useState(false)
  const [uploadStatus, setUploadStatus] = useState<UploadStatus>('idle')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const fileInputRef = useRef<HTMLInputElement>(null)

  const fmt = (n: number) => 'Rp ' + n.toLocaleString('id-ID')

  /* ── File handling ── */
  const handleFile = (selected: File) => {
    const allowed = ['image/jpeg', 'image/png', 'application/pdf']
    if (!allowed.includes(selected.type)) {
      setErrorMessage('Format tidak didukung. Gunakan JPG, PNG, atau PDF.')
      return
    }
    if (selected.size > 5 * 1024 * 1024) {
      setErrorMessage('Ukuran file melebihi batas 5MB.')
      return
    }
    setErrorMessage('')
    setFile(selected)
    setUploadStatus('idle')
    if (selected.type.startsWith('image/')) {
      const reader = new FileReader()
      reader.onload = (e) => setPreview(e.target?.result as string)
      reader.readAsDataURL(selected)
    } else {
      setPreview(null)
    }
  }

  const onDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault()
    setIsDragging(false)
    const dropped = e.dataTransfer.files[0]
    if (dropped) handleFile(dropped)
  }, [])

  const removeFile = () => {
    setFile(null)
    setPreview(null)
    setUploadStatus('idle')
    setErrorMessage('')
    if (fileInputRef.current) fileInputRef.current.value = ''
  }

  /* ── Submit ── */
  const handleSubmit = async () => {
    if (!file) {
      setErrorMessage('Harap upload bukti pembayaran terlebih dahulu.')
      return
    }
    setIsSubmitting(true)
    setErrorMessage('')

    try {
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      if (userError || !user) { router.push('/auth/login?redirect=/checkout'); return }

      // 1. Upload bukti bayar
      setUploadStatus('uploading')
      const ext  = file.name.split('.').pop()
      const path = `bukti_${user.id}_${Date.now()}.${ext}`

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(path, file, { upsert: false })

      if (uploadError) throw new Error('Upload gagal: ' + uploadError.message)
      setUploadStatus('success')

      const { data: { publicUrl } } = supabase.storage
        .from('payment-proofs')
        .getPublicUrl(uploadData.path)

      // 2. Buat order di tabel `orders`
      // Catatan: tabel `orders` tidak punya kolom `payment_method` — metode
      // pembayaran (QRIS/Transfer) hanya dipakai di UI dan tidak disimpan.
      const { data: order, error: orderError } = await supabase
        .from('orders')
        .insert({
          user_id:            user.id,
          total_amount:       totalPrice,
          status:             'menunggu_konfirmasi',
          payment_proof_url:  publicUrl,
        })
        .select()
        .single()

      if (orderError || !order) throw new Error('Gagal membuat order: ' + orderError?.message)

      // 3. Insert order_items — harga di-snapshot supaya perubahan harga di masa depan
      //    tidak mengubah histori pesanan yang sudah ada.
      // Catatan: tabel `order_items` tidak punya kolom lisensi tersendiri,
      // jadi nama lisensi digabung ke dalam `product_name` supaya tetap terlihat.
      const orderItems = items.map(({ product, license }) => ({
        order_id:     order.id,
        product_id:   product.id,
        product_name: license ? `${product.name} — ${license.name}` : product.name,
        price:        product.price + (license?.price ?? 0),
      }))

      const { error: itemsError } = await supabase
        .from('order_items')
        .insert(orderItems)

      if (itemsError) throw new Error('Gagal simpan detail pesanan: ' + itemsError.message)

      // 4. Berhasil
      clearCart()
      router.push('/orders?success=true')

    } catch (err: unknown) {
      console.error('[CHECKOUT]', err)
      setUploadStatus('error')
      setErrorMessage(err instanceof Error ? err.message : 'Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setIsSubmitting(false)
    }
  }

  /* ── Empty state ── */
  if (items.length === 0) {
    return (
      <>
        <Navbar />
        <main className="co-page">
          <div className="co-empty">
            <svg width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
              <circle cx="9" cy="21" r="1"/><circle cx="20" cy="21" r="1"/>
              <path d="M1 1h4l2.68 13.39a2 2 0 0 0 2 1.61h9.72a2 2 0 0 0 2-1.61L23 6H6"/>
            </svg>
            <h2>Keranjang Kosong</h2>
            <p>Belum ada produk yang dipilih.</p>
            <button className="co-btn-primary" onClick={() => router.push('/products')}>Lihat Produk</button>
          </div>
        </main>
        <style jsx>{css}</style>
      </>
    )
  }

  return (
    <>
      <Navbar />
      <main className="co-page">
        <div className="co-container">
          <h1 className="co-title">Secure Checkout</h1>

          {/* ── Order Summary ── */}
          <section className="co-card">
            <h2 className="co-card-title">Order Summary</h2>
            <div className="co-items">
              {items.map(({ product, license }) => (
                <div key={product.id} className="co-item">
                  <div className="co-item-left">
                    <span className="co-item-name">{product.name}</span>
                    <span className="co-item-sub">
                      License:{' '}
                      <span className="co-item-license">
                        {license ? license.name : 'Tanpa Lisensi Tambahan'}
                      </span>
                    </span>
                  </div>
                  <span className="co-item-price">
                    {fmt(product.price + (license?.price ?? 0))}
                  </span>
                </div>
              ))}
            </div>
            <div className="co-total-row">
              <span className="co-total-label">Total</span>
              <span className="co-total-amount">{fmt(totalPrice)}</span>
            </div>
          </section>

          {/* ── Pilih Metode Pembayaran ── */}
          <section className="co-card">
            <h2 className="co-card-title">Metode Pembayaran</h2>
            <div className="co-method-tabs">
              <button
                className={`co-method-tab${paymentMethod === 'qris' ? ' active' : ''}`}
                onClick={() => setPaymentMethod('qris')}
              >
                <span className="co-method-icon">📱</span>
                <span>QRIS</span>
              </button>
              <button
                className={`co-method-tab${paymentMethod === 'transfer' ? ' active' : ''}`}
                onClick={() => setPaymentMethod('transfer')}
              >
                <span className="co-method-icon">🏦</span>
                <span>Transfer Bank</span>
              </button>
            </div>

            {/* QRIS */}
            {paymentMethod === 'qris' && (
              <div className="co-qris-section">
                <div className="co-qris-info">
                  <p className="co-qris-name">Allan Music Production, CNDSR</p>
                  <p className="co-qris-nmid">NMID: ID1026538725668</p>
                </div>
                <div className="co-qris-wrap">
                  <Image
                    src="/QRIS_allan_music.jpeg"
                    alt="QRIS Allan Music Production"
                    width={280}
                    height={380}
                    className="co-qris-img"
                    priority
                  />
                </div>
                <div className="co-qris-steps">
                  <div className="co-step"><span className="co-step-num">1</span><span>Buka aplikasi e-wallet atau m-banking kamu</span></div>
                  <div className="co-step"><span className="co-step-num">2</span><span>Pilih menu Scan / Bayar QRIS</span></div>
                  <div className="co-step"><span className="co-step-num">3</span><span>Scan QR di atas dan masukkan nominal <strong>{fmt(totalPrice)}</strong></span></div>
                  <div className="co-step"><span className="co-step-num">4</span><span>Screenshot bukti pembayaran dan upload di bawah</span></div>
                </div>
                <div className="co-notice">
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Pastikan nominal transfer tepat <strong>{fmt(totalPrice)}</strong> agar pesanan lebih cepat diverifikasi.
                </div>
              </div>
            )}

            {/* Transfer Bank */}
            {paymentMethod === 'transfer' && (
              <div>
                <div className="co-bank-box">
                  <div className="co-bank-row">
                    <span className="co-bank-label">Bank</span>
                    <span className="co-bank-value">Belum Tersedia</span>
                  </div>
                  <div className="co-bank-row">
                    <span className="co-bank-label">No. Rekening</span>
                    <span className="co-bank-value co-mono">Belum Tersedia</span>
                  </div>
                  <div className="co-bank-row">
                    <span className="co-bank-label">Atas Nama</span>
                    <span className="co-bank-value">Belum Tersedia</span>
                  </div>
                </div>
                <div className="co-notice" style={{ marginTop: 16 }}>
                  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                  Transfer tepat <strong>{fmt(totalPrice)}</strong> agar pesanan lebih cepat diverifikasi.
                </div>
              </div>
            )}
          </section>

          {/* ── Upload Bukti ── */}
          <section className="co-card">
            <h2 className="co-card-title">Upload Bukti Pembayaran</h2>
            <p className="co-mandatory">* Wajib — Upload screenshot/foto bukti pembayaran untuk melanjutkan</p>

            {!file ? (
              <div
                className={`co-dropzone${isDragging ? ' dragging' : ''}`}
                onDrop={onDrop}
                onDragOver={(e) => { e.preventDefault(); setIsDragging(true) }}
                onDragLeave={() => setIsDragging(false)}
                onClick={() => fileInputRef.current?.click()}
              >
                <svg width="38" height="38" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="co-drop-icon">
                  <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/>
                  <polyline points="17 8 12 3 7 8"/>
                  <line x1="12" y1="3" x2="12" y2="15"/>
                </svg>
                <p className="co-drop-text">Drag and drop bukti pembayaran di sini</p>
                <span className="co-drop-or">atau</span>
                <button type="button" className="co-btn-primary co-btn-browse">Pilih File</button>
                <p className="co-drop-hint">JPG, PNG, PDF (Maks. 5MB)</p>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".jpg,.jpeg,.png,.pdf"
                  style={{ display: 'none' }}
                  onChange={(e) => { const f = e.target.files?.[0]; if (f) handleFile(f) }}
                />
              </div>
            ) : (
              <div className="co-file-box">
                {preview && <img src={preview} alt="Preview" className="co-img-preview" />}
                {!preview && (
                  <div className="co-pdf-icon">
                    <svg width="28" height="28" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z"/>
                      <polyline points="14 2 14 8 20 8"/>
                    </svg>
                    <span>{file.name}</span>
                  </div>
                )}
                <div className="co-file-meta">
                  <span className="co-file-name">{file.name}</span>
                  <span className="co-file-size">{(file.size / 1024 / 1024).toFixed(2)} MB</span>
                  {uploadStatus === 'success'   && <span className="co-badge co-badge-ok">✓ Terupload</span>}
                  {uploadStatus === 'uploading' && <span className="co-badge co-badge-up">Mengupload…</span>}
                  {uploadStatus === 'error'     && <span className="co-badge co-badge-err">Gagal</span>}
                </div>
                <button type="button" className="co-btn-remove" onClick={removeFile}>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/>
                  </svg>
                  Ganti File
                </button>
              </div>
            )}

            {errorMessage && (
              <div className="co-error">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></svg>
                {errorMessage}
              </div>
            )}
          </section>

          {/* ── Actions ── */}
          <div className="co-actions">
            <button className="co-btn-submit" onClick={handleSubmit} disabled={isSubmitting || !file}>
              {isSubmitting ? (
                <><span className="co-spinner" /> Memproses Pesanan…</>
              ) : (
                'Konfirmasi Pembayaran'
              )}
            </button>
            <button className="co-btn-back" onClick={() => router.back()} disabled={isSubmitting}>
              Kembali ke Keranjang
            </button>
          </div>
        </div>
      </main>
      <style jsx>{css}</style>
    </>
  )
}

const css = `
  .co-page { min-height: 100vh; padding: 80px 16px 60px; background: #f9f9f9; }
  .co-container { max-width: 560px; margin: 0 auto; display: flex; flex-direction: column; gap: 20px; }
  .co-title { font-size: 1.75rem; font-weight: 600; color: #0D0D0D; margin: 0 0 4px; font-family: var(--font-display); }

  .co-card { background: #fff; border-radius: 4px; padding: 24px 28px; box-shadow: 0 1px 3px rgba(0,0,0,0.06); display: flex; flex-direction: column; gap: 16px; }
  .co-card-title { font-size: 0.82rem; font-weight: 600; text-transform: uppercase; letter-spacing: 0.08em; color: #888; margin: 0; }

  .co-items { display: flex; flex-direction: column; gap: 12px; }
  .co-item { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; padding-bottom: 12px; border-bottom: 1px solid #f3f4f6; }
  .co-item:last-child { border-bottom: none; padding-bottom: 0; }
  .co-item-left { display: flex; flex-direction: column; gap: 3px; }
  .co-item-name { font-size: 0.9rem; font-weight: 500; color: #0D0D0D; }
  .co-item-sub  { font-size: 0.74rem; color: #999; }
  .co-item-license { color: #d97706; font-weight: 500; }
  .co-item-price { font-size: 0.9rem; font-weight: 600; color: #0D0D0D; white-space: nowrap; }
  .co-total-row { display: flex; justify-content: space-between; align-items: center; padding-top: 14px; border-top: 2px solid #0D0D0D; }
  .co-total-label { font-size: 0.85rem; font-weight: 600; color: #0D0D0D; text-transform: uppercase; letter-spacing: 0.05em; }
  .co-total-amount { font-size: 1.2rem; font-weight: 700; color: #0D0D0D; font-family: var(--font-display); }

  .co-method-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
  .co-method-tab { display: flex; align-items: center; justify-content: center; gap: 8px; padding: 12px 16px; border: 2px solid #e5e7eb; border-radius: 4px; background: #fff; font-size: 0.85rem; font-weight: 500; color: #666; cursor: pointer; transition: all 0.2s; font-family: inherit; }
  .co-method-tab:hover { border-color: #0D0D0D; color: #0D0D0D; }
  .co-method-tab.active { border-color: #0D0D0D; background: #0D0D0D; color: #fff; }
  .co-method-icon { font-size: 1.1rem; }

  .co-qris-section { display: flex; flex-direction: column; align-items: center; gap: 16px; }
  .co-qris-info { text-align: center; }
  .co-qris-name { font-size: 0.95rem; font-weight: 600; color: #0D0D0D; margin: 0 0 2px; }
  .co-qris-nmid { font-size: 0.75rem; color: #888; margin: 0; letter-spacing: 0.05em; }
  .co-qris-wrap { border: 1px solid #e5e7eb; border-radius: 4px; padding: 12px; background: #fff; }
  .co-qris-img { display: block; width: 280px; height: auto; }
  .co-qris-steps { width: 100%; display: flex; flex-direction: column; gap: 10px; }
  .co-step { display: flex; align-items: flex-start; gap: 12px; font-size: 0.83rem; color: #555; line-height: 1.5; }
  .co-step-num { width: 22px; height: 22px; border-radius: 50%; background: #0D0D0D; color: #fff; font-size: 0.72rem; font-weight: 700; display: flex; align-items: center; justify-content: center; flex-shrink: 0; margin-top: 1px; }

  .co-bank-box { display: flex; flex-direction: column; gap: 0; }
  .co-bank-row { display: flex; justify-content: space-between; align-items: center; padding: 10px 0; border-bottom: 1px solid #f3f4f6; }
  .co-bank-row:last-child { border-bottom: none; }
  .co-bank-label { font-size: 0.78rem; color: #888; }
  .co-bank-value { font-size: 0.92rem; color: #0D0D0D; font-weight: 500; }
  .co-mono { font-family: 'Courier New', monospace; letter-spacing: 0.1em; }

  .co-notice { display: flex; align-items: flex-start; gap: 8px; font-size: 0.8rem; color: #666; background: #fffbeb; border: 1px solid #fde68a; border-radius: 4px; padding: 10px 14px; line-height: 1.5; width: 100%; box-sizing: border-box; }
  .co-notice svg { flex-shrink: 0; margin-top: 1px; color: #d97706; }

  .co-mandatory { font-size: 0.8rem; color: #dc2626; margin: -10px 0 0; }

  .co-dropzone { border: 2px dashed #d1d5db; border-radius: 4px; padding: 48px 24px; display: flex; flex-direction: column; align-items: center; gap: 10px; cursor: pointer; background: #fafafa; transition: border-color 0.2s, background 0.2s; text-align: center; }
  .co-dropzone:hover, .co-dropzone.dragging { border-color: #0D0D0D; background: #f0f0f0; }
  .co-drop-icon { color: #b0b0b0; margin-bottom: 4px; }
  .co-drop-text { font-size: 0.88rem; color: #555; margin: 0; }
  .co-drop-or   { font-size: 0.78rem; color: #bbb; }
  .co-drop-hint { font-size: 0.73rem; color: #bbb; margin: 0; }
  .co-btn-browse { padding: 10px 24px; font-size: 0.82rem; }

  .co-file-box { border: 1px solid #e5e7eb; border-radius: 4px; padding: 16px; display: flex; flex-direction: column; gap: 12px; }
  .co-img-preview { width: 100%; max-height: 200px; object-fit: contain; border-radius: 2px; background: #f3f4f6; }
  .co-pdf-icon { display: flex; align-items: center; gap: 10px; padding: 14px; background: #f3f4f6; border-radius: 2px; color: #555; font-size: 0.85rem; }
  .co-file-meta { display: flex; align-items: center; gap: 10px; flex-wrap: wrap; }
  .co-file-name { font-size: 0.83rem; color: #0D0D0D; font-weight: 500; }
  .co-file-size { font-size: 0.76rem; color: #999; }
  .co-badge { font-size: 0.72rem; padding: 2px 8px; border-radius: 20px; font-weight: 500; }
  .co-badge-ok  { background: #dcfce7; color: #16a34a; }
  .co-badge-up  { background: #dbeafe; color: #2563eb; }
  .co-badge-err { background: #fee2e2; color: #dc2626; }
  .co-btn-remove { display: flex; align-items: center; gap: 6px; font-size: 0.78rem; color: #dc2626; background: none; border: 1px solid #fca5a5; border-radius: 4px; padding: 5px 12px; cursor: pointer; width: fit-content; transition: background 0.15s; }
  .co-btn-remove:hover { background: #fef2f2; }

  .co-error { display: flex; align-items: center; gap: 8px; margin-top: 4px; padding: 10px 14px; background: #fef2f2; border: 1px solid #fca5a5; border-radius: 4px; font-size: 0.8rem; color: #dc2626; }

  .co-actions { display: flex; flex-direction: column; gap: 10px; }
  .co-btn-primary { background: #0D0D0D; color: #fff; border: none; border-radius: 4px; padding: 12px 24px; font-size: 0.82rem; font-weight: 500; letter-spacing: 0.05em; text-transform: uppercase; cursor: pointer; transition: background 0.2s; font-family: inherit; }
  .co-btn-primary:hover { background: #333; }
  .co-btn-submit { width: 100%; background: #0D0D0D; color: #fff; border: none; border-radius: 4px; padding: 16px; font-size: 0.88rem; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; cursor: pointer; transition: background 0.2s, opacity 0.2s; display: flex; align-items: center; justify-content: center; gap: 10px; font-family: inherit; }
  .co-btn-submit:hover:not(:disabled) { background: #333; }
  .co-btn-submit:disabled { opacity: 0.45; cursor: not-allowed; }
  .co-btn-back { width: 100%; background: transparent; color: #666; border: 1px solid #d1d5db; border-radius: 4px; padding: 14px; font-size: 0.82rem; letter-spacing: 0.04em; cursor: pointer; transition: all 0.2s; font-family: inherit; }
  .co-btn-back:hover:not(:disabled) { border-color: #0D0D0D; color: #0D0D0D; }

  .co-spinner { width: 15px; height: 15px; border: 2px solid rgba(255,255,255,0.3); border-top-color: #fff; border-radius: 50%; animation: co-spin 0.7s linear infinite; flex-shrink: 0; }
  @keyframes co-spin { to { transform: rotate(360deg); } }

  .co-empty { max-width: 320px; margin: 100px auto; text-align: center; display: flex; flex-direction: column; align-items: center; gap: 12px; color: #aaa; }
  .co-empty h2 { font-size: 1.1rem; color: #0D0D0D; margin: 0; font-weight: 500; }
  .co-empty p  { font-size: 0.85rem; margin: 0; }

  @media (max-width: 640px) {
    .co-page { padding: 28px 12px 60px; }
    .co-card { padding: 20px 18px; }
    .co-title { font-size: 1.5rem; }
    .co-qris-img { width: 100%; max-width: 280px; }
  }
`