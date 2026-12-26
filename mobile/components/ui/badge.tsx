import { TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import { View } from 'react-native';

/** Always a word with an icon, so colour is never the only clue. Diseases are round, pests are leaf-shaped. */
const badgeVariants = cva('leaf-xs shrink-0 flex-row items-center gap-1.5 self-start px-2.5 py-1', {
  variants: {
    variant: {
      default: 'bg-forest',
      quiet: 'bg-secondary',
      waiting: 'bg-amber-soft',
      confirmed: 'bg-rust-soft',
      good: 'bg-sprout',
      pest: 'bg-pest-soft',
      disease: 'rounded-full bg-disease-soft px-3',
      glass: 'bg-white/95',
    },
  },
  defaultVariants: { variant: 'default' },
});

const badgeTextVariants = cva('font-strong text-sm', {
  variants: {
    variant: {
      default: 'text-white',
      quiet: 'text-forest-deep',
      waiting: 'text-[#6b4600]',
      confirmed: 'text-rust-deep',
      good: 'text-forest-deep',
      pest: 'text-pest',
      disease: 'text-disease',
      glass: 'text-forest-deep',
    },
  },
  defaultVariants: { variant: 'default' },
});

type BadgeProps = React.ComponentProps<typeof View> & React.RefAttributes<View> & { asChild?: boolean } & VariantProps<typeof badgeVariants>;

function Badge({ className, variant, asChild, ...props }: BadgeProps) {
  const Component = asChild ? Slot : View;
  return (
    <TextClassContext.Provider value={badgeTextVariants({ variant })}>
      <Component className={cn(badgeVariants({ variant }), className)} {...props} />
    </TextClassContext.Provider>
  );
}

export { Badge, badgeTextVariants, badgeVariants };
export type { BadgeProps };
