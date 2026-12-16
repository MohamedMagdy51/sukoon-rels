import { lazy, type ComponentType, type LazyExoticComponent } from 'react';

type LabLazyComponent = LazyExoticComponent<ComponentType>;

const LAB_REGISTRY: Record<string, LabLazyComponent> = {
  'react/01-conditional-rendering': lazy(() => import('./react/ConditionalRenderingLab')),
  'react/02-lists-and-keys': lazy(() => import('./react/ListsAndKeysLab')),
  'react/03-state-in-react': lazy(() => import('./react/StateLab')),
  'react/04-react-router-and-routing': lazy(() => import('./react/RouterLab')),
  'javascript/01-event-propagation-and-bubbling': lazy(
    () => import('./javascript/EventPropagationLab')
  ),
  'threejs/01-buffer-geometry': lazy(() => import('./threejs/BufferGeometryLab')),
  'threejs/02-cameras-and-controls': lazy(() => import('./threejs/CamerasControlsLab')),
  'threejs/03-materials': lazy(() => import('./threejs/MaterialsLab')),
  'threejs/04-textures': lazy(() => import('./threejs/TexturesLab')),
  'threejs/05-debug-and-profiling': lazy(() => import('./threejs/DebugProfilingLab')),
};

export function hasLab(lessonId: string): boolean {
  return lessonId in LAB_REGISTRY;
}

export function getLabComponent(lessonId: string): LabLazyComponent | undefined {
  return LAB_REGISTRY[lessonId];
}
