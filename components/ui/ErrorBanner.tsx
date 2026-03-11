'use client';

interface Props { message: string }

export default function ErrorBanner({ message }: Props) {
  return (
    <div className="absolute bottom-6 left-1/2 -translate-x-1/2 bg-red-950/90 border border-red-700/60 rounded-xl px-5 py-3 text-red-200 text-sm max-w-sm text-center shadow-xl backdrop-blur-sm z-20">
      <strong>API Error:</strong> {message}
      <span className="block text-xs text-red-400/80 mt-1">
        OpenSky may be rate-limiting — retrying in 15 s
      </span>
    </div>
  );
}
