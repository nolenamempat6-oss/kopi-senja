import React, { useState } from 'react';
import { Coffee, Plus, Search, X } from 'lucide-react';
import { MENU_CATEGORIES } from '../data/menuData';
import { MenuCategory, MenuItem } from '../types/pos';
import { formatRupiah } from '../utils/format';

interface MenuCatalogProps {
  items: MenuItem[];
  selectedCategory: MenuCategory;
  onSelectCategory: (cat: MenuCategory) => void;
  searchQuery: string;
  onSearchChange: (q: string) => void;
  onSelectItem: (item: MenuItem) => void;
}

export const MenuCatalog: React.FC<MenuCatalogProps> = ({
  items,
  selectedCategory,
  onSelectCategory,
  searchQuery,
  onSearchChange,
  onSelectItem,
}) => {
  const [failedImages, setFailedImages] = useState<Record<string, boolean>>({});

  const filteredItems = items.filter((item) => {
    const matchesCategory =
      selectedCategory === 'Semua' || item.category === selectedCategory;
    const query = searchQuery.trim().toLowerCase();
    const matchesSearch =
      query.length === 0 ||
      item.name.toLowerCase().includes(query) ||
      item.description.toLowerCase().includes(query) ||
      item.category.toLowerCase().includes(query);
    return matchesCategory && matchesSearch;
  });

  return (
    <section className="flex flex-col gap-6">
      {/* Search & Category Filter Toolbar */}
      <div className="flex flex-col gap-4">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-bold tracking-tight text-[#24160F] text-balance">
              Katalog Seduhan &amp; Pastry
            </h1>
            <p className="text-sm text-[#6B564B] mt-1">
              Pilih menu untuk mengatur ukuran, suhu, level gula, susu, atau topping.
            </p>
          </div>

          <div className="relative w-full sm:w-72 shrink-0">
            <Search
              className="w-4 h-4 text-[#6B564B] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Cari kopi, matcha, pastry..."
              aria-label="Cari menu"
              className="w-full pl-10 pr-9 py-2.5 text-sm bg-white border border-[#2C1A12]/15 rounded-xl text-[#24160F] placeholder:text-[#8E7A6E] focus:outline-none focus:border-[#B86B2B] focus:ring-2 focus:ring-[#B86B2B]/20 transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                aria-label="Hapus pencarian"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 rounded-md text-[#6B564B] hover:text-[#24160F] hover:bg-[#FAF6F0]"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {/* Category Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Filter kategori menu"
          className="flex items-center gap-2 overflow-x-auto pb-1 -mx-1 px-1"
        >
          {MENU_CATEGORIES.map((category) => {
            const isActive = selectedCategory === category;
            return (
              <button
                key={category}
                role="tab"
                aria-selected={isActive}
                type="button"
                onClick={() => onSelectCategory(category)}
                className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-lg whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B86B2B] ${
                  isActive
                    ? 'bg-[#2C1A12] text-[#FAF6F0]'
                    : 'bg-[#F2EAE0] text-[#574337] hover:bg-[#E7DDD0] hover:text-[#24160F]'
                }`}
              >
                {category}
              </button>
            );
          })}
        </div>
      </div>

      {/* Menu Grid */}
      {filteredItems.length === 0 ? (
        <div className="bg-white border border-[#2C1A12]/10 rounded-xl p-10 text-center flex flex-col items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-[#F2EAE0] flex items-center justify-center text-[#6B564B]">
            <Coffee className="w-6 h-6" />
          </div>
          <div>
            <p className="text-base font-semibold text-[#24160F]">
              Menu tidak ditemukan
            </p>
            <p className="text-sm text-[#6B564B] mt-1">
              Tidak ada menu yang cocok dengan kata kunci &ldquo;{searchQuery}&rdquo;.
            </p>
          </div>
          <button
            type="button"
            onClick={() => {
              onSearchChange('');
              onSelectCategory('Semua');
            }}
            className="mt-1 px-4 py-2 text-sm font-medium rounded-lg bg-[#2C1A12] text-[#FAF6F0] hover:bg-[#3E271C] transition-colors whitespace-nowrap shrink-0"
          >
            Tampilkan Semua Menu
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
          {filteredItems.map((item) => {
            const imgFailed = failedImages[item.id];
            return (
              <article
                key={item.id}
                onClick={() => onSelectItem(item)}
                className="group cursor-pointer bg-white border border-[#2C1A12]/10 rounded-xl overflow-hidden flex flex-col shadow-[0_2px_10px_rgba(44,26,18,0.03)] hover:shadow-[0_10px_24px_rgba(44,26,18,0.08)] hover:-translate-y-0.5 transition-all duration-150"
              >
                {/* 4:3 Image Frame */}
                <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#EFE6DA]">
                  {!imgFailed ? (
                    <img
                      src={item.image}
                      alt={item.name}
                      referrerPolicy="no-referrer"
                      loading="lazy"
                      onError={() =>
                        setFailedImages((prev) => ({ ...prev, [item.id]: true }))
                      }
                      className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-200"
                    />
                  ) : (
                    <div className="w-full h-full flex flex-col items-center justify-center gap-2 bg-gradient-to-br from-[#EFE6DA] to-[#DFCEBA] text-[#6B564B] p-4 text-center">
                      <Coffee className="w-8 h-8 text-[#8C5221]" />
                      <span className="text-xs font-medium">{item.name}</span>
                    </div>
                  )}
                </div>

                {/* Card Body */}
                <div className="p-4 flex-1 flex flex-col justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-1.5 text-xs text-[#7D6658]">
                      <span>{item.category}</span>
                      {item.popular && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span className="font-medium text-[#B86B2B]">
                            Favorit
                          </span>
                        </>
                      )}
                    </div>
                    <h3 className="mt-1 text-base font-semibold text-[#24160F] leading-snug">
                      {item.name}
                    </h3>
                    <p className="mt-1 text-xs leading-relaxed text-[#6B564B] line-clamp-2">
                      {item.description}
                    </p>
                  </div>

                  <div className="pt-2 border-t border-[#2C1A12]/8 flex items-center justify-between gap-2">
                    <span className="text-[15px] font-semibold font-mono tabular-nums text-[#24160F]">
                      {formatRupiah(item.basePrice)}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectItem(item);
                      }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#FAF6F0] text-[#2C1A12] border border-[#2C1A12]/15 group-hover:bg-[#2C1A12] group-hover:text-[#FAF6F0] group-hover:border-[#2C1A12] transition-colors whitespace-nowrap shrink-0"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>Kustom</span>
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
};
