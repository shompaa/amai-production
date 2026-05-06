import type { EstadoPago } from '../../types';

const colorMap: Record<EstadoPago, string> = {
  pagado: 'bg-green-100 text-green-700',
  parcial: 'bg-yellow-100 text-yellow-700',
  sin_pagar: 'bg-red-100 text-red-700',
};

const labelMap: Record<EstadoPago, string> = {
  pagado: 'Pagado',
  parcial: 'Parcial',
  sin_pagar: 'Sin pagar',
};

interface Props {
  estado: EstadoPago;
}

export default function EstadoBadge({ estado }: Props) {
  return (
    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap ${colorMap[estado]}`}>
      {labelMap[estado]}
    </span>
  );
}
