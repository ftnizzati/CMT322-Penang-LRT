import { cn } from '@/lib/utils'
import { forwardRef, type ButtonHTMLAttributes } from 'react'

type Variant = 'default' | 'outline' | 'ghost'
type Size = 'default' | 'sm'

const VARIANT: Record<Variant, string> = {
  default: 'btn btn-primary',
  outline: 'btn btn-outline',
  ghost: 'btn bg-transparent hover:bg-accent',
}

const SIZE: Record<Size, string> = {
  default: 'h-10',
  sm: 'h-8 px-3 text-xs',
}

type Props = ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant; size?: Size }

export const Button = forwardRef<HTMLButtonElement, Props>(function Button(
  { variant = 'default', size = 'default', type = 'button', className, ...props },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      className={cn(
        'inline-flex items-center justify-center gap-1.5 [&_svg]:size-4 [&_svg]:shrink-0',
        'disabled:cursor-not-allowed disabled:opacity-60',
        VARIANT[variant],
        SIZE[size],
        className,
      )}
      {...props}
    />
  )
})