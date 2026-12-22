export default function AuthShell({ title, subtitle, children, footer }) {
  return (
    <main className="grid min-h-[calc(100vh-4rem)] place-items-center px-4 py-6 sm:py-10">
      <div className="w-full max-w-md animate-rise rounded-[2rem] border border-charcoal/10 bg-white p-6 shadow sm:p-8-[0_20px_60px_-25px_rgba(107,27,52,.4)]">
        <h1 className="text-2xl font-semibold sm:text-3xl">{title}</h1>
        <p className="mt-2 text-sm text-charcoal-soft">{subtitle}</p>
        <div className="mt-6">{children}</div>
        <p className="mt-6 text-center text-sm text-charcoal-soft">{footer}</p>
      </div>
    </main>
  )
}
