// Re-mounts on every step change, so each step's content fades up while the card morphs its height.
export default function SignInTemplate({ children }: { children: React.ReactNode }) {
  return <div className="animate-step-in">{children}</div>;
}
