import { Component } from 'solid-js';
import { Motion } from 'solid-motionone';

interface MetricCardProps {
  title: string;
  value: string | number;
  subtitle?: string;
  variant?: 'gold' | 'amber' | 'wood' | 'blue';
  icon?: string;
}

const variantClasses = {
  gold: 'border-gold-500 bg-dark-900/50',
  amber: 'border-amber-400 bg-dark-900/50',
  wood: 'border-wood-500 bg-dark-900/50',
  blue: 'border-hive-blue-500 bg-dark-900/50',
};

const variantTextClasses = {
  gold: 'text-gold-400',
  amber: 'text-amber-400',
  wood: 'text-wood-400',
  blue: 'text-hive-blue-400',
};

export const MetricCard: Component<MetricCardProps> = (props) => {
  const variant = props.variant || 'gold';

  return (
    <Motion
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.3 }}
      class={`
        ${variantClasses[variant]}
        border-2 rounded-lg p-6
        backdrop-blur-sm
        hover:scale-105 transition-transform
      `}
    >
      <div class="flex flex-col gap-2">
        {props.icon && (
          <div class={`text-3xl ${variantTextClasses[variant]}`}>
            {props.icon}
          </div>
        )}
        <h3 class="text-sm uppercase tracking-wider text-amber-200/70">
          {props.title}
        </h3>
        <div class={`text-4xl font-bold ${variantTextClasses[variant]}`}>
          {props.value}
        </div>
        {props.subtitle && (
          <p class="text-xs text-amber-100/60">{props.subtitle}</p>
        )}
      </div>
    </Motion>
  );
};
