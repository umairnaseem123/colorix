export const SkeletonCard = () => {
  return (
    <div className="bg-white rounded-2xl shadow-lg p-8 border border-slate-200">
      <div className="space-y-4">
        <div className="h-6 rounded-lg w-3/4 bg-slate-200 animate-pulse"></div>
        <div className="h-4 rounded-lg bg-slate-200 animate-pulse"></div>
        <div className="h-4 rounded-lg w-1/2 bg-slate-200 animate-pulse"></div>
      </div>
    </div>
  );
};

export const SkeletonStat = () => {
  return (
    <div className="bg-slate-50/50 border-slate-200 rounded-2xl shadow-lg p-8 border">
      <div className="space-y-4">
        <div className="h-12 w-12 rounded-xl bg-slate-300 animate-pulse"></div>
        <div className="h-4 w-1/2 rounded-lg bg-slate-300 animate-pulse"></div>
        <div className="h-8 w-2/3 rounded-lg bg-slate-300 animate-pulse"></div>
      </div>
    </div>
  );
};

export const SkeletonTable = () => {
  return (
    <div className="space-y-3">
      {[1, 2, 3, 4, 5].map((i) => (
        <div
          key={i}
          className="h-12 rounded-lg bg-slate-200 animate-pulse"
        ></div>
      ))}
    </div>
  );
};
