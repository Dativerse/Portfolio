const base =
  "inline-flex items-center justify-center gap-2 rounded-md font-medium whitespace-nowrap transition-colors duration-150";

const variants = {
  primary: "bg-accent text-accent-ink hover:bg-accent-strong",
  ghost: "border border-line-strong bg-bg text-fg hover:border-muted hover:bg-surface",
};

const sizes = {
  sm: "h-8 px-3 text-[13px]",
  md: "h-10 px-4 text-[13px]",
};

export default function Button({ href, variant = "primary", size = "md", className = "", children, ...props }) {
  const external = /^https?:\/\//.test(href);
  return (
    <a
      href={href}
      className={`${base} ${variants[variant]} ${sizes[size]} ${className}`}
      {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
      {...props}
    >
      {children}
    </a>
  );
}
