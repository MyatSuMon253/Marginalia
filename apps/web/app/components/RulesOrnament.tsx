export function RulesOrnament({ children }: { children?: React.ReactNode }) {
  if (children) {
    return <div className="rule-ornament">{children}</div>;
  }
  return <hr className="border-t border-line my-6" />;
}
