import React, { useState, useEffect } from 'react';
import { Upload, Plus, Trash2, Image as ImageIcon, Check } from 'lucide-react';

interface PropertyImageUploaderProps {
  type: 'flat' | 'land' | 'shop';
  onChange: (photos: string[]) => void;
  initialPhotos?: string[];
}

// Highly relevant high-quality open source image presets
const PRESETS = {
  flat: [
    { name: 'Society Tower Complex', url: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80' },
    { name: 'Modern Society Exterior', url: 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80' },
    { name: 'Apartment Lounge Loft', url: 'https://images.unsplash.com/photo-1502672260266-1c1ef2d93688?auto=format&fit=crop&w=800&q=80' },
    { name: 'Society Enclave Entrance', url: 'https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?auto=format&fit=crop&w=800&q=80' }
  ],
  land: [
    { name: 'Fenced Plot Layout', url: 'https://images.unsplash.com/photo-1524813686514-a57563d77965?auto=format&fit=crop&w=800&q=80' },
    { name: 'Green Industrial Plot', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80' },
    { name: 'Agricultural Crop Plot', url: 'https://images.unsplash.com/photo-1500530855697-b586d89ba3ee?auto=format&fit=crop&w=800&q=80' },
    { name: 'Open Developed Land Acres', url: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80' }
  ],
  shop: [
    { name: 'High-Street Retail Corner shop', url: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80' },
    { name: 'Commercial Front Showroom', url: 'https://images.unsplash.com/photo-1582037910729-3734d1b341d5?auto=format&fit=crop&w=800&q=80' },
    { name: 'Premium Office frontage', url: 'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80' }
  ]
};

export default function PropertyImageUploader({
  type,
  onChange,
  initialPhotos = []
}: PropertyImageUploaderProps) {
  const [photos, setPhotos] = useState<string[]>(
    initialPhotos.length > 0 ? initialPhotos : [PRESETS[type][0].url]
  );
  const [customUrl, setCustomUrl] = useState('');

  // Sync with parent when local list updates
  useEffect(() => {
    onChange(photos);
  }, [photos, onChange]);

  // Adjust if type completely changes and we don't have initial photos
  useEffect(() => {
    if (initialPhotos.length === 0) {
      setPhotos([PRESETS[type][0].url]);
    }
  }, [type, initialPhotos.length]);

  const handleLocalUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    Array.from(files).forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64String = reader.result as string;
        setPhotos((prev) => {
          // Replace base auto-assigned preset if it was the only one
          if (prev.length === 1 && PRESETS[type].some((p) => p.url === prev[0])) {
            return [base64String];
          }
          if (prev.includes(base64String)) return prev;
          return [...prev, base64String];
        });
      };
      reader.readAsDataURL(file as Blob);
    });
  };

  const addCustomUrl = () => {
    if (!customUrl.trim()) return;
    setPhotos((prev) => {
      // Remove first auto-assigned preset if applicable
      if (prev.length === 1 && PRESETS[type].some((p) => p.url === prev[0])) {
        return [customUrl.trim()];
      }
      if (prev.includes(customUrl.trim())) return prev;
      return [...prev, customUrl.trim()];
    });
    setCustomUrl('');
  };

  const togglePresetUrl = (presetUrl: string) => {
    setPhotos((prev) => {
      const isPresetActive = prev.includes(presetUrl);
      if (isPresetActive) {
        // Don't empty completely
        if (prev.length === 1) return prev;
        return prev.filter((u) => u !== presetUrl);
      } else {
        // If it previously had only one base preset, we can append or replace depending on context
        // Let's just append
        return [...prev, presetUrl];
      }
    });
  };

  const removePhotoIndex = (indexToRemove: number) => {
    setPhotos((prev) => {
      if (prev.length <= 1) {
        // Fallback to type preset so listing is never broken
        return [PRESETS[type][0].url];
      }
      return prev.filter((_, idx) => idx !== indexToRemove);
    });
  };

  const promoName = {
    flat: 'society apartments/complex',
    land: 'industrial layout/plots',
    shop: 'commercial shop/showroom'
  }[type];

  return (
    <div className="space-y-4 bg-slate-50/50 p-4 rounded-2xl border border-slate-200/60" id="property-image-uploader-panel">
      <div>
        <h4 className="text-xs font-bold text-slate-700 flex items-center gap-1.5 uppercase tracking-wide">
          <ImageIcon className="w-4 h-4 text-indigo-600 animate-pulse" /> Publish Visual Media (Photos)
        </h4>
        <p className="text-[11px] text-slate-520 mt-1 font-semibold leading-relaxed">
          Upload actual images of your {promoName} or pick from matching location benchmarks. Do not assign random stock coverage.
        </p>
      </div>

      {/* Grid of uploading & custom input options */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Dynamic Drag Drop Files */}
        <div className="border border-dashed border-indigo-200 hover:border-indigo-300 bg-white p-4 rounded-xl text-center cursor-pointer transition relative group flex flex-col justify-center min-h-[110px]">
          <input
            type="file"
            multiple
            accept="image/*"
            onChange={handleLocalUpload}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
            title="Upload property files"
          />
          <Upload className="h-6 w-6 text-indigo-500 mx-auto mb-1.5 group-hover:scale-110 transition-transform" />
          <span className="text-[11px] font-bold text-indigo-905 block">
            Upload Society / Plot / Shop Photos
          </span>
          <span className="text-[10px] text-slate-450 font-mono mt-0.5 block">Drag here or browse local files</span>
        </div>

        {/* Custom Picture URL Input */}
        <div className="bg-white p-4.5 rounded-xl border border-slate-200/50 flex flex-col justify-between space-y-2">
          <div>
            <label className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wide mb-1">
              Add Direct Web Image URL
            </label>
            <input
              type="url"
              placeholder="https://example.com/property-photo.jpg"
              value={customUrl}
              onChange={(e) => setCustomUrl(e.target.value)}
              className="w-full text-xs bg-slate-50 text-slate-900 border border-slate-200 px-3 py-2 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-600 font-medium"
            />
          </div>
          <button
            type="button"
            onClick={addCustomUrl}
            className="w-full bg-slate-900 hover:bg-slate-800 text-white font-extrabold text-[10px] py-1.5 rounded-lg transition active:scale-[0.98] cursor-pointer"
          >
            Attach Custom URL
          </button>
        </div>
      </div>

      {/* Suggested architectural matching library */}
      <div className="space-y-1.5">
        <span className="block text-[10px] font-extrabold text-slate-500 uppercase tracking-wide">
          Architectural Layout Suggestion Catalog ({type})
        </span>
        <div className="flex flex-wrap gap-2 pt-1">
          {PRESETS[type].map((p, index) => {
            const isActive = photos.includes(p.url);
            return (
              <button
                key={index}
                type="button"
                onClick={() => togglePresetUrl(p.url)}
                className={`flex items-center gap-1.5 pl-1.5 pr-2.5 py-1 rounded-xl text-[10.5px] font-semibold border transition select-none cursor-pointer ${
                  isActive
                    ? 'bg-indigo-50 text-indigo-700 border-indigo-250 ring-1 ring-indigo-200'
                    : 'bg-white hover:bg-slate-50 text-slate-600 border-slate-200'
                }`}
              >
                <div className="w-5 h-5 rounded overflow-hidden border border-slate-100 flex-shrink-0">
                  <img src={p.url} alt={p.name} className="w-full h-full object-cover" />
                </div>
                <span>{p.name}</span>
                {isActive && <Check className="w-3.5 h-3.5 text-indigo-650" />}
              </button>
            );
          })}
        </div>
      </div>

      {/* Active Selection / Image strip preview */}
      <div className="space-y-2 border-t border-slate-200/50 pt-3">
        <span className="block text-[10px] font-extrabold text-slate-650 uppercase tracking-wide">
          Currently Attached Media Bundle ({photos.length} item{photos.length !== 1 ? 's' : ''})
        </span>
        <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-2">
          {photos.map((url, idx) => (
            <div
              key={idx}
              className="relative rounded-xl overflow-hidden aspect-square border border-slate-205 shadow-inner group/thumb bg-slate-100"
            >
              <img src={url} alt={`Preview ${idx + 1}`} className="w-full h-full object-cover" />
              
              {/* Badge for cover photo */}
              <span className={`absolute top-1 left-1 px-1 py-0.5 rounded font-mono font-bold text-[7.5px] leading-none uppercase select-none ${
                idx === 0 
                  ? 'bg-blue-600 text-white shadow-xs' 
                  : 'bg-slate-900/85 text-slate-200'
              }`}>
                {idx === 0 ? 'Cover' : `App-${idx}`}
              </span>

              {/* Hover Delete and Set Cover tools */}
              <div className="absolute inset-0 bg-slate-950/50 opacity-0 group-hover/thumb:opacity-100 transition-opacity flex items-center justify-center gap-1.5">
                {idx > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      // Promote to cover/index 0
                      setPhotos((prev) => {
                        const copy = [...prev];
                        const temp = copy[0];
                        copy[0] = copy[idx];
                        copy[idx] = temp;
                        return copy;
                      });
                    }}
                    className="p-1 px-1.5 rounded-md bg-blue-600 text-white font-bold text-[8.5px] uppercase cursor-pointer hover:bg-blue-700 transition"
                  >
                    Cover
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => removePhotoIndex(idx)}
                  className="p-1 bg-rose-600 text-white rounded-md hover:bg-rose-700 transition cursor-pointer"
                  title="Remove this photo from package"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
