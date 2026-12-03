'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import type { Product, Testimonial } from '@/lib/types'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ProductCard from '@/components/ui/ProductCard'
import Link from 'next/link'
import Image from 'next/image'

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([])
  const [testimonials, setTestimonials] = useState<Testimonial[]>([])
  const supabase = createClient()

  const [categoryCount, setCategoryCount] = useState(0)

  useEffect(() => {
      async function load() {
        const [{ data: p }, { data: t }, { count: c }] = await Promise.all([
          supabase.from('products').select('*').eq('is_active', true).limit(4).order('created_at', { ascending: false }),
          supabase.from('testimonials').select('*').eq('is_active', true).order('sort_order'),
          supabase.from('categories').select('*', { count: 'exact', head: true }).eq('is_active', true),
        ])
        setProducts(p || [])
        setTestimonials(t || [])
        setCategoryCount(c || 0)
      }
      load()
    }, [])

  return (
      <div className="page">
        <Navbar />

        {/* HERO */}
        <section className="hero">
          <div className="hero-content">
            <div className="hero-tag">✦ Music Production Marketplace</div>
            <h1 className="hero-title">Sound that <em>moves</em> the world.</h1>
            <p className="hero-desc">menyediakan jasa membuat Sequencer, Midi, Aransmen, Studio Recording, Song Writting dan Agregator untuk semua karya kalian.</p>
            <div className="hero-actions">
              <Link href="/products" className="btn-primary">Jelajah Produk ↗</Link>
              <Link href="/about" className="btn-outline">Kenali Kami</Link>
            </div>
          </div>
        </section>

        {/* STATS */}
        <div className="stats-strip">
          <div className="stat-item">
            <div className="stat-num">50+</div>
            <div className="stat-label">Premium Products</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">{categoryCount}</div>
            <div className="stat-label">Product Categories</div>
          </div>
          <div className="stat-item">
            <div className="stat-num">100%</div>
            <div className="stat-label">Original & Licensed</div>
          </div>
        </div>

        {/* SUARAKAN KARYA */}
        <div className="hero-split">
          <div className="hero-split-text">
            <div className="section-label">Allan Music Production</div>
            <h2 className="hero-split-tagline">Suarakan <span>Karya</span> Anda</h2>
            <p className="hero-split-sub">Allan Music Production adalah tempat dimana kalian bisa membuat dari <strong>Ide Sederhana</strong> menjadi <strong>Karya luar biasa</strong>.</p>
            <Link href="/about" className="btn-primary">Kenali Kami →</Link>
          </div>
          <div className="hero-split-img">
          <img
            src="/Allaan.png"
            alt="Allan Avrillian"
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              height: '100%',
              width: '100%',
              objectFit: 'contain',
              objectPosition: 'bottom center',

              transformOrigin: 'bottom center',
            }}
          />
        </div>
        </div>

        <div className="divider"></div>

        {/* FEATURED PRODUCTS */}
        <section className="section">
          <div style={{ marginBottom: 40 }}>
            <div className="section-label">Featured</div>
            <h2 className="section-title">Highlight Product</h2>
            <p className="section-sub">Pilihan terbaik dari koleksi kami - dari Sequencer Midi hingga Jasa Pembuatan Aransemen</p>
          </div>
          <div className="product-grid">
            {(products || []).map((p: Product) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
          <div className="see-more-wrap">
            <Link href="/products" className="btn-outline" style={{ marginTop: 16 }}>Lihat Semua Produk ↗</Link>
          </div>
        </section>

        <div className="divider"></div>

        {/* KEUNGGULAN */}
        <div className="keunggulan-section">
          <div className="keunggulan-header">
            <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>Mengapa Kami?</div>
            <h2 className="section-title">Keunggulan Kami</h2>
            <p className="section-sub" style={{ margin: '0 auto', textAlign: 'center' }}>Kami hadir dengan komitmen penuh untuk memberikan pengalaman terbaik.</p>
          </div>
          <div className="keunggulan-grid">
            {[
              { icon: '💰', title: 'Harga Terbaik', desc: 'Produk dan layanan berkualitas studio dengan harga kompetitif dan terjangkau untuk semua kalangan musisi.' },
              { icon: '🔄', title: 'Fleksibel', desc: 'Kami menyesuaikan kebutuhan kamu — dari jadwal, format file, hingga paket layanan yang bisa dikustomisasi.' },
              { icon: '📱', title: 'Digitalisasi', desc: 'Proses serba digital — pemesanan, pembayaran QRIS, hingga pengiriman file dilakukan secara online.' },
              { icon: '✨', title: 'Muda dan Kreatif', desc: 'Tim muda yang penuh semangat, mengikuti tren musik terkini, dan selalu berinovasi untuk menghasilkan karya fresh.' },
            ].map((k) => (
              <div key={k.title} className="keunggulan-card">
                <span className="keunggulan-icon">{k.icon}</span>
                <div className="keunggulan-title">{k.title}</div>
                <div className="keunggulan-desc">{k.desc}</div>
              </div>
            ))}
          </div>
        </div>

        <div className="divider"></div>


        {/* TESTIMONI */}
        <div className="testimoni-section">
          <div className="testimoni-header">
            <div className="section-label" style={{ justifyContent: 'center', display: 'flex' }}>Klien Kami</div>
            <h2 className="section-title">Testimoni</h2>
            <p className="section-sub" style={{ margin: '0 auto', textAlign: 'center' }}>Dipercaya oleh berbagai artis dan kreator berbakat.</p>
          </div>
          <div className="testimoni-grid">
            {(testimonials || []).map((t: Testimonial) => (
              <div key={t.id} className="testimoni-card">
                <div className="testimoni-photo">
                  {t.photo_url ? (
                    <Image src={t.photo_url} alt={t.name} fill style={{ objectFit: 'cover', objectPosition: 'top' }} />
                  ) : (
                    <span>👤</span>
                  )}
                </div>
                <div className="testimoni-info">
                  <div className="testimoni-name">{t.name}</div>
                  <div className="testimoni-role">{t.role}</div>
                  <div className="testimoni-quote">{t.quote}</div>
                </div>
              </div>
            ))}
          </div>
        </div>
        
        {/* ABOUT PREVIEW */}
        <section className="section" style={{ paddingBottom: 0 }}>
          <div style={{ marginBottom: 48 }}>
            <div className="section-label">About Us</div>
            <h2 className="section-title">Siapa Kami?</h2>
          </div>
        </section>
        <div className="about-split">
          <div className="about-img-col">
            <img
            src="/background_baru.png"
            alt="about"
            style={{
              position: 'absolute',
              bottom: 0,
              right: 0,
              height: '100%',
              width: '100%',
              objectFit: 'contain',
              objectPosition: 'bottom center',
              transform: 'scale(1.4)',
              transformOrigin: 'center',
            }}
          />
          </div>
          <div className="about-text-col">
            <div className="section-label">Our Story</div>
            <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 32, fontWeight: 400, lineHeight: 1.2, marginBottom: 20 }}>Passion for sound, built into every note.</h3>
            <p style={{ fontSize: 14, color: 'var(--gray-600)', lineHeight: 1.8, marginBottom: 28 }}>
              Allan Music Production lahir dari kecintaan mendalam terhadap musik dan produksi audio. Kami percaya bahwa setiap artis berhak mendapatkan akses ke sounds berkualitas tinggi.
            </p>
            <Link href="/about" className="btn-outline">Read Full Story →</Link>
          </div>
        </div>



        <Footer />
      </div>
  )
}
