export function FactList({ items }: { items: (readonly [string, React.ReactNode])[] }) {
  return (
    <dl className="np-facts">
      {items.map(([term, value]) => (
        <div key={term}>
          <dt>{term}</dt>
          <dd className="tabular-nums">{value}</dd>
        </div>
      ))}
    </dl>
  );
}
