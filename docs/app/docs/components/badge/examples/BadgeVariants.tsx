"use client";

import Text from '@radui/ui/Text';
import Separator from '@radui/ui/Separator';

import Badge from '@radui/ui/Badge';

import Tooltip from '@radui/ui/Tooltip';

const BadgeVariants = () => {
  const badgeVariants = ['solid', 'soft', 'surface', 'outline', 'ghost'] as const;
  type BadgeVariant = typeof badgeVariants[number];
  const badgestyleDescription: Record<BadgeVariant, string> = {
    solid: 'Solid badge uses the strongest fill for high-emphasis status.',
    soft: 'Soft (default) badge uses a translucent tint of its color with vivid text.',
    surface: 'Surface badge sits on a panel with a subtle stroke and shadow.',
    outline: 'Outline badge keeps the fill transparent and emphasizes the border.',
    ghost: 'Ghost badge removes both fill and border for the lightest treatment.',
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        {badgeVariants.map((variant) => (
          <span key={variant}>
            <Badge variant={variant} className="space-x-2">
              <span>badge</span>
            </Badge>
            <Separator orientation="horizontal" style={{ marginTop: 20 }} />
            <Tooltip.Root placement="bottom">
              <Tooltip.Trigger asChild>
                <Text className="text-gray-950 font-light inline-block cursor-help">
                  {variant}
                </Text>
              </Tooltip.Trigger>
              <Tooltip.Content>{badgestyleDescription[variant]}</Tooltip.Content>
            </Tooltip.Root>
          </span>
        ))}
      </div>
    </div>
  );
};

export default BadgeVariants;
