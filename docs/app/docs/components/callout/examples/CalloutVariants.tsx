"use client";
import Callout from '@radui/ui/Callout';
import Text from "@radui/ui/Text";
import Separator from '@radui/ui/Separator';

import { Bookmark } from 'lucide-react';
import Tooltip from '@radui/ui/Tooltip';

const CalloutVariants = () => {
  const calloutVariants = ['soft', 'outline'] as const;
  const calloutStyleDescription = {
    soft: 'Soft callout have a soft background color and a border.',
    outline: 'Outline callout have a border and a background color.',
  };

  return (
    <div>
      <div className="flex items-center gap-4">
        {calloutVariants.map((variant,idx) => {
          return <span key={idx}>
            <Callout.Root variant={variant} color="red">
              <Callout.Icon>
                <Bookmark size={18} strokeWidth={2} />
              </Callout.Icon>
              <Callout.Text>
                Seems like there's been an error. Please try again.
              </Callout.Text>
            </Callout.Root>
            <Separator orientation="horizontal" style={{ marginTop: 20 }} />
            <Tooltip.Root placement="bottom">
              <Tooltip.Trigger asChild>
                <Text className="text-gray-950 font-light inline-block cursor-help">
                  {variant}
                </Text>
              </Tooltip.Trigger>
              <Tooltip.Content>{calloutStyleDescription[variant]}</Tooltip.Content>
            </Tooltip.Root>
          </span>
        })}
      </div>
    </div>
  );
};

export default CalloutVariants;