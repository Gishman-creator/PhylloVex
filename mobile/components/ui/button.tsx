import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { Platform, Pressable } from 'react-native';

const FOCUS = 'outline-none focus-visible:ring-[3px] focus-visible:ring-ring/60 disabled:pointer-events-none';

/** Large leaf-shaped buttons: easy to hit outdoors with one hand. */
const buttonVariants = cva(
  cn('group shrink-0 flex-row items-center justify-center gap-2.5 active:scale-[0.98]', Platform.select({ web: cn(FOCUS, 'transition-all') })),
  {
    variants: {
      variant: {
        default: cn('bg-forest active:bg-forest-deep', Platform.select({ web: 'hover:bg-forest-deep' })),
        sprout: cn('bg-sprout active:bg-sprout/80', Platform.select({ web: 'hover:bg-sprout/85' })),
        outline: cn('border-forest/35 active:bg-accent border-[1.5px] bg-white', Platform.select({ web: 'hover:bg-accent' })),
        secondary: cn('bg-secondary active:bg-sage', Platform.select({ web: 'hover:bg-sage' })),
        glass: 'border border-white/40 bg-white/20 active:bg-white/35',
        destructive: 'bg-destructive active:bg-rust-deep',
        ghost: cn('active:bg-accent', Platform.select({ web: 'hover:bg-accent' })),
      },
      size: {
        default: 'leaf-sm min-h-13 px-5 py-3',
        sm: 'leaf-xs min-h-12 px-4 py-2',
        lg: 'leaf-sm min-h-15 px-6 py-4',
        icon: 'leaf-xs size-12',
      },
    },
    defaultVariants: { variant: 'default', size: 'default' },
  }
);

const buttonTextVariants = cva('shrink text-center font-strong text-base', {
  variants: {
    variant: {
      default: 'text-white',
      sprout: 'text-forest-deep',
      outline: 'text-forest-deep',
      secondary: 'text-forest-deep',
      glass: 'text-white',
      destructive: 'text-white',
      ghost: 'text-forest',
    },
    size: { default: '', sm: 'text-sm', lg: 'text-lg', icon: '' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

type ButtonProps = React.ComponentProps<typeof Pressable> & React.RefAttributes<typeof Pressable> & VariantProps<typeof buttonVariants>;

function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <TextClassContext.Provider value={buttonTextVariants({ variant, size })}>
      <Pressable className={cn(props.disabled && 'opacity-45', buttonVariants({ variant, size }), className)} role="button" {...props} />
    </TextClassContext.Provider>
  );
}

export { Button, buttonTextVariants, buttonVariants };
export type { ButtonProps };
