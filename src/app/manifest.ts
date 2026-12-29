import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Bancada 3D — Análise de Notebooks',
    short_name: 'Bancada 3D',
    description:
      'Visualizador 3D interativo e guia de bancada para análise e manutenção de notebooks.',
    start_url: '/',
    display: 'standalone',
    background_color: '#eef2f6',
    theme_color: '#eef2f6',
    orientation: 'any',
  };
}
