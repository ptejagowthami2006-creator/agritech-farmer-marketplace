import { Link } from 'react-router-dom';
import { useState } from 'react';
import { MapPin, Droplets, Layers, Maximize2, Star, Zap, Route, User } from 'lucide-react';
import { resolveImageUrl } from '../services/api';
import { formatCurrency, formatLocation, landLeasing } from '../utils/constants';
import LandImageCredit from './LandImageCredit';

const formatINRCompact = (value) => {
  const num = Number(value) || 0;
  if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
  if (num >= 100000) return `₹${(num / 100000).toFixed(1)} L`;
  return formatCurrency(num);
};

const LandCard = ({ land }) => {
  const rating = land.rating ? Number(land.rating).toFixed(1) : null;
  const displayOwner = land.ownerName || land.owner?.name || 'Verified Owner';

  const landImagePath = land.images?.[0];
  const isLegacySeedLandImage = /^\/uploads\/lands\/land-[a-z]+-1\.png$/i.test(
    landImagePath || ''
  );
  const normalizedLandImagePath = isLegacySeedLandImage
    ? landImagePath.replace(/\.png$/i, '.jpg')
    : landImagePath;
  const [landImgSrc, setLandImgSrc] = useState(
    resolveImageUrl(normalizedLandImagePath, landLeasing)
  );
  const onLandImgError = () => setLandImgSrc(resolveImageUrl('', landLeasing));

  return (
    <div className="card group flex flex-col overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:shadow-elevated">
      <div className="relative aspect-[16/10] overflow-hidden bg-cream-100">
        <Link to={`/land-leasing/${land._id}`} className="absolute inset-0">
          <img
            src={landImgSrc}
            alt={land.title}
            loading="lazy"
            onError={onLandImgError}
            className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3 z-10 flex flex-wrap gap-1.5">
          {land.landType && (
            <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[11px] font-bold text-forest-900 shadow-sm backdrop-blur">
              {land.landType}
            </span>
          )}
          <span
            className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold shadow-sm backdrop-blur ${
              land.isAvailable ? 'bg-forest-700/90 text-white' : 'bg-white/95 text-rose-700'
            }`}
          >
            {land.isAvailable ? 'Available' : 'Leased'}
          </span>
        </div>
        {rating && (
          <div className="pointer-events-none absolute right-3 top-3 z-10 inline-flex items-center gap-1 rounded-full bg-forest-950/80 px-2 py-0.5 text-[11px] font-bold text-amber-300 backdrop-blur">
            <Star className="h-3 w-3 fill-amber-300 text-amber-300" /> {rating}
          </div>
        )}
        <div className="pointer-events-none absolute bottom-3 right-3 z-10 rounded-xl bg-white/95 px-2.5 py-1 text-right shadow-sm backdrop-blur">
          <p className="text-xs font-extrabold text-forest-950">
            {land.totalPrice > 0
              ? formatINRCompact(land.totalPrice)
              : formatCurrency(land.rentalPrice)}
            {land.rentalPeriod !== 'total' && (
              <span className="font-medium text-forest-800/70"> / {land.rentalPeriod}</span>
            )}
          </p>
          {land.pricePerAcre > 0 && (
            <p className="text-[10px] font-semibold text-forest-700">
              {formatINRCompact(land.pricePerAcre)} / acre
            </p>
          )}
        </div>
        {land.imageCredit && (
          <LandImageCredit
            credit={land.imageCredit}
            className="absolute bottom-3 left-3 z-20 max-w-[55%] truncate rounded-lg bg-white/95 px-2 py-1 text-[9px] font-medium text-forest-950 shadow-sm"
          />
        )}
      </div>

      <Link to={`/land-leasing/${land._id}`} className="flex flex-1 flex-col p-4">
        <h3 className="line-clamp-1 text-base font-bold text-forest-950 group-hover:text-forest-700">
          {land.title}
        </h3>
        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-forest-800/70">
          <MapPin className="h-3.5 w-3.5 shrink-0 text-forest-600" />
          <span className="truncate">{formatLocation(land.location)}</span>
        </div>
        <div className="mt-1 flex items-center gap-1.5 text-xs text-forest-800/65">
          <User className="h-3.5 w-3.5 shrink-0 text-harvest-600" />
          <span className="truncate">{displayOwner}</span>
        </div>

        <div className="mt-3 grid grid-cols-3 gap-2 border-t border-forest-50 pt-3 text-center">
          <div className="rounded-lg bg-cream-50 p-2">
            <Maximize2 className="mx-auto h-3.5 w-3.5 text-forest-600" />
            <p className="mt-1 text-[11px] font-bold text-forest-950">{land.acreage} ac</p>
            <p className="text-[10px] text-forest-900/50">Area</p>
          </div>
          <div className="rounded-lg bg-cream-50 p-2">
            <Layers className="mx-auto h-3.5 w-3.5 text-harvest-600" />
            <p className="mt-1 truncate text-[11px] font-bold text-forest-950">
              {land.soilType.split(' ')[0]}
            </p>
            <p className="text-[10px] text-forest-900/50">Soil</p>
          </div>
          <div className="rounded-lg bg-cream-50 p-2">
            <Droplets className="mx-auto h-3.5 w-3.5 text-sky-600" />
            <p className="mt-1 truncate text-[11px] font-bold text-forest-950">
              {land.waterAvailability.split(' ')[0]}
            </p>
            <p className="text-[10px] text-forest-900/50">Water</p>
          </div>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="inline-flex items-center gap-1 rounded-md bg-forest-50 px-2 py-0.5 text-[10px] font-semibold text-forest-800">
            <Route className="h-3 w-3" /> {land.roadAccess || 'Road Access'}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-md px-2 py-0.5 text-[10px] font-semibold ${
              land.electricityAvailable
                ? 'bg-amber-50 text-amber-800'
                : 'bg-slate-100 text-slate-600'
            }`}
          >
            <Zap className="h-3 w-3" /> {land.electricityAvailable ? 'Electricity' : 'No Power'}
          </span>
        </div>
      </Link>
    </div>
  );
};

export default LandCard;
