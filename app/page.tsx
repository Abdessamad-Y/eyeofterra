import dynamic from 'next/dynamic';

const GlobeScene = dynamic(
  () => import('@/components/globe/GlobeScene'),
  {
    ssr: false,
    loading: () => (
      <div className="flex h-screen items-center justify-center bg-[#00000f]">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-gray-400 text-sm tracking-widest uppercase">
            Initializing Eye of Terra
          </p>
        </div>
      </div>
    ),
  },
);

export default function HomePage() {
  return (
    <main className="relative w-screen h-screen overflow-hidden bg-[#00000f]">
      <GlobeScene />
    </main>
  );
}
