import { createClient } from '@/lib/supabase/server'
import Link from 'next/link'

export const dynamic = 'force-dynamic'

export default async function AdminDashboard() {
  const supabase = createClient()

  const [
    { count: totalProducts },
    { count: totalTestimonials },
    { count: activeProducts }
  ] = await Promise.all([
    supabase
      .from('products')
      .select('*', { count: 'exact', head: true }),

    supabase
      .from('testimonials')
      .select('*', { count: 'exact', head: true }),

    supabase
      .from('products')
      .select('*', { count: 'exact', head: true })
      .eq('is_active', true),
  ])

  const { data: recentProducts, error } = await supabase
    .from('products')
    .select(`
      id,
      name,
      category,
      price,
      is_active,
      created_at
    `)
    .order('created_at', {
      ascending: false,
    })
    .limit(5)

  if (error) {
    console.error(error)
  }

  const fmt = (n: number) =>
    'Rp ' + n.toLocaleString('id-ID')

  return (
    <>
      <style>{`
        .stats-grid { display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin-bottom: 32px; }
        .stat-card { background: var(--white); border: 1px solid var(--gray-200); padding: 28px 28px; }
        .stat-card-num { font-family: var(--font-display); font-size: 48px; font-weight: 300; line-height: 1; margin-bottom: 8px; }
        .stat-card-label { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--gray-600); }
        .stat-card-gold { border-top: 3px solid var(--gold); }

        .section-card { background: var(--white); border: 1px solid var(--gray-200); margin-bottom: 24px; }
        .section-card-header { padding: 20px 24px; border-bottom: 1px solid var(--gray-200); display: flex; align-items: center; justify-content: space-between; }
        .section-card-title { font-family: var(--font-display); font-size: 20px; font-weight: 500; }
        .btn-link { font-size: 12px; letter-spacing: 0.08em; text-transform: uppercase; color: var(--gray-600); text-decoration: none; border: 1px solid var(--gray-200); padding: 8px 16px; transition: all 0.2s; }
        .btn-link:hover { border-color: var(--black); color: var(--black); }

        .table { width: 100%; border-collapse: collapse; }
        .table th { font-size: 10px; letter-spacing: 0.12em; text-transform: uppercase; color: var(--gray-600); font-weight: 500; padding: 12px 24px; border-bottom: 1px solid var(--gray-200); text-align: left; background: var(--gray-100); }
        .table td { padding: 14px 24px; border-bottom: 1px solid var(--gray-200); font-size: 14px; }
        .table tr:last-child td { border-bottom: none; }
        .status-badge { display: inline-block; padding: 3px 10px; font-size: 10px; letter-spacing: 0.08em; text-transform: uppercase; font-weight: 500; }
        .status-active { background: #e8f5e9; color: #2e7d32; }
        .status-inactive { background: #fce4ec; color: #c62828; }

        .quick-actions { display: grid; grid-template-columns: repeat(2, 1fr); gap: 16px; margin-bottom: 32px; }
        .quick-action { background: var(--white); border: 1px solid var(--gray-200); padding: 24px; text-decoration: none; color: var(--black); transition: all 0.2s; display: block; }
        .quick-action:hover { border-color: var(--gold); transform: translateY(-2px); box-shadow: 0 8px 24px rgba(0,0,0,0.08); }
        .qa-icon { font-size: 28px; margin-bottom: 12px; display: block; }
        .qa-label { font-family: var(--font-display); font-size: 18px; font-weight: 500; margin-bottom: 4px; }
        .qa-sub { font-size: 12px; color: var(--gray-600); }

        @media (max-width: 768px) {
          .stats-grid { grid-template-columns: 1fr; }
          .quick-actions { grid-template-columns: 1fr; }
        }
      `}</style>

      <div>
        {/* Stats */}
        <div className="stats-grid">
          <div className="stat-card stat-card-gold">
            <div className="stat-card-num">{totalProducts || 0}</div>
            <div className="stat-card-label">Total Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-num">{activeProducts || 0}</div>
            <div className="stat-card-label">Active Products</div>
          </div>
          <div className="stat-card">
            <div className="stat-card-num">{totalTestimonials || 0}</div>
            <div className="stat-card-label">Testimonials</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="quick-actions">
          <Link href="/admin/products" className="quick-action">
            <span className="qa-icon">🎵</span>
            <div className="qa-label">Kelola Products</div>
            <div className="qa-sub">Tambah, edit, dan hapus produk katalog</div>
          </Link>
          <Link href="/admin/testimonials" className="quick-action">
            <span className="qa-icon">💬</span>
            <div className="qa-label">Kelola Testimoni</div>
            <div className="qa-sub">Tambah dan edit testimoni klien</div>
          </Link>
        </div>

        {/* Recent Products Table */}
        <div className="section-card">
          <div className="section-card-header">
            <div className="section-card-title">Produk Terbaru</div>
            <Link href="/admin/products" className="btn-link">Lihat Semua →</Link>
          </div>
          <table className="table">
            <thead>
              <tr>
                <th>Nama</th>
                <th>Kategori</th>
                <th>Harga</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {!recentProducts || recentProducts.length === 0 ? (
                <tr>
                  <td
                    colSpan={4}
                    style={{
                      textAlign: 'center',
                      padding: '40px',
                      color: 'var(--gray-600)',
                    }}
                  >
                    Belum ada produk
                  </td>
                </tr>
              ) : (
                recentProducts.map((p) => (
                  <tr key={p.id}>
                    <td>{p.name}</td>

                    <td
                      style={{
                        color: 'var(--gray-600)',
                        fontSize: 13,
                      }}
                    >
                      {p.category}
                    </td>

                    <td
                      style={{
                        fontFamily: 'var(--font-display)',
                        fontSize: 16,
                      }}
                    >
                      {fmt(p.price)}
                    </td>

                    <td>
                      <span
                        className={`status-badge ${
                          p.is_active
                            ? 'status-active'
                            : 'status-inactive'
                        }`}
                      >
                        {p.is_active
                          ? 'Active'
                          : 'Inactive'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  )
}