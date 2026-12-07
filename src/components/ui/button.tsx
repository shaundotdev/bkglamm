import { cva, type VariantProps } from 'class-variance-authority'
import { forwardRef, type ButtonHTMLAttributes } from 'react'
import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'inline-flex items-center justify-center gap-2 rounded-full font-body font-medium uppercase transition-all duration-200 select-none disabled:opacity-40 disabled:cursor-not-allowed',
  {
    variants: {
      variant: {
  default:    'bg-surface hover:bg-surface-alt border border-border hover:border-border-light text-text',
  primary:    'bg-brown hover:bg-brown-dark border border-brown text-bg',
  secondary:  'bg-gold-subtle hover:bg-surface-alt border border-gold/30 hover:border-gold/60 text-text',
  ghost:      'bg-transparent hover:bg-surface text-text-muted hover:text-text',
  outline:    'bg-transparent border border-border-light hover:border-gold text-text-muted hover:text-text',
  danger:     'bg-red-500/10 hover:bg-red-500/20 border border-red-500/30 text-red-700',
},
      size: {
        sm:      'text-[0.7rem] tracking-[0.08em] px-4 py-2',
        md:      'text-[0.75rem] tracking-[0.08em] px-6 py-2.5',
        lg:      'text-[0.8rem] tracking-[0.08em] px-8 py-3.5',
        default: 'text-[0.75rem] tracking-[0.08em] px-6 py-2.5',
        icon:    'h-9 w-9 p-0',
      },
    },
    defaultVariants: {
      variant: 'primary',
      size: 'md',
    },
  },
)

interface ButtonProps
  extends ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  loading?: boolean
  fullWidth?: boolean
  asChild?: boolean
}

const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      loading = false,
      fullWidth = false,
      asChild: _asChild,
      className,
      children,
      disabled,
      ...props
    },
    ref,
  ) => {
    return (
      <button
        ref={ref}
        disabled={disabled || loading}
        className={cn(
          buttonVariants({ variant, size }),
          fullWidth && 'w-full',
          className,
        )}
        {...props}
      >
        {loading ? (
          <>
            <span className="w-3.5 h-3.5 rounded-full border-2 border-current border-t-transparent animate-spin" />
            Loading…
          </>
        ) : (
          children
        )}
      </button>
    )
  },
)

Button.displayName = 'Button'

export { Button, buttonVariants }
export type { ButtonProps }