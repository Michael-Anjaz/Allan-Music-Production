import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import Link from 'next/link'

export default function AboutPage() {
  return (
    <>
      <style>{`
        .page { padding-top: 64px; }
        .about-hero { padding: 80px 48px; background: var(--gray-100); border-bottom: 1px solid var(--gray-200); }
        .section-label { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); font-weight: 500; margin-bottom: 12px; }
        .about-title { font-family: var(--font-display); font-size: clamp(42px, 6vw, 80px); font-weight: 300; line-height: 1.0; letter-spacing: -0.01em; max-width: 640px; }
        .about-content { display: grid; grid-template-columns: 1fr 2fr; gap: 80px; padding: 80px 48px; }
        .about-sidebar-label { font-size: 11px; letter-spacing: 0.2em; text-transform: uppercase; color: var(--gold); font-weight: 500; margin-bottom: 16px; }
        .about-sidebar p { font-size: 14px; color: var(--gray-600); line-height: 1.8; margin-bottom: 16px; }
        .about-main-text { font-family: var(--font-display); font-size: 22px; font-weight: 400; line-height: 1.6; color: var(--black); }
        .about-main-text p { margin-bottom: 24px; }
        .btn-primary { display: inline-flex; align-items: center; gap: 8px; padding: 14px 32px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 13px; font-weight: 500; letter-spacing: 0.06em; text-transform: uppercase; border: none; cursor: pointer; text-decoration: none; }
        .btn-primary:hover { background: #333; }
        .divider { height: 1px; background: var(--gray-200); margin: 0 48px; }
        .contact-section { padding: 80px 48px; }
        .contact-title { font-family: var(--font-display); font-size: 42px; font-weight: 400; margin-bottom: 40px; }
        .social-links { display: flex; gap: 20px; flex-wrap: wrap; margin-top: 24px; }
        .social-link { display: flex; align-items: center; gap: 8px; font-size: 13px; color: var(--gray-600); text-decoration: none; padding: 10px 18px; border: 1px solid var(--gray-200); transition: all 0.2s; }
        .social-link:hover { color: var(--black); border-color: var(--black); }
        @media (max-width: 768px) {
          .about-hero { padding: 48px 24px; }
          .about-content { grid-template-columns: 1fr; gap: 40px; padding: 48px 24px; }
          .divider { margin: 0 24px; }
          .contact-section { padding: 56px 24px; }
        }
      `}</style>

      <div className="page">
        <Navbar />

        <section className="about-hero">
          <div className="section-label">About Us</div>
          <h1 className="about-title">Crafting sounds that move the world.</h1>
        </section>

        <div className="about-content">
          <div className="about-sidebar">
            <div className="about-sidebar-label">Founded</div>
            <p>Allan Music Production — Studio musik yang berdedikasi untuk mengangkat karya setiap musisi Indonesia ke level berikutnya.</p>
            <p>📍 Semarang Indonesia</p>
            <div style={{ marginTop: 32 }}>
              <Link href="/products" className="btn-primary">Lihat Produk →</Link>
            </div>
          </div>
          <div className="about-main-text">
            <p>Allan Music Production lahir dari kecintaan mendalam terhadap musik dan produksi audio.</p>
            <p>Kami percaya bahwa setiap artis berhak mendapatkan akses ke sounds berkualitas tinggi yang mampu mengangkat karya mereka ke level berikutnya — tanpa harus mengorbankan kreativitas karena keterbatasan budget atau akses ke sumber daya produksi profesional.</p>
            <p>dari semua jenis musik seperti sequencer midi aransemen hingga layanan mixing mastering — semua tersedia dalam satu platform, dikurasi dengan standar kualitas yang tidak pernah kami kompromikan.</p>
          </div>
        </div>

        <div className="divider"></div>

        <section className="contact-section">
          <div className="section-label">Contact</div>
          <h2 className="contact-title">Hubungi Kami</h2>
          <p style={{ fontSize: 15, color: 'var(--gray-600)', lineHeight: 1.8, maxWidth: 480, marginBottom: 8 }}>
            Punya pertanyaan, request custom, atau ingin berkolaborasi? Kami selalu terbuka.
          </p>
          <div className="social-links">
            <a href="https://wa.me/+6285776292191" target="_blank" rel="noreferrer" className="social-link">💬 WhatsApp</a>
            <a href="https://instagram.com/allan_avrilian" target="_blank" rel="noreferrer" className="social-link">📸 Instagram</a>
            <a href="mailto:allanavrillian2016@gmail.com?subject=Halo&body=Saya%20ingin%20bertanya" className="social-link">✉️ Email</a>
          </div>
        </section>

        <Footer />
      </div>
    </>
  )
}
