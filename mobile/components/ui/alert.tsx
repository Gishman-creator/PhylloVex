import { Icon } from '@/components/ui/icon';
import { Text, TextClassContext } from '@/components/ui/text';
import { cn } from '@/lib/utils';
import type { LucideIcon } from 'lucide-react-native';
import { View } from 'react-native';

const LOOK = {
  default: { box: 'bg-secondary', text: 'text-forest-deep' },
  waiting: { box: 'bg-amber-soft', text: 'text-[#5e3d00]' },
  destructive: { box: 'bg-rust-soft', text: 'text-rust-deep' },
};

function Alert({ className, variant = 'default', icon, children, ...props }: React.ComponentProps<typeof View> & { icon: LucideIcon; variant?: keyof typeof LOOK }) {
  const look = LOOK[variant];
  return (
    <TextClassContext.Provider value={look.text}>
      <View role="alert" className={cn('leaf-sm flex-row items-start gap-3 p-4', look.box, className)} {...props}>
        <Icon as={icon} className="mt-0.5 size-6 shrink-0" />
        <View className="shrink grow gap-0.5">{children}</View>
      </View>
    </TextClassContext.Provider>
  );
}

function AlertTitle({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('font-strong', className)} {...props} />;
}

function AlertDescription({ className, ...props }: React.ComponentProps<typeof Text>) {
  return <Text className={cn('text-sm', className)} {...props} />;
}

export { Alert, AlertDescription, AlertTitle };
