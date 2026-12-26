import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import { cva, type VariantProps } from 'class-variance-authority';
import { View } from 'react-native';

/** Flat leaf-shaped cards. The colour says what kind of card it is, as on the website. */
const cardVariants = cva('leaf overflow-hidden', {
  variants: {
    variant: {
      default: 'bg-white',
      soft: 'bg-mist',
      sage: 'bg-sage',
      dark: 'bg-forest-deep',
      leaf: 'bg-leaf',
      sprout: 'bg-sprout',
      amber: 'bg-amber-soft',
      rust: 'bg-rust',
    },
    size: { sm: 'gap-3 p-4', default: 'gap-4 p-5', flush: '' },
  },
  defaultVariants: { variant: 'default', size: 'default' },
});

const TEXT: Record<NonNullable<VariantProps<typeof cardVariants>['variant']>, string> = {
  default: 'text-foreground', soft: 'text-foreground', sage: 'text-forest-deep', sprout: 'text-forest-deep', amber: 'text-foreground',
  dark: 'text-white', leaf: 'text-white', rust: 'text-white',
};

function Card({ className, variant, size, ...props }: React.ComponentProps<typeof View> & React.RefAttributes<View> & VariantProps<typeof cardVariants>) {
  return (
    <TextClassContext.Provider value={TEXT[variant ?? 'default']}>
      <View className={cn(cardVariants({ variant, size }), className)} {...props} />
    </TextClassContext.Provider>
  );
}

function CardHeader({ className, ...props }: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('gap-1', className)} {...props} />;
}

function CardTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text role="heading" aria-level={3} className={cn('font-title text-xl', className)} {...props} />;
}

function CardDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('opacity-85', className)} {...props} />;
}

function CardContent({ className, ...props }: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('gap-3', className)} {...props} />;
}

function CardFooter({ className, ...props }: React.ComponentProps<typeof View> & React.RefAttributes<View>) {
  return <View className={cn('flex-row flex-wrap items-center gap-3', className)} {...props} />;
}

export { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle };
