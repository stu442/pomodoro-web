import { forwardRef, type ReactNode } from 'react'
import { cn } from '@/lib/utils'

export interface GlassCardProps {
  children: ReactNode
  className?: string
  size?: 'sm' | 'md' | 'lg'
  padding?: 'sm' | 'md' | 'lg'
}

const sizeClasses = {
  sm: 'w-64 sm:w-72',
  md: 'w-80 sm:w-96',
  lg: 'w-96 sm:w-[28rem]',
}

const paddingClasses = {
  sm: 'p-3 sm:p-4',
  md: 'p-4 sm:p-6',
  lg: 'p-6 sm:p-8',
}

const GlassCard = forwardRef<HTMLDivElement, GlassCardProps>(
  ({ children, className, size = 'md', padding = 'md', ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          'bg-white/10 backdrop-blur-md rounded-2xl shadow-xl border border-white/20 transition-all duration-300',
          sizeClasses[size],
          paddingClasses[padding],
          className
        )}
        {...props}
      >
        {children}
      </div>
    )
  }
)

GlassCard.displayName = 'GlassCard'

export { GlassCard }