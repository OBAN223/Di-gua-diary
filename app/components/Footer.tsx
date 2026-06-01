import { Heart } from 'lucide-react';

export function Footer() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="border-t border-warm-gray-light/10 bg-white/40">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          {/* Logo / Name */}
          <div className="flex items-center gap-2">
            <span className="text-xl">🐾</span>
            <span className="font-heading font-bold text-warm-gray">
              地瓜的柔软日常 ☁️
            </span>
          </div>

          {/* Copyright */}
          <p className="text-sm text-warm-gray-light flex items-center gap-1">
            Made with{' '}
            <Heart className="w-3.5 h-3.5 text-tangerine fill-tangerine inline-block" />{' '}
            for Digua &copy; {currentYear}
          </p>
        </div>

        {/* Bottom note */}
        <p className="text-xs text-warm-gray-light/60 text-center mt-6">
          每一天都是云朵般柔软的陪伴 ☁️
        </p>
      </div>
    </footer>
  );
}
