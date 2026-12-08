import Icon from './Icon.jsx';

/**
 * Large, child-friendly button.
 * variant: 'default' | 'primary' | 'success' | 'danger' | 'ghost'
 * size: 'normal' | 'small' | 'big'
 */
export default function Button({
  children,
  variant = 'default',
  size = 'normal',
  icon,
  iconAfter,
  active = false,
  className = '',
  type = 'button',
  ...rest
}) {
  const classes = [
    'robotics-btn',
    variant !== 'default' && `robotics-btn--${variant}`,
    size !== 'normal' && `robotics-btn--${size}`,
    active && 'robotics-btn--active',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <button type={type} className={classes} {...rest}>
      {icon && <Icon name={icon} className="robotics-btn__icon" />}
      {children}
      {iconAfter && <Icon name={iconAfter} className="robotics-btn__icon" />}
    </button>
  );
}
