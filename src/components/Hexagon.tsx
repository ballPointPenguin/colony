import { Component, JSX, splitProps } from 'solid-js';

interface HexagonProps extends JSX.HTMLAttributes<HTMLDivElement> {
  size?: 'sm' | 'md' | 'lg' | 'xl';
  variant?: 'gold' | 'amber' | 'wood' | 'blue' | 'dark';
}

const sizeClasses = {
  sm: 'w-16 h-16',
  md: 'w-24 h-24',
  lg: 'w-32 h-32',
  xl: 'w-48 h-48',
};

const variantClasses = {
  gold: 'bg-gradient-to-br from-gold-400 to-gold-500',
  amber: 'bg-gradient-to-br from-amber-300 to-amber-500',
  wood: 'bg-gradient-to-br from-wood-500 to-wood-700',
  blue: 'bg-gradient-to-br from-hive-blue-400 to-hive-blue-500',
  dark: 'bg-gradient-to-br from-dark-800 to-dark-900',
};

export const Hexagon: Component<HexagonProps> = (props) => {
  const [local, others] = splitProps(props, ['size', 'variant', 'class', 'children']);
  const size = local.size || 'md';
  const variant = local.variant || 'gold';

  return (
    <div
      class={`${sizeClasses[size]} ${variantClasses[variant]} ${local.class || ''}`}
      style={{
        'clip-path': 'polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%)',
      }}
      {...others}
    >
      {local.children}
    </div>
  );
};
