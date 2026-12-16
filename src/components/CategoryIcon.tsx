import { Atom, Box, Braces, Code2, FileCode2, Layers, Terminal } from 'lucide-react';
import type { CategoryIconKey } from '../types/content';

interface CategoryIconProps {
  icon: CategoryIconKey;
  className?: string;
  style?: React.CSSProperties;
}

export function CategoryIcon({ icon, className = 'h-4 w-4', style }: CategoryIconProps) {
  switch (icon) {
    case 'react':
      return <Atom className={className} style={style} />;
    case 'javascript':
      return <Braces className={className} style={style} />;
    case 'threejs':
      return <Box className={className} style={style} />;
    case 'typescript':
      return <FileCode2 className={className} style={style} />;
    case 'nextjs':
      return <Layers className={className} style={style} />;
    case 'terminal':
      return <Terminal className={className} style={style} />;
    case 'layers':
      return <Layers className={className} style={style} />;
    default:
      return <Code2 className={className} style={style} />;
  }
}
