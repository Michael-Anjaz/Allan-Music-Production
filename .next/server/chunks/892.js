exports.id=892,exports.ids=[892],exports.modules={818:(e,t,r)=>{Promise.resolve().then(r.t.bind(r,2994,23)),Promise.resolve().then(r.t.bind(r,6114,23)),Promise.resolve().then(r.t.bind(r,9727,23)),Promise.resolve().then(r.t.bind(r,9671,23)),Promise.resolve().then(r.t.bind(r,1868,23)),Promise.resolve().then(r.t.bind(r,4759,23))},337:(e,t,r)=>{Promise.resolve().then(r.bind(r,8040))},496:(e,t,r)=>{"use strict";r.d(t,{default:()=>u});var a=r(326),s=r(7577),n=r(434),i=r(5047),o=r(8040),l=r(6226);function c({onClose:e}){let{items:t,removeFromCart:r,clearCart:s,totalItems:n,totalPrice:c}=(0,o.j)(),d=(0,i.useRouter)(),u=e=>"Rp "+e.toLocaleString("id-ID");return(0,a.jsxs)(a.Fragment,{children:[a.jsx("style",{children:`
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

        .cart-close:hover { background: var(--gray-200); }

        .cart-body {
          flex: 1;
          overflow-y: auto;
          padding: 20px 28px;
        }

        .cart-empty {
          display: flex; flex-direction: column;
          align-items: center; justify-content: center;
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
          display: flex; gap: 16px; align-items: center;
          padding: 16px 0;
          border-bottom: 1px solid var(--gray-200);
        }

        .cart-item:last-child { border-bottom: none; }

        .cart-item-img {
          width: 72px; height: 72px;
          flex-shrink: 0;
          background: var(--gray-100);
          position: relative; overflow: hidden;
          display: flex; align-items: center; justify-content: center;
          font-size: 28px;
        }

        .cart-item-info { flex: 1; min-width: 0; }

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
          font-size: 16px; font-weight: 500;
          margin-bottom: 4px; line-height: 1.2;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
        }

        .cart-item-price {
          font-size: 14px; font-weight: 500;
          color: var(--black);
        }

        .cart-item-remove {
          background: none; border: none; cursor: pointer;
          color: var(--gray-400); font-size: 18px;
          padding: 4px; transition: color 0.2s; flex-shrink: 0;
        }

        .cart-item-remove:hover { color: #e53e3e; }

        .cart-footer {
          border-top: 1px solid var(--gray-200);
          padding: 24px 28px; flex-shrink: 0;
        }

        .cart-summary {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 6px;
        }

        .cart-summary-label { font-size: 13px; color: var(--gray-600); }
        .cart-summary-count { font-size: 13px; font-weight: 500; }

        .cart-total {
          display: flex; justify-content: space-between; align-items: center;
          margin-bottom: 20px;
          padding-top: 12px;
          border-top: 1px solid var(--gray-200);
        }

        .cart-total-label { font-size: 15px; font-weight: 500; }

        .cart-total-price {
          font-family: var(--font-display);
          font-size: 24px; font-weight: 600;
        }

        .cart-btn-checkout {
          width: 100%; padding: 16px;
          background: var(--black); color: var(--white);
          font-family: var(--font-body);
          font-size: 13px; font-weight: 500;
          letter-spacing: 0.08em; text-transform: uppercase;
          border: none; cursor: pointer;
          transition: background 0.2s;
          margin-bottom: 10px;
        }

        .cart-btn-checkout:hover { background: #333; }
        .cart-btn-checkout:disabled { background: var(--gray-400); cursor: not-allowed; }

        .cart-btn-clear {
          width: 100%; padding: 12px;
          background: transparent; color: var(--gray-600);
          font-family: var(--font-body);
          font-size: 13px; font-weight: 500;
          letter-spacing: 0.08em; text-transform: uppercase;
          border: 1px solid var(--gray-200);
          cursor: pointer; transition: all 0.2s;
        }

        .cart-btn-clear:hover {
          border-color: var(--gray-400);
          color: var(--black);
        }
      `}),a.jsx("div",{className:"cart-overlay",onClick:e}),(0,a.jsxs)("div",{className:"cart-drawer",children:[(0,a.jsxs)("div",{className:"cart-header",children:[(0,a.jsxs)("div",{className:"cart-header-title",children:[a.jsx("span",{className:"cart-header-icon",children:"\uD83D\uDED2"}),"Shopping Cart"]}),a.jsx("button",{className:"cart-close",onClick:e,children:"✕"})]}),a.jsx("div",{className:"cart-body",children:0===t.length?(0,a.jsxs)("div",{className:"cart-empty",children:[a.jsx("span",{className:"cart-empty-icon",children:"\uD83D\uDED2"}),a.jsx("div",{className:"cart-empty-text",children:"Keranjang kamu masih kosong"})]}):t.map(({product:e})=>(0,a.jsxs)("div",{className:"cart-item",children:[a.jsx("div",{className:"cart-item-img",children:e.image_url?a.jsx(l.default,{src:e.image_url,alt:e.name,fill:!0,style:{objectFit:"cover"}}):a.jsx("span",{children:e.emoji})}),(0,a.jsxs)("div",{className:"cart-item-info",children:[a.jsx("div",{className:"cart-item-cat",children:e.category}),a.jsx("div",{className:"cart-item-name",children:e.name}),a.jsx("div",{className:"cart-item-price",children:u(e.price)})]}),a.jsx("button",{className:"cart-item-remove",onClick:()=>r(e.id),title:"Hapus",children:"\uD83D\uDDD1"})]},e.id))}),(0,a.jsxs)("div",{className:"cart-footer",children:[(0,a.jsxs)("div",{className:"cart-summary",children:[a.jsx("span",{className:"cart-summary-label",children:"Items in cart"}),a.jsx("span",{className:"cart-summary-count",children:n})]}),(0,a.jsxs)("div",{className:"cart-total",children:[a.jsx("span",{className:"cart-total-label",children:"Total"}),a.jsx("span",{className:"cart-total-price",children:u(c)})]}),a.jsx("button",{className:"cart-btn-checkout",onClick:()=>{0!==t.length&&(e(),d.push("/checkout"))},disabled:0===t.length,children:"Proceed to Checkout →"}),a.jsx("button",{className:"cart-btn-clear",onClick:s,children:"Clear Cart"})]})]})]})}var d=r(9701);function u(){let[e,t]=(0,s.useState)(!1),[r,l]=(0,s.useState)(!1),[u,p]=(0,s.useState)(!1),[m,x]=(0,s.useState)(!1),[h,g]=(0,s.useState)(null),[f,b]=(0,s.useState)(!1),{totalItems:v}=(0,o.j)(),y=(0,i.useRouter)(),j=(0,d.e)(),k=async()=>{await j.auth.signOut(),g(null),b(!1),y.push("/auth/login"),y.refresh()},w=h?.user_metadata?.full_name||h?.email?.split("@")[0]||"User",N=h?.user_metadata?.avatar_url,C=w[0]?.toUpperCase();return(0,a.jsxs)(a.Fragment,{children:[a.jsx("style",{children:`
        .cart-icon-btn {
          position: relative;
          background: none;
          border: none;
          cursor: pointer;
          padding: 6px;
          display: flex;
          align-items: center;
          justify-content: center;
          color: inherit;
          transition: opacity 0.2s;
          flex-shrink: 0;
        }
        .cart-icon-btn:hover { opacity: 0.7; }
        .cart-icon-svg {
          width: 22px;
          height: 22px;
          stroke: currentColor;
          fill: none;
          stroke-width: 1.8;
          stroke-linecap: round;
          stroke-linejoin: round;
        }
        .cart-badge {
          position: absolute;
          top: 0px;
          right: 0px;
          background: var(--gold);
          color: #0D0D0D;
          font-size: 10px;
          font-weight: 700;
          width: 16px;
          height: 16px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          line-height: 1;
          pointer-events: none;
        }
      `}),(0,a.jsxs)("nav",{className:`navbar ${e?"scrolled":""}`,children:[(0,a.jsxs)(n.default,{href:"/",className:"nav-logo",children:[a.jsx("img",{src:"/logo.png",alt:"Logo",style:{height:40,width:40,borderRadius:"50%",objectFit:"cover"}}),a.jsx("span",{style:{color:u?"#FAFAF8":"#000000"},children:"Allan Music Production"})]}),(0,a.jsxs)("div",{style:{display:"flex",alignItems:"center",gap:16,marginLeft:"auto"},children:[(0,a.jsxs)("ul",{className:`nav-links ${r?"open":""}`,style:{color:u?"#FAFAF8":""},children:[a.jsx("li",{children:a.jsx(n.default,{href:"/",onClick:()=>l(!1),style:{color:u?"#FAFAF8":""},children:"Home"})}),a.jsx("li",{children:a.jsx(n.default,{href:"/products",onClick:()=>l(!1),style:{color:u?"#FAFAF8":""},children:"Products"})}),a.jsx("li",{children:a.jsx(n.default,{href:"/about",onClick:()=>l(!1),style:{color:u?"#FAFAF8":""},children:"About Us"})})]}),h&&(0,a.jsxs)("button",{className:"cart-icon-btn",onClick:()=>x(!0),"aria-label":"Buka keranjang belanja",style:{color:u?"#FAFAF8":"#0D0D0D"},children:[(0,a.jsxs)("svg",{className:"cart-icon-svg",viewBox:"0 0 24 24",children:[a.jsx("path",{d:"M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"}),a.jsx("line",{x1:"3",y1:"6",x2:"21",y2:"6"}),a.jsx("path",{d:"M16 10a4 4 0 01-8 0"})]}),v>0&&a.jsx("span",{className:"cart-badge",children:v>9?"9+":v})]}),a.jsx("button",{onClick:()=>{p(!u),document.documentElement.classList.toggle("dark")},style:{width:48,height:26,borderRadius:999,border:"none",cursor:"pointer",background:u?"var(--gold)":"var(--gray-200)",position:"relative",transition:"background 0.3s",flexShrink:0},"aria-label":"Toggle dark mode",children:a.jsx("span",{style:{position:"absolute",top:3,left:u?25:3,width:20,height:20,borderRadius:"50%",background:u?"#0D0D0D":"#fff",transition:"left 0.3s",display:"flex",alignItems:"center",justifyContent:"center",fontSize:11,boxShadow:"0 1px 4px rgba(0,0,0,0.2)"},children:u?"\uD83C\uDF19":"☀️"})}),h?(0,a.jsxs)("div",{className:"user-menu-wrap",children:[(0,a.jsxs)("button",{className:"user-avatar-btn",onClick:()=>b(e=>!e),children:[N?a.jsx("img",{src:N,alt:w,className:"avatar-img"}):a.jsx("div",{className:"avatar-initial",children:C}),a.jsx("span",{className:"user-name",children:w}),a.jsx("span",{style:{fontSize:10,color:"var(--gray-600)"},children:f?"▲":"▼"})]}),f&&(0,a.jsxs)("div",{className:"user-dropdown",children:[(0,a.jsxs)("div",{className:"user-dropdown-header",children:[a.jsx("div",{className:"user-dropdown-name",children:w}),a.jsx("div",{className:"user-dropdown-email",children:h.email})]}),a.jsx(n.default,{href:"/orders",className:"user-dropdown-item",onClick:()=>b(!1),children:"\uD83D\uDCE6 Pesanan Saya"}),a.jsx("div",{className:"user-dropdown-divider"}),a.jsx("button",{className:"user-dropdown-item danger",onClick:k,children:"\uD83D\uDEAA Keluar"})]})]}):a.jsx(n.default,{href:"/auth/login",className:"btn-login-nav",children:"Masuk"}),(0,a.jsxs)("button",{className:"nav-hamburger",onClick:()=>l(!r),children:[a.jsx("span",{}),a.jsx("span",{}),a.jsx("span",{})]})]})]}),m&&a.jsx(c,{onClose:()=>x(!1)})]})}},8040:(e,t,r)=>{"use strict";r.d(t,{CartProvider:()=>i,j:()=>o});var a=r(326),s=r(7577);let n=(0,s.createContext)(null);function i({children:e}){let[t,r]=(0,s.useState)([]);(0,s.useRef)(!1);let i=(0,s.useCallback)((e,t=null)=>{let a=!1;return r(r=>r.some(t=>t.product.id===e.id)?r:(a=!0,[...r,{product:e,license:t}])),a},[]),o=(0,s.useCallback)((e,t)=>{r(r=>r.map(r=>r.product.id===e?{...r,license:t}:r))},[]),l=(0,s.useCallback)(e=>{r(t=>t.filter(t=>t.product.id!==e))},[]),c=(0,s.useCallback)(()=>{r([])},[]),d=t.length,u=t.reduce((e,t)=>e+t.product.price+(t.license?.price||0),0);return a.jsx(n.Provider,{value:{items:t,addToCart:i,setItemLicense:o,removeFromCart:l,clearCart:c,totalItems:d,totalPrice:u},children:e})}function o(){let e=(0,s.useContext)(n);if(!e)throw Error("useCart must be used within CartProvider");return e}},9701:(e,t,r)=>{"use strict";r.d(t,{e:()=>s});var a=r(1848);function s(){return(0,a.A)("https://czbshlxnqqdphkwkbthl.supabase.co","sb_publishable_uw0KKKHI0gAWog_d66iXjw_j9eju88D")}},5084:(e,t,r)=>{"use strict";r.r(t),r.d(t,{default:()=>d,metadata:()=>c});var a=r(9510);r(5023);var s=r(8570);let n=(0,s.createProxy)(String.raw`D:\allan-music-production\Allan-Music-Production\src\lib\CartContext.tsx`),{__esModule:i,$$typeof:o}=n;n.default;let l=(0,s.createProxy)(String.raw`D:\allan-music-production\Allan-Music-Production\src\lib\CartContext.tsx#CartProvider`);(0,s.createProxy)(String.raw`D:\allan-music-production\Allan-Music-Production\src\lib\CartContext.tsx#useCart`);let c={title:"Allan Music Production",description:"Premium beats, sample packs, dan layanan produksi musik profesional."};function d({children:e}){return a.jsx("html",{lang:"id",suppressHydrationWarning:!0,children:a.jsx("body",{suppressHydrationWarning:!0,children:a.jsx(l,{children:e})})})}},5023:()=>{}};