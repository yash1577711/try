import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Palette, Check } from 'lucide-react';
import { useLanguage } from '@/contexts/LanguageContext';
import { colors } from '@/lib/colors';

interface BannerColorPickerProps {
  currentColor: string;
  onColorChange: (color: string) => void;
  onSave: (color: string) => Promise<void>;
  isSaving?: boolean;
}

const PRESET_COLORS = [
  { name: 'Light Gray', value: '#F8F8F8' },
  { name: 'Light Pink', value: '#FCE4F7' },
  { name: 'Purple', value: colors.purple },
  { name: 'Pink', value: colors.pink },
];

export default function BannerColorPicker({ 
  currentColor, 
  onColorChange, 
  onSave, 
  isSaving = false 
}: BannerColorPickerProps) {
  const { t } = useLanguage();
  const [selectedColor, setSelectedColor] = useState(currentColor);
  const [customColor, setCustomColor] = useState(currentColor);
  const [savedColor, setSavedColor] = useState(currentColor);

  // Update local state when currentColor prop changes
  useEffect(() => {
    setSelectedColor(currentColor);
    setCustomColor(currentColor);
    setSavedColor(currentColor);
  }, [currentColor]);

  const handleColorSelect = (color: string) => {
    setSelectedColor(color);
    onColorChange(color);
  };

  const handleCustomColorChange = (color: string) => {
    setCustomColor(color);
    setSelectedColor(color);
    onColorChange(color);
  };

  const handleSave = async () => {
    if (selectedColor === savedColor) {
      return;
    }
    await onSave(selectedColor);
    setSavedColor(selectedColor);
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6 border border-gray-300">
      {/* Heading */}
      <h3 className="text-2xl font-bold text-black mb-2">{t('bannerColorPicker.bannerColor')}</h3>
      
      {/* Description */}
      <p className="text-sm text-gray-600 mb-4">
        {t('bannerColorPicker.chooseColorDescription')}
      </p>
      
      {/* Separator */}
      <div className="border-t border-gray-200 mb-6"></div>
      
      {/* Color Swatches */}
      <div className="flex gap-4">
        {PRESET_COLORS.map((color) => (
          <button
            key={color.value}
            onClick={() => handleColorSelect(color.value)}
            className={`relative w-16 h-16 rounded-lg shadow-md transition-all hover:scale-105 ${
              selectedColor === color.value 
                ? 'border-2 border-black' 
                : 'border-2 border-transparent'
            }`}
            style={{ backgroundColor: color.value }}
            title={color.name}
          >
            {selectedColor === color.value && (
              <div className="absolute inset-0 flex items-center justify-center">
                <Check className="w-6 h-6 text-black" strokeWidth={3} />
              </div>
            )}
          </button>
        ))}
      </div>
      
      {/* Save Button */}
      <div className="flex justify-end mt-6">
        <Button
          onClick={handleSave}
          disabled={isSaving || selectedColor === savedColor}
          className="text-white rounded-lg px-6 py-2 font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
          style={{ backgroundColor: colors.pink }}
          onMouseEnter={(e) => {
            if (!isSaving && selectedColor !== savedColor) {
              e.currentTarget.style.backgroundColor = '#E452E1';
            }
          }}
          onMouseLeave={(e) => {
            if (!isSaving && selectedColor !== savedColor) {
              e.currentTarget.style.backgroundColor = colors.pink;
            }
          }}
        >
          {isSaving ? t('bannerColorPicker.saving') : t('bannerColorPicker.saveBannerColor')}
        </Button>
      </div>
    </div>
  );
}
