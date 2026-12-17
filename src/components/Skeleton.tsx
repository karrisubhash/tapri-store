export function ProductSkeletons({ count = 8 }: { count?: number }) {
  return (
    <ul className="grid" aria-busy="true" aria-label="Loading products">
      {Array.from({ length: count }, (_, i) => (
        <li key={i} className="card skel" aria-hidden>
          <div className="card-art shimmer" />
          <div className="card-body"><i className="shimmer w40" /><i className="shimmer w80" /><i className="shimmer w60" /><i className="shimmer btn-skel" /></div>
        </li>
      ))}
    </ul>
  );
}
