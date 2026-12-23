import { Sprout } from 'lucide-react';
import { Link } from 'react-router-dom';

const Logo = ({ to = '/', light = false, size = 'md' }) => {
  const iconBox = size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const iconSize = size === 'sm' ? 'h-4 w-4' : 'h-5 w-5';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to={to} className="inline-flex items-center gap-2.5 group focus:outline-none">
      <div
        className={`${iconBox} flex items-center justify-center bg-gradient-to-br from-forest-600 to-forest-800 text-white shadow-sm transition-transform duration-200 group-hover:scale-105`}
      >
        <Sprout className={iconSize} />
      </div>
      <div className="flex flex-col leading-none">
        <span
          className={`font-display font-bold tracking-tight ${textSize} ${
            light ? 'text-white' : 'text-forest-900'
          }`}
        >
          Agri<span className={light ? 'text-harvest-300' : 'text-forest-600'}>Tech</span>
        </span>
        {size !== 'sm' && (
          <span
            className={`text-[10px] font-semibold uppercase tracking-widest ${
              light ? 'text-forest-200/80' : 'text-forest-700/60'
            }`}
          >
            Digital Harvest
          </span>
        )}
      </div>
    </Link>
  );
};

export default Logo;
