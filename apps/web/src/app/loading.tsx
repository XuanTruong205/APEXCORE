import { Skeleton } from '../components/ui/skeleton';

export default function Loading() {
  return (
    <div className="mx-auto w-full max-w-[1400px] px-4 py-10 sm:px-6 lg:px-12" role="status">
      <span className="sr-only">Đang tải nội dung...</span>
      <Skeleton className="h-8 w-48 rounded-btn" />
      <Skeleton className="mt-5 h-14 w-full max-w-2xl rounded-card" />
      <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-4">
        {[0, 1, 2, 3].map((item) => (
          <Skeleton key={item} className="aspect-[4/5] rounded-card" />
        ))}
      </div>
    </div>
  );
}
