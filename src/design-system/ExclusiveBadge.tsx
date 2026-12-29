import { Sparkles } from 'lucide-react';
import { Badge } from './Badge';

/** Selo das funções que só os Suportes têm. Aparece no clube que ainda não tem a função. */
export function ExclusiveBadge() {
  return (
    <Badge tone="warning" title="Exclusivo do Suporte Axis">
      <Sparkles size={12} aria-hidden />
      Exclusivo
    </Badge>
  );
}
