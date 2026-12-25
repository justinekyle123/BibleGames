'use client';

import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, Shuffle, Sparkles, User, X } from 'lucide-react';
import {
  ACCESSORY_STYLES,
  AVATAR_PRESETS,
  CLOAK_COLORS,
  HAIR_COLORS,
  HEADWEAR_STYLES,
  ROBE_COLORS,
  SKIN_TONES,
} from '@/features/persistence/mockDatabase';
import { AvatarCustomization } from '@/features/persistence/schema';
import { CharacterAvatar } from './CharacterAvatar';

interface CharacterCustomizerModalProps {
  initialName: string;
  initialAvatar: AvatarCustomization;
  playerLevel: number;
  playerRank: string;
  onSave: (displayName: string, avatar: AvatarCustomization) => void;
  onClose: () => void;
}

export function CharacterCustomizerModal({
  initialName,
  initialAvatar,
  playerLevel,
  playerRank,
  onSave,
  onClose,
}: CharacterCustomizerModalProps) {
  const [displayName, setDisplayName] = useState(initialName);
  const [avatar, setAvatar] = useState<AvatarCustomization>({ ...initialAvatar });

  const handlePreset = (presetId: AvatarCustomization['avatar_preset']) => {
    const p = AVATAR_PRESETS.find((x) => x.id === presetId);
    if (!p) return;
    setAvatar((prev) => ({
      ...prev,
      avatar_preset: p.id,
      robe_color: p.robe,
      cloak_color: p.cloak,
      headwear_style: p.headwear,
      accessory_style: p.accessory,
    }));
  };

  const handleRandomize = () => {
    const pick = <T,>(arr: T[]) => arr[Math.floor(Math.random() * arr.length)];
    setAvatar({
      avatar_preset: pick(AVATAR_PRESETS).id,
      skin_tone: pick(SKIN_TONES).hex,
      robe_color: pick(ROBE_COLORS).hex,
      cloak_color: pick(CLOAK_COLORS).hex,
      hair_color: pick(HAIR_COLORS).hex,
      headwear_style: pick(HEADWEAR_STYLES).id,
      accessory_style: pick(ACCESSORY_STYLES).id,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave(displayName.trim() || 'Pilgrim', avatar);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#120d09]/80 p-3 md:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="customizer-title"
    >
      <motion.form
        onSubmit={handleSubmit}
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="flex max-h-[min(92vh,100%)] w-full max-w-4xl flex-col overflow-hidden rounded-lg border-2 border-[#a87c39] bg-[#f7f0e0] text-[#241911] shadow-2xl"
      >
        {/* Header */}
        <div className="flex items-center justify-between gap-4 border-b border-[#b99357]/40 px-5 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-md border border-[#a87c39]/70 bg-[#ebd9b1] text-[#84561b]">
              <User className="h-5 w-5" />
            </div>
            <div>
              <h2
                id="customizer-title"
                className="font-display text-lg font-bold text-[#22170f] md:text-xl"
              >
                Customize Pilgrim
              </h2>
              <p className="text-xs text-[#694f2d]">
                Personalize your name, garments, headwear, and traveling relic.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close character customizer"
            className="flex h-9 w-9 items-center justify-center rounded-md border border-[#b99357]/45 text-[#5c4324] transition-colors hover:bg-[#eadcc0]"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Body */}
        <div className="grid flex-1 grid-cols-1 gap-5 overflow-y-auto p-5 md:grid-cols-[260px_1fr]">
          {/* Live Character Showcase */}
          <div className="flex flex-col items-center rounded-lg border border-[#b99357]/55 bg-[#efe3c8] p-4">
            <div className="overflow-hidden rounded-md border-2 border-[#b08036] shadow-inner">
              <CharacterAvatar avatar={avatar} variant="full" size={210} />
            </div>

            <div className="mt-3 text-center">
              <div className="font-display text-lg font-bold text-[#22170f]">
                {displayName.trim() || 'Pilgrim'}
              </div>
              <div className="mt-0.5 flex items-center justify-center gap-1.5 text-xs font-medium text-[#7a5422]">
                <Sparkles className="h-3.5 w-3.5" />
                <span>
                  Lv.{playerLevel} {playerRank}
                </span>
              </div>
            </div>

            <button
              type="button"
              onClick={handleRandomize}
              className="mt-4 flex min-h-[38px] w-full items-center justify-center gap-1.5 rounded-md border border-[#b99357]/60 bg-[#f7f0e0] px-3 py-1.5 font-display text-xs font-semibold text-[#543b1e] transition-colors hover:bg-[#e7d7b4]"
            >
              <Shuffle className="h-3.5 w-3.5" />
              <span>Randomize Look</span>
            </button>
          </div>

          {/* Controls */}
          <div className="space-y-4">
            {/* Player Name */}
            <div>
              <label
                htmlFor="pilgrim-name-input"
                className="mb-1.5 block font-display text-xs font-bold uppercase tracking-wider text-[#6e4c21]"
              >
                Player Name
              </label>
              <div className="relative">
                <input
                  id="pilgrim-name-input"
                  type="text"
                  maxLength={24}
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="Enter your name..."
                  className="w-full rounded-md border border-[#a87c39]/65 bg-[#fffaf0] px-3.5 py-2.5 font-body text-sm font-semibold text-[#241911] outline-none transition-colors focus:border-[#8c6125] focus:ring-2 focus:ring-[#d4a24c]/35"
                />
                <span className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-[10px] text-[#8d7453] tabular-nums">
                  {displayName.length}/24
                </span>
              </div>
            </div>

            {/* Archetype Preset */}
            <div>
              <div className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#6e4c21]">
                Character Style
              </div>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                {AVATAR_PRESETS.map((preset) => {
                  const active = avatar.avatar_preset === preset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      onClick={() => handlePreset(preset.id)}
                      className={`rounded-md border px-2.5 py-2 text-left transition-colors ${
                        active
                          ? 'border-[#8c6125] bg-[#f4dfa8] text-[#22170f]'
                          : 'border-[#cbb48c]/70 bg-[#efe4cc]/70 text-[#4f3b26] hover:bg-[#e8d9b8]'
                      }`}
                    >
                      <div className="font-display text-xs font-bold">{preset.name}</div>
                      <div className="text-[10px] text-[#6f5530]">{preset.role}</div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Color Swatches */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <SwatchPicker
                label="Skin Tone"
                options={SKIN_TONES}
                value={avatar.skin_tone}
                onChange={(hex) => setAvatar((prev) => ({ ...prev, skin_tone: hex }))}
              />
              <SwatchPicker
                label="Hair & Beard"
                options={HAIR_COLORS}
                value={avatar.hair_color}
                onChange={(hex) => setAvatar((prev) => ({ ...prev, hair_color: hex }))}
              />
              <SwatchPicker
                label="Robe Color"
                options={ROBE_COLORS}
                value={avatar.robe_color}
                onChange={(hex) => setAvatar((prev) => ({ ...prev, robe_color: hex }))}
              />
              <SwatchPicker
                label="Cloak & Sash"
                options={CLOAK_COLORS}
                value={avatar.cloak_color}
                onChange={(hex) => setAvatar((prev) => ({ ...prev, cloak_color: hex }))}
              />
            </div>

            {/* Headwear & Carried Item */}
            <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
              <div>
                <div className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#6e4c21]">
                  Headwear
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {HEADWEAR_STYLES.map((style) => {
                    const active = avatar.headwear_style === style.id;
                    return (
                      <button
                        key={style.id}
                        type="button"
                        onClick={() =>
                          setAvatar((prev) => ({ ...prev, headwear_style: style.id }))
                        }
                        className={`min-h-[36px] rounded-md border px-2.5 py-1 font-display text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                            : 'border-[#cbb48c]/70 bg-[#efe4cc]/70 text-[#4f3b26] hover:bg-[#e8d9b8]'
                        }`}
                      >
                        {style.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div>
                <div className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#6e4c21]">
                  Carried Item
                </div>
                <div className="grid grid-cols-2 gap-1.5">
                  {ACCESSORY_STYLES.map((item) => {
                    const active = avatar.accessory_style === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() =>
                          setAvatar((prev) => ({ ...prev, accessory_style: item.id }))
                        }
                        className={`min-h-[36px] rounded-md border px-2.5 py-1 font-display text-xs font-semibold transition-colors ${
                          active
                            ? 'border-[#8c6125] bg-[#d4a24c] text-[#1a140f]'
                            : 'border-[#cbb48c]/70 bg-[#efe4cc]/70 text-[#4f3b26] hover:bg-[#e8d9b8]'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-wrap items-center justify-end gap-2.5 border-t border-[#b99357]/40 bg-[#f0e5cc] px-5 py-3.5">
          <button
            type="button"
            onClick={onClose}
            className="min-h-[42px] rounded-md border border-[#b99357]/55 bg-[#f7f0e0] px-4 py-2 font-display text-xs font-semibold text-[#3a2a1b] transition-colors hover:bg-[#e6d7b7]"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="flex min-h-[42px] items-center gap-2 rounded-md border border-[#8c6125] bg-[#d4a24c] px-5 py-2 font-display text-xs font-semibold tracking-wider text-[#1a140f] transition-colors hover:bg-[#e1b561]"
          >
            <Check className="h-4 w-4" />
            <span>Save Character</span>
          </button>
        </div>
      </motion.form>
    </div>
  );
}

function SwatchPicker({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { hex: string; label: string }[];
  value: string;
  onChange: (hex: string) => void;
}) {
  return (
    <div>
      <div className="mb-1.5 font-display text-xs font-bold uppercase tracking-wider text-[#6e4c21]">
        {label}
      </div>
      <div className="flex flex-wrap gap-2">
        {options.map((opt) => {
          const active = value.toLowerCase() === opt.hex.toLowerCase();
          return (
            <button
              key={opt.hex}
              type="button"
              title={opt.label}
              aria-label={`${label}: ${opt.label}`}
              onClick={() => onChange(opt.hex)}
              className={`flex h-8 w-8 items-center justify-center rounded-full border-2 transition-transform ${
                active
                  ? 'scale-110 border-[#241911] shadow-md'
                  : 'border-[#b99357]/60 hover:scale-105'
              }`}
              style={{ backgroundColor: opt.hex }}
            >
              {active && <Check className="h-3.5 w-3.5 text-white drop-shadow" />}
            </button>
          );
        })}
      </div>
    </div>
  );
}
