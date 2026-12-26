import { cn } from '@/lib/utils';
import { Slot } from '@rn-primitives/slot';
import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';
import { Platform, Text as RNText, type Role } from 'react-native';

const textVariants = cva(cn('font-body text-base text-foreground', Platform.select({ web: 'select-text' })), {
  variants: {
    variant: {
      default: '',
      h1: 'font-title text-3xl text-forest-deep',
      h2: 'font-title text-2xl text-forest-deep',
      h3: 'font-title text-xl text-forest-deep',
      h4: 'font-strong text-lg text-forest-deep',
      strong: 'font-strong',
      muted: 'text-muted-foreground',
      small: 'text-sm text-muted-foreground',
    },
  },
  defaultVariants: { variant: 'default' },
});

type TextVariantProps = VariantProps<typeof textVariants>;
type TextVariant = NonNullable<TextVariantProps['variant']>;

const LEVEL: Partial<Record<TextVariant, string>> = { h1: '1', h2: '2', h3: '3', h4: '4' };

const TextClassContext = React.createContext<string | undefined>(undefined);

function Text({
  className,
  asChild = false,
  variant = 'default',
  ...props
}: React.ComponentProps<typeof RNText> & React.RefAttributes<typeof RNText> & TextVariantProps & { asChild?: boolean }) {
  const textClass = React.useContext(TextClassContext);
  const Component = asChild ? Slot : RNText;
  const level = variant ? LEVEL[variant] : undefined;
  return (
    <Component
      className={cn(textVariants({ variant }), textClass, className)}
      role={level ? ('heading' as Role) : undefined}
      aria-level={level}
      {...props}
    />
  );
}

export { Text, TextClassContext };
