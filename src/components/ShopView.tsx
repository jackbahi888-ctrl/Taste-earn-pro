import { ShieldCheck, ShoppingBag, Wallet } from 'lucide-react';
import { useState } from 'react';
import { formatBDT, resolveProductImage } from '../store/defaultState';
import type { ShopProduct, UserAccount } from '../types';

interface ShopViewProps {
  products: ShopProduct[];
  user: UserAccount;
  onSelectProduct: (product: ShopProduct) => void;
  onGoWallet: () => void;
}

function ProductMedia({ product }: { product: ShopProduct }) {
  const [failed, setFailed] = useState(false);
  const src = resolveProductImage(product.cat, product.imageUrl);

  if (failed) {
    return (
      <div className="aspect-[4/3] w-full bg-gradient-to-br from-[#35101b] to-[#17050a] flex flex-col items-center justify-center gap-2 p-4 text-center">
        <ShoppingBag className="w-8 h-8 text-[var(--color-gold)]/70" />
        <span className="text-xs font-medium text-[var(--color-ink-muted)]">
          {product.cat}
        </span>
      </div>
    );
  }

  return (
    <div className="aspect-[4/3] w-full overflow-hidden bg-[#16050a]">
      <img
        src={src}
        alt={product.name}
        referrerPolicy="no-referrer"
        onError={() => setFailed(true)}
        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
      />
    </div>
  );
}

export function ShopView({
  products,
  user,
  onSelectProduct,
  onGoWallet,
}: ShopViewProps) {
  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-bold text-[var(--color-ink)]">
            ডিজিটাল শপ
          </h1>
          <p className="text-sm text-[var(--color-ink-muted)]">
            শপের অর্ডার শুধুমাত্র আলাদা Shop Wallet ব্যালেন্স দিয়ে করা যাবে। কাজের আর্নিং ব্যালেন্স এখানে অচল।
          </p>
        </div>

        <div className="surface-gold-border rounded-2xl px-4 py-3 flex items-center gap-4 shrink-0">
          <div>
            <div className="text-xs text-[var(--color-ink-muted)] flex items-center gap-1.5">
              <Wallet className="w-3.5 h-3.5 text-[var(--color-gold)]" />
              <span>Shop Wallet</span>
            </div>
            <div className="text-lg font-bold font-mono tabular-nums text-[var(--color-gold)]">
              {formatBDT(user.shopBalance)}
            </div>
          </div>
          <button
            type="button"
            onClick={onGoWallet}
            className="btn-gold-3d rounded-xl px-3.5 py-2 text-xs font-extrabold min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer"
          >
            Add Money
          </button>
        </div>
      </div>

      {products.length === 0 ? (
        <div className="surface-panel rounded-2xl p-10 text-center text-sm text-[var(--color-ink-muted)]">
          শপে বর্তমানে কোনো প্রোডাক্ট নেই।
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
          {products.map((product) => {
            const canAfford = user.shopBalance >= product.price;
            return (
              <article
                key={product.id}
                className="group surface-panel rounded-2xl overflow-hidden flex flex-col justify-between hover:border-[var(--color-line)] transition-colors"
              >
                <div>
                  <ProductMedia product={product} />
                  <div className="p-4 space-y-2">
                    <div className="flex items-center justify-between gap-2 text-xs text-[var(--color-ink-muted)]">
                      <span>{product.cat}</span>
                      {typeof product.stock === 'number' && (
                        <span className="font-mono tabular-nums">
                          Stock {product.stock}
                        </span>
                      )}
                    </div>
                    <h2 className="text-base font-bold text-[var(--color-ink)] leading-snug">
                      {product.name}
                    </h2>
                    <p className="text-xs text-[var(--color-ink-muted)] leading-relaxed line-clamp-2">
                      {product.desc}
                    </p>
                  </div>
                </div>

                <div className="px-4 pb-4 pt-3 border-t border-[var(--color-line-subtle)] flex items-center justify-between gap-3">
                  <div className="font-mono tabular-nums text-lg font-bold text-[var(--color-gold)]">
                    {formatBDT(product.price)}
                  </div>
                  <button
                    type="button"
                    onClick={() => onSelectProduct(product)}
                    className={`rounded-xl px-4 py-2 text-xs font-bold min-h-[40px] whitespace-nowrap shrink-0 cursor-pointer ${
                      canAfford
                        ? 'btn-3d'
                        : 'bg-white/10 hover:bg-white/15 border border-white/15 text-[var(--color-ink)]'
                    }`}
                  >
                    {canAfford ? 'কিনুন' : 'বিস্তারিত'}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      <div className="flex items-center gap-2.5 text-xs text-[var(--color-ink-muted)] pt-1">
        <ShieldCheck className="w-4 h-4 text-[var(--color-gold)] shrink-0" />
        <span>
          সফল অর্ডারের পর ডিজিটাল ডেলিভারি তথ্য সাথে সাথে আপনার History &rarr; Orders সেকশনে যুক্ত হবে।
        </span>
      </div>
    </div>
  );
}
