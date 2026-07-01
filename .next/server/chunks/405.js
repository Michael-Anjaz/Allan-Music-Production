"use strict";exports.id=405,exports.ids=[405],exports.modules={4176:(e,a,o)=>{o.d(a,{Z:()=>i});var t=o(326),r=o(434);function i(){return(0,t.jsxs)("footer",{className:"footer",children:[t.jsx("div",{className:"footer-logo",children:"Allan Music Production"}),(0,t.jsxs)("div",{className:"footer-links",children:[t.jsx(r.default,{href:"/",children:"Home"}),t.jsx(r.default,{href:"/products",children:"Products"}),t.jsx(r.default,{href:"/about",children:"About Us"})]}),(0,t.jsxs)("div",{className:"footer-copy",children:["\xa9 ",new Date().getFullYear()," Allan Music Production. All rights reserved."]})]})}},3062:(e,a,o)=>{o.d(a,{Z:()=>p});var t=o(326),r=o(6226),i=o(7577),n=o(5047),s=o(8040),l=o(9701);let d="6285776292191";function c({product:e,onClose:a}){let[o,c]=(0,i.useState)(!1),[p,m]=(0,i.useState)(""),[x,u]=(0,i.useState)(""),[g,f]=(0,i.useState)(""),[h,b]=(0,i.useState)(!1),[v,y]=(0,i.useState)(null),[j,k]=(0,i.useState)(!1),{addToCart:w}=(0,s.j)(),N=(0,n.useRouter)();(0,l.e)();let z=e=>"Rp "+e.toLocaleString("id-ID");return(0,t.jsxs)(t.Fragment,{children:[t.jsx("style",{children:`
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
        .modal-cat { font-size: 11px; letter-spacing: 0.15em; text-transform: uppercase; color: var(--gold); font-weight: 500; margin-bottom: 10px; }
        .modal-title { font-family: var(--font-display); font-size: 36px; font-weight: 500; margin-bottom: 12px; line-height: 1.1; }
        .modal-price { font-family: var(--font-display); font-size: 28px; font-weight: 600; margin-bottom: 16px; }
        .modal-meta { display: flex; gap: 16px; flex-wrap: wrap; margin-bottom: 20px; font-size: 13px; color: var(--gray-600); }
        .modal-desc { font-size: 14px; color: var(--gray-600); line-height: 1.8; margin-bottom: 24px; }
        .modal-audio { margin-bottom: 28px; }
        .modal-audio-label { font-size: 12px; letter-spacing: 0.1em; text-transform: uppercase; color: var(--gray-600); margin-bottom: 10px; }
        .modal-audio audio { width: 100%; }
        .modal-actions { display: flex; flex-direction: column; gap: 10px; }
        .modal-actions-row { display: grid; grid-template-columns: 1fr 1fr; gap: 10px; }
        .btn-primary { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 15px 16px; background: var(--black); color: var(--white); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.07em; text-transform: uppercase; border: none; cursor: pointer; transition: background 0.2s; white-space: nowrap; }
        .btn-primary:hover { background: #333; }
        .btn-cart { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 15px 16px; background: var(--gold); color: #0D0D0D; font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.07em; text-transform: uppercase; border: none; cursor: pointer; transition: opacity 0.2s; white-space: nowrap; }
        .btn-cart:hover { opacity: 0.85; }
        .btn-cart.added { background: #4caf50; color: white; }
        .btn-outline { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; padding: 13px 16px; background: transparent; color: var(--gray-600); font-family: var(--font-body); font-size: 12px; font-weight: 500; letter-spacing: 0.07em; text-transform: uppercase; border: 1px solid var(--gray-200); cursor: pointer; transition: all 0.2s; }
        .btn-outline:hover { border-color: var(--black); color: var(--black); }
        .form-group { margin-bottom: 20px; }
        .form-label { display: block; font-size: 12px; font-weight: 500; letter-spacing: 0.08em; text-transform: uppercase; color: var(--gray-600); margin-bottom: 8px; }
        .form-input { width: 100%; padding: 12px 16px; font-family: var(--font-body); font-size: 14px; border: 1px solid var(--gray-200); background: var(--white); color: var(--black); outline: none; transition: border-color 0.2s; }
        .form-input:focus { border-color: var(--black); }
        .login-notif { padding: 12px 16px; background: #fff8e1; border: 1px solid #ffe082; color: #e65100; font-size: 13px; display: flex; align-items: center; justify-content: space-between; gap: 12px; }
        .login-notif a { color: var(--black); font-weight: 600; text-decoration: underline; cursor: pointer; white-space: nowrap; }
        @media (max-width: 600px) {
          .modal-body { padding: 24px 20px; }
          .modal-title { font-size: 26px; }
          .modal-price { font-size: 22px; }
          .modal-actions-row { grid-template-columns: 1fr; }
        }

        .toast-notif {
        position: fixed;
        bottom: 32px;
        left: 50%;
        transform: translateX(-50%);
        background: var(--black);
        color: var(--white);
        padding: 14px 24px;
        display: flex;
        align-items: center;
        gap: 16px;
        font-size: 13px;
        z-index: 999;
        box-shadow: 0 8px 32px rgba(0,0,0,0.2);
        animation: slideUp 0.3s ease;
        white-space: nowrap;
      }
      @keyframes slideUp {
        from { opacity: 0; transform: translateX(-50%) translateY(16px); }
        to   { opacity: 1; transform: translateX(-50%) translateY(0); }
      }
      .toast-notif a {
        color: var(--gold);
        font-weight: 600;
        cursor: pointer;
        text-decoration: none;
        border-bottom: 1px solid var(--gold);
      }
      .toast-notif a:hover { opacity: 0.8; }
      `}),t.jsx("div",{className:"modal-overlay",onClick:e=>e.target===e.currentTarget&&a(),children:(0,t.jsxs)("div",{className:"modal",children:[t.jsx("button",{className:"modal-close",onClick:a,children:"✕"}),o?(0,t.jsxs)("div",{className:"modal-body",style:{paddingTop:48},children:[t.jsx("h2",{style:{fontFamily:"var(--font-display)",fontSize:28,fontWeight:500,marginBottom:8},children:"Konfirmasi Pembayaran"}),(0,t.jsxs)("p",{style:{fontSize:14,color:"var(--gray-600)",marginBottom:24},children:[e.name," — ",z(e.price)]}),(0,t.jsxs)("div",{className:"form-group",children:[t.jsx("label",{className:"form-label",children:"Nama Lengkap *"}),t.jsx("input",{className:"form-input",value:p,onChange:e=>m(e.target.value),placeholder:"Nama kamu"})]}),(0,t.jsxs)("div",{className:"form-group",children:[t.jsx("label",{className:"form-label",children:"Nomor WhatsApp *"}),t.jsx("input",{className:"form-input",value:x,onChange:e=>u(e.target.value),placeholder:"08xxxxxxxxxx"})]}),(0,t.jsxs)("div",{className:"form-group",children:[t.jsx("label",{className:"form-label",children:"Email (opsional)"}),t.jsx("input",{className:"form-input",value:g,onChange:e=>f(e.target.value),placeholder:"email@kamu.com"})]}),t.jsx("div",{className:"modal-actions",children:(0,t.jsxs)("div",{className:"modal-actions-row",children:[t.jsx("button",{className:"btn-primary",onClick:()=>{if(!p||!x){alert("Mohon isi nama dan nomor WhatsApp.");return}let o=`Halo! Saya ingin konfirmasi pembayaran:

*Produk:* ${e.name}
*Harga:* ${z(e.price)}
*Nama:* ${p}
*WA:* ${x}${g?"\n*Email:* "+g:""}

[Lampirkan screenshot bukti pembayaran di sini]`;window.open(`https://wa.me/${d}?text=${encodeURIComponent(o)}`,"_blank"),a()},children:"Kirim via WA"}),t.jsx("button",{className:"btn-outline",onClick:()=>c(!1),children:"Kembali"})]})})]}):(0,t.jsxs)(t.Fragment,{children:[t.jsx("div",{className:"modal-img",children:e.image_url?t.jsx(r.default,{src:e.image_url,alt:e.name,fill:!0,style:{objectFit:"cover"}}):t.jsx("span",{children:e.emoji})}),(0,t.jsxs)("div",{className:"modal-body",children:[t.jsx("div",{className:"modal-cat",children:e.category}),t.jsx("div",{className:"modal-title",children:e.name}),t.jsx("div",{className:"modal-price",children:z(e.price)}),(e.bpm||e.audio_key||e.duration)&&(0,t.jsxs)("div",{className:"modal-meta",children:[e.bpm&&(0,t.jsxs)("span",{children:["BPM: ",e.bpm]}),e.audio_key&&(0,t.jsxs)("span",{children:["Key: ",e.audio_key]}),e.duration&&(0,t.jsxs)("span",{children:["Duration: ",e.duration]})]}),t.jsx("div",{className:"modal-desc",children:e.description}),e.preview_audio_url&&(0,t.jsxs)("div",{className:"modal-audio",children:[t.jsx("div",{className:"modal-audio-label",children:"Audio Preview"}),(0,t.jsxs)("audio",{controls:!0,preload:"none",children:[t.jsx("source",{src:e.preview_audio_url,type:"audio/mpeg"}),"Browser tidak mendukung audio."]})]}),j&&(0,t.jsxs)("div",{className:"toast-notif",children:[t.jsx("span",{children:"⚠️ Login dulu untuk menambahkan ke keranjang"}),t.jsx("a",{onClick:()=>{k(!1),a(),N.push("/auth/login")},children:"Masuk →"})]}),(0,t.jsxs)("div",{className:"modal-actions",children:[(0,t.jsxs)("div",{className:"modal-actions-row",children:[t.jsx("button",{className:"btn-primary",onClick:()=>{let a=`Halo! Saya tertarik dengan produk *${e.name}* (${z(e.price)}). Bisa info lebih lanjut?`;window.open(`https://wa.me/${d}?text=${encodeURIComponent(a)}`,"_blank")},children:"Beli via WhatsApp ↗"}),t.jsx("button",{className:`btn-cart${h?" added":""}`,onClick:()=>{if(!v){k(!0),setTimeout(()=>k(!1),3e3);return}if(!w(e)){alert("Produk sudah ada di keranjang");return}b(!0),setTimeout(()=>b(!1),2e3)},children:h?"✓ Ditambahkan":"\uD83D\uDED2 Keranjang"})]}),t.jsx("button",{className:"btn-outline",onClick:()=>c(!0),children:"Konfirmasi Pembayaran"})]})]})]})]})})]})}function p({product:e}){let[a,o]=(0,i.useState)(!1);return(0,t.jsxs)(t.Fragment,{children:[t.jsx("style",{children:`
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
      `}),(0,t.jsxs)("div",{className:"product-card",onClick:()=>o(!0),children:[t.jsx("div",{className:`product-img ${e.image_url?"":"no-img"}`,children:e.image_url?t.jsx(r.default,{src:e.image_url,alt:e.name,fill:!0,style:{objectFit:"cover"}}):t.jsx("span",{children:e.emoji})}),(0,t.jsxs)("div",{className:"product-info",children:[t.jsx("div",{className:"product-cat",children:e.category}),t.jsx("div",{className:"product-name",children:e.name}),t.jsx("div",{className:"product-desc",children:e.description}),(0,t.jsxs)("div",{className:"product-footer",children:[t.jsx("div",{className:"product-price",children:"Rp "+e.price.toLocaleString("id-ID")}),t.jsx("div",{className:"product-buy",children:"Detail ↗"})]})]})]}),a&&t.jsx(c,{product:e,onClose:()=>o(!1)})]})}}};