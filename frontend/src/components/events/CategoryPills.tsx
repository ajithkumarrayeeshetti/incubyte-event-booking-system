import React from 'react';
import { Music, Trophy, Drama, Mic, Sparkles, Presentation, Wrench, Layers } from 'lucide-react';

export const CATEGORIES = [
  { name: 'All Events', icon: Layers },
  { name: 'Concert', icon: Sparkles },
  { name: 'Music', icon: Music },
  { name: 'Sports', icon: Trophy },
  { name: 'Theatre', icon: Drama },
  { name: 'Comedy', icon: Mic },
  { name: 'Conference', icon: Presentation },
  { name: 'Workshop', icon: Wrench },
];

interface CategoryPillsProps {
  selectedCategory: string;
  onSelectCategory: (category: string) => void;
}

export const CategoryPills: React.FC<CategoryPillsProps> = ({
  selectedCategory,
  onSelectCategory,
}) => {
  return (
    <div className="w-full flex items-center gap-2 overflow-x-auto pb-2 scrollbar-none">
      {CATEGORIES.map((cat) => {
        const Icon = cat.icon;
        const isSelected = selectedCategory === cat.name || (!selectedCategory && cat.name === 'All Events');

        return (
          <button
            key={cat.name}
            onClick={() => onSelectCategory(cat.name === 'All Events' ? '' : cat.name)}
            className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-sm font-semibold whitespace-nowrap transition-all ${
              isSelected
                ? 'bg-brand-crimson text-white shadow-sm'
                : 'bg-white text-text-secondary hover:text-brand-navy hover:bg-bg-muted border border-border'
            }`}
          >
            <Icon size={16} />
            <span>{cat.name}</span>
          </button>
        );
      })}
    </div>
  );
};