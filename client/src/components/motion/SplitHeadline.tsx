import { motion } from 'framer-motion';

interface SplitHeadlineProps {
  text: string;
  className?: string;
  delay?: number;
  as?: 'h1' | 'h2' | 'p';
}

const EASE_CALM = [0.22, 1, 0.36, 1] as const;

/**
 * Editorial word-by-word masked reveal inspired by React Bits SplitText / BlurText,
 * tuned for calm Fraunces display typography.
 */
export function SplitHeadline({
  text,
  className = '',
  delay = 0,
  as = 'h1',
}: SplitHeadlineProps) {
  const words = text.split(' ');
  const Tag = as;

  return (
    <Tag className={className} aria-label={text}>
      {words.map((word, idx) => (
        <span
          key={`${word}-${idx}`}
          aria-hidden="true"
          className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
        >
          <motion.span
            className="inline-block"
            initial={{ y: '105%', opacity: 0, filter: 'blur(4px)' }}
            animate={{ y: '0%', opacity: 1, filter: 'blur(0px)' }}
            transition={{
              duration: 0.56,
              delay: delay + idx * 0.055,
              ease: EASE_CALM,
            }}
          >
            {word}
            {idx < words.length - 1 ? '\u00A0' : ''}
          </motion.span>
        </span>
      ))}
    </Tag>
  );
}
