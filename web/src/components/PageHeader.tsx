interface Props {
  title: string
  subtitle: string
}

export function PageHeader({ title, subtitle }: Props) {
  return (
    <header className="mb-6 md:mb-8">
      <h2 className="font-display text-3xl md:text-4xl text-cream">{title}</h2>
      <p className="text-cream-muted mt-1 max-w-2xl">{subtitle}</p>
    </header>
  )
}
