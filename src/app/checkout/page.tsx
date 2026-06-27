'use client'

import { useEffect, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'

interface CartItem {
  id_product: number
  judul_musik: string
  harga_dasar: number
  selectedLicense?: { id_lisensi: number; jenis_lisensi: string; harga_lisensi: number }
}

const CART_KEY = 'allan_music_cart'
const fmt = (n: number) => 'Rp ' + Number(n).toLocaleString('id-ID')

const PAYMENT_METHODS = [
  { id: 'bca', label: 'BCA', detail: '1234567890 a.n. Allan Music Production' },
  { id: 'bni', label: 'BNI', detail: '0987654321 a.n. Allan Music Production' },
  { id: 'mandiri', label: 'Mandiri', detail: '1122334455 a.n. Allan Music Production' },
  { id: 'gopay', label: 'GoPay', detail: '081234567890 a.n. Allan' },
]

export default function CheckoutPage() {
  const [cart, setCart] = useState<CartItem[]>([])
  const [user, setUser] = useState<any>(null)
  const [userData, setUserData] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [step, setStep] = useState<1 | 2 | 3>(1)
  const [selectedPayment, setSelectedPayment] = useState('bca')
  const [proofFile, setProofFile] = useState<File | null>(null)
  const [previewUrl, setPreviewUrl] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [orderId, setOrderId] = useState<number | null>(null)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    const init = async () => {
      const { data: { user } } = await supabase.auth.getUser()
      if (!user) { router.push('/auth/login?redirect=/checkout'); return }
      setUser(user)

      // load user detail from DB
      const { data: uData } = await supabase.from('user').select('*').eq('id_user', user.id).single()
      setUserData(uData)

      // load cart
      try {
        const saved = localStorage.getItem(CART_KEY)
        if (saved) setCart(JSON.parse(saved))
      } catch {}

      setLoading(false)
    }
    init()
  }, [])

  const getItemTotal = (item: CartItem) =>
    item.harga_dasar + (item.selectedLicense?.harga_lisensi || 0)

  const totalHarga = cart.reduce((s, c) => s + getItemTotal(c), 0)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    setProofFile(file)
    setPreviewUrl(URL.createObjectURL(file))
  }

  const handleSubmit = async () => {
    if (!proofFile || !user) return
    setSubmitting(true)

    try {
      // 1. Buat transaksi
      const { data: trx, error: trxError } = await supabase
        .from('transaction')
        .insert({
          id_user: userData?.id_user || user.id,
          tanggal_pesan: new Date().toISOString(),
          total_harga: totalHarga,
          status_bayar: 'menunggu_konfirmasi',
        } as any)
        .select()
        .single()

      if (trxError || !trx) throw new Error('Gagal membuat transaksi')

      // 2. Insert transaction_detail
      const details = cart.map(item => ({
        id_transaksi: trx.id_transaksi,
        id_product: item.id_product,
      }))
      await supabase.from('transaction_detail').insert(details as any)

      // 3. Upload bukti bayar ke Storage
      const ext = proofFile.name.split('.').pop()
      const fileName = `bukti_${trx.id_transaksi}_${Date.now()}.${ext}`
      const { data: uploadData, error: uploadError } = await supabase.storage
        .from('payment-proofs')
        .upload(fileName, proofFile, { upsert: true })

      let fileUrl = ''
      if (!uploadError && uploadData) {
        const { data: urlData } = supabase.storage.from('payment-proofs').getPublicUrl(fileName)
        fileUrl = urlData.publicUrl
      }

      // 4. Insert payment_proof
      await supabase.from('payment_proof').insert({
        id_transaksi: trx.id_transaksi,
        jalur_file_bukti: fileUrl || fileName,
      } as any)

      // 5. Kosongkan cart
      localStorage.removeItem(CART_KEY)
      setOrderId(trx.id_transaksi)
      setStep(3)
    } catch (err) {
      alert('Terjadi kesalahan. Silakan coba lagi.')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', paddingTop: 64 }}>
        <div style={{ color: 'var(--gray-600)' }}>Memuat...</div>
      </div>
    )
  }

  if (cart.length === 0 && step !== 3) {
    return (
      <div style={{ minHeight: '100vh', paddingTop: 64, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>🛒</div>
          <div style={{ fontFamily: 'var(--font-display)', fontSize: 24, marginBottom: 12 }}>Keranjang Kosong</div>
          <Link href="/products" style={{ color: 'var(--gold)', fontSize: 13 }}>← Kembali ke Produk</Link>
        </div>
      </div>
    )
  }

  return (
    <>

      <div className="checkout-page">
        <div className="checkout-container">
          <div className="page-title">Checkout</div>

          {/* Steps */}
          <div className="steps">
            {[
              { n: 1, label: 'Ringkasan' },
              { n: 2, label: 'Pembayaran' },
              { n: 3, label: 'Konfirmasi' },
            ].map((s, i) => (
              <>
                <div className="step-item" key={s.n}>
                  <div className={`step-num ${step === s.n ? 'active' : step > s.n ? 'done' : ''}`}>
                    {step > s.n ? '✓' : s.n}
                  </div>
                  <span className={`step-label ${step === s.n ? 'active' : ''}`}>{s.label}</span>
                </div>
                {i < 2 && <div className="step-line" key={`line-${s.n}`} />}
              </>
            ))}
          </div>

          {/* ── STEP 1: Ringkasan Pesanan ── */}
          {step === 1 && (
            <div className="checkout-layout">
              <div className="checkout-main">
                <div className="section-header"><div className="section-title">Detail Pesanan</div></div>
                <div className="section-body">
                  <div style={{ marginBottom: 24 }}>
                    <div style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gray-600)', marginBottom: 12 }}>Informasi Pembeli</div>
                    <div className="info-row"><span className="info-label">Nama</span><span>{userData?.nama || user?.email}</span></div>
                    <div className="info-row"><span className="info-label">Email</span><span>{user?.email}</span></div>
                  </div>

                  <div>
                    <div style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--gray-600)', marginBottom: 12 }}>Produk</div>
                    {cart.map(item => (
                      <div key={item.id_product} style={{ display: 'flex', justifyContent: 'space-between', padding: '14px 0', borderBottom: '1px solid var(--gray-200)', fontSize: 13 }}>
                        <div>
                          <div style={{ fontWeight: 500 }}>{item.judul_musik}</div>
                          {item.selectedLicense && (
                            <div style={{ fontSize: 11, color: 'var(--gray-600)', marginTop: 3 }}>
                              Lisensi: {item.selectedLicense.jenis_lisensi}
                            </div>
                          )}
                        </div>
                        <div style={{ fontFamily: 'var(--font-display)', fontSize: 16 }}>{fmt(getItemTotal(item))}</div>
                      </div>
                    ))}
                  </div>

                  <button className="btn-next" onClick={() => setStep(2)}>Lanjut ke Pembayaran →</button>
                  <Link href="/cart" style={{ display: 'block', textAlign: 'center', fontSize: 12, color: 'var(--gray-600)', marginTop: 12, letterSpacing: '0.06em', textTransform: 'uppercase' }}>
                    ← Kembali ke Keranjang
                  </Link>
                </div>
              </div>

              {/* Sidebar */}
              <div className="order-summary">
                <div className="summary-title">Ringkasan</div>
                {cart.map(item => (
                  <div key={item.id_product} className="summary-row">
                    <span>{item.judul_musik}</span>
                    <span>{fmt(getItemTotal(item))}</span>
                  </div>
                ))}
                <div className="summary-total">
                  <span>Total</span>
                  <span>{fmt(totalHarga)}</span>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 2: Upload Bukti Bayar ── */}
          {step === 2 && (
            <div className="checkout-layout">
              <div>
                {/* Pilih metode bayar */}
                <div className="checkout-main" style={{ marginBottom: 20 }}>
                  <div className="section-header"><div className="section-title">Metode Pembayaran</div></div>
                  <div className="section-body">
                    <p style={{ fontSize: 13, color: 'var(--gray-600)', marginBottom: 16, lineHeight: 1.7 }}>
                      Transfer ke salah satu rekening berikut, kemudian upload bukti pembayaran di bawah.
                    </p>
                    {PAYMENT_METHODS.map(pm => (
                      <div
                        key={pm.id}
                        className={`payment-option ${selectedPayment === pm.id ? 'selected' : ''}`}
                        onClick={() => setSelectedPayment(pm.id)}
                      >
                        <div className={`payment-radio ${selectedPayment === pm.id ? 'selected' : ''}`} />
                        <div>
                          <div className="payment-name">{pm.label}</div>
                          <div className="payment-detail">{pm.detail}</div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Upload bukti */}
                <div className="checkout-main">
                  <div className="section-header"><div className="section-title">Upload Bukti Pembayaran</div></div>
                  <div className="section-body">
                    {!proofFile ? (
                      <div className="proof-drop">
                        <input type="file" accept="image/*,.pdf" onChange={handleFileChange} />
                        <div className="proof-icon">📎</div>
                        <div className="proof-label">
                          <strong>Klik untuk upload</strong> atau drag & drop<br />
                          PNG, JPG, PDF maksimal 5MB
                        </div>
                      </div>
                    ) : (
                      <div className="proof-preview">
                        {previewUrl && <img src={previewUrl} alt="Preview bukti bayar" />}
                        <div className="proof-name">{proofFile.name}</div>
                        <button className="btn-change" onClick={() => { setProofFile(null); setPreviewUrl('') }}>
                          Ganti File
                        </button>
                      </div>
                    )}

                    <button
                      className="btn-next"
                      disabled={!proofFile || submitting}
                      onClick={handleSubmit}
                    >
                      {submitting ? 'Memproses...' : 'Konfirmasi Pesanan'}
                    </button>
                    <button className="btn-back" onClick={() => setStep(1)}>← Kembali</button>
                  </div>
                </div>
              </div>

              {/* Sidebar */}
              <div className="order-summary">
                <div className="summary-title">Ringkasan</div>
                {cart.map(item => (
                  <div key={item.id_product} className="summary-row">
                    <span>{item.judul_musik}</span>
                    <span>{fmt(getItemTotal(item))}</span>
                  </div>
                ))}
                <div className="summary-total">
                  <span>Total</span>
                  <span>{fmt(totalHarga)}</span>
                </div>
              </div>
            </div>
          )}

          {/* ── STEP 3: Sukses ── */}
          {step === 3 && (
            <div className="success-box">
              <div className="success-icon">🎉</div>
              <div className="success-title">Pesanan Diterima!</div>
              {orderId && <div className="success-id">ID Transaksi: <strong>#{orderId}</strong></div>}
              <div className="success-msg">
                Terima kasih atas pembelian Anda. Bukti pembayaran sudah kami terima dan sedang dalam proses verifikasi.
                Anda akan mendapat konfirmasi melalui email setelah pembayaran dikonfirmasi.
              </div>
              <Link href="/orders" className="btn-orders">Lihat Pesanan Saya</Link>
              <Link href="/" className="btn-home">Kembali ke Beranda</Link>
            </div>
          )}
        </div>
      </div>
    </>
  )
}
