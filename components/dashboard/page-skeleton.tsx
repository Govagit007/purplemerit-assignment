const Bone = ({ className }: { className: string }) => <span className={`block rounded-md bg-[#efeef0] ${className}`} />;

/** Shown briefly while a dashboard page loads: the shape of a page (title, stat row, two panels). */
export function PageSkeleton() {
  return (
    <div role="status" aria-label="Loading page" className="animate-pulse motion-reduce:animate-none">
      <Bone className="h-[30px] w-52" />
      <Bone className="mt-3 h-4 w-80 max-w-full" />
      <div className="mt-8 grid grid-cols-2 gap-3 sm:gap-6 xl:max-w-[1093px] xl:grid-cols-4">
        {[0, 1, 2, 3].map((i) => (
          <div key={i} className="flex h-[134px] flex-col gap-5 rounded-[7px] border border-[#ededed] p-2.5">
            <Bone className="h-16 w-full rounded-[4px]" />
            <Bone className="h-4 w-3/5" />
          </div>
        ))}
      </div>
      <div className="mt-8 grid grid-cols-1 gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
        <div className="flex flex-col gap-4 rounded-[14px] border border-[#ededed] p-5">
          <Bone className="h-4 w-40" />
          {[0, 1, 2].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Bone className="size-10 shrink-0 rounded-full" />
              <div className="flex flex-1 flex-col gap-2">
                <Bone className="h-3.5 w-1/2" />
                <Bone className="h-3 w-1/3" />
              </div>
              <Bone className="h-8 w-20 rounded-[10px]" />
            </div>
          ))}
        </div>
        <div className="flex flex-col gap-3 rounded-[14px] border border-[#ededed] p-5">
          <Bone className="h-4 w-28" />
          <Bone className="h-24 w-full rounded-[10px]" />
          <Bone className="h-9 w-full rounded-[10px]" />
        </div>
      </div>
    </div>
  );
}
